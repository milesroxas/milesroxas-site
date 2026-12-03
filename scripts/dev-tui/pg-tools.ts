import fs from 'node:fs/promises'
import path from 'node:path'
import { execa } from 'execa'
import {
  CONTAINER_RESTORE_PATH,
  DUMP_JOBS,
  POSTGRES_DOCKER_IMAGE,
  PROJECT_ROOT,
  RESTORE_JOBS,
} from './constants'

/**
 * Dumps are binary archives rather than plain SQL: the production dump uses the
 * directory format so `pg_dump -j` can run, the restore uses `pg_restore -j`,
 * and neither streams through a JS string. Binary format also sidesteps the
 * `\restrict` / `SET transaction_timeout` lines a PG 18 client writes into plain
 * SQL for an older server (production is PG 17, this image is PG 18).
 *
 * See `DUMP_JOBS` in ./constants for what the parallelism does and does not buy.
 */

/**
 * Dump a local Docker DB using the **container’s** pg_dump (matches server
 * version). Single-file custom format — the local dump is ~0.7s, so the
 * directory format's extra moving parts would buy nothing.
 */
export async function pgDumpLocalComposeToFile(db: string, outPath: string): Promise<void> {
  await execa(
    'docker',
    [
      'compose',
      'exec',
      '-T',
      'postgres',
      'pg_dump',
      '-U',
      'postgres',
      '-Fc',
      '--no-owner',
      '--no-acl',
      db,
    ],
    {
      cwd: PROJECT_ROOT,
      timeout: 600_000,
      stdout: { file: outPath },
    },
  )
}

/**
 * Dump a remote DB using the same official image as `POSTGRES_DOCKER_IMAGE`
 * (bundled pg_dump). The output directory's parent is bind-mounted so pg_dump's
 * parallel workers write straight to the host — `-Fd` cannot write to stdout.
 */
export async function pgDumpRemoteDockerToDir(
  connectionUri: string,
  outDir: string,
): Promise<void> {
  // pg_dump -Fd refuses a non-empty target directory.
  await fs.rm(outDir, { recursive: true, force: true })

  const parent = path.dirname(outDir)
  const name = path.basename(outDir)
  await execa(
    'docker',
    [
      'run',
      '--rm',
      '-v',
      `${parent}:/dump`,
      POSTGRES_DOCKER_IMAGE,
      'pg_dump',
      connectionUri,
      '-Fd',
      '-j',
      String(DUMP_JOBS),
      '--no-owner',
      '--no-acl',
      '-f',
      `/dump/${name}`,
    ],
    {
      cwd: PROJECT_ROOT,
      timeout: 900_000,
    },
  )
}

async function psqlComposeExec(psqlArgs: string[]): Promise<string> {
  const r = await execa(
    'docker',
    ['compose', 'exec', '-T', 'postgres', 'psql', '-U', 'postgres', ...psqlArgs],
    {
      cwd: PROJECT_ROOT,
      timeout: 600_000,
      reject: false,
    },
  )
  if (r.exitCode !== 0) {
    const err = r.stderr || r.stdout
    throw new Error(err || `psql exited with ${r.exitCode}`)
  }
  return r.stdout
}

/** One statement against the maintenance database. */
const psqlAdmin = (sql: string) =>
  psqlComposeExec(['-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-tA', '-c', sql])

const sqlString = (value: string) => `'${value.replace(/'/g, "''")}'`

/**
 * Replace a local database with an empty one. The database comment survives:
 * `scripts/worktree/prune-dbs.sh` finds orphaned worktree databases by theirs, and
 * `CREATE DATABASE` starts without one.
 */
export async function localDropAndCreateDb(db: string): Promise<void> {
  const comment = await psqlAdmin(
    `SELECT shobj_description(oid, 'pg_database') FROM pg_database WHERE datname = ${sqlString(db)};`,
  )
  await psqlAdmin(`DROP DATABASE IF EXISTS "${db}" WITH (FORCE);`)
  await psqlAdmin(`CREATE DATABASE "${db}";`)
  if (comment.trim()) {
    await psqlAdmin(`COMMENT ON DATABASE "${db}" IS ${sqlString(comment.trim())};`)
  }
}

/**
 * Restore a directory-format dump into a local database.
 *
 * Parallel restore needs a seekable archive, so the dump is copied into the
 * container rather than piped over stdin. `--exit-on-error` keeps the strictness
 * `ON_ERROR_STOP=1` gave the old plain-SQL path.
 *
 * Neon's dumps set a `pg_attver` column option that stock Postgres rejects, so
 * the schema (pre-data) goes through psql with those statements dropped; data
 * and indexes then restore in parallel as before.
 */
export async function localRestoreFromDumpDir(db: string, dumpDir: string): Promise<void> {
  await execa(
    'docker',
    ['compose', 'exec', '-T', 'postgres', 'rm', '-rf', CONTAINER_RESTORE_PATH],
    { cwd: PROJECT_ROOT, reject: false, timeout: 60_000 },
  )
  await execa('docker', ['compose', 'cp', dumpDir, `postgres:${CONTAINER_RESTORE_PATH}`], {
    cwd: PROJECT_ROOT,
    timeout: 600_000,
  })

  const run = async (args: string[]) => {
    const r = await execa('docker', ['compose', 'exec', '-T', 'postgres', ...args], {
      cwd: PROJECT_ROOT,
      timeout: 600_000,
      reject: false,
    })
    if (r.exitCode !== 0) {
      throw new Error(r.stderr || r.stdout || `${args[0]} exited with ${r.exitCode}`)
    }
  }

  try {
    await run([
      'bash',
      '-o',
      'pipefail',
      '-c',
      `pg_restore --no-owner --no-acl --section=pre-data -f - ${CONTAINER_RESTORE_PATH} | grep -vE '^ALTER TABLE .* SET \\(pg_attver=[0-9]+\\);$' | psql -q -U postgres -d "${db}" -v ON_ERROR_STOP=1`,
    ])
    for (const section of ['data', 'post-data']) {
      await run([
        'pg_restore',
        '-U',
        'postgres',
        '-d',
        db,
        '--no-owner',
        '--no-acl',
        '--exit-on-error',
        `--section=${section}`,
        '-j',
        String(RESTORE_JOBS),
        CONTAINER_RESTORE_PATH,
      ])
    }
  } finally {
    await execa(
      'docker',
      ['compose', 'exec', '-T', 'postgres', 'rm', '-rf', CONTAINER_RESTORE_PATH],
      { cwd: PROJECT_ROOT, reject: false, timeout: 60_000 },
    )
  }
}
