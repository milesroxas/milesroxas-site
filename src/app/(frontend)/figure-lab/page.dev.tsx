import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Container } from '@/components/Container'
import { draftNames, exampleNames } from './load'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'figure lab', robots: { index: false, follow: false } }

/** Dev-only index of figure drafts (`.figures/`) and corpus examples. */
export default function FigureLabIndex() {
  if (process.env.NODE_ENV === 'production') notFound()
  const drafts = draftNames()
  const examples = exampleNames()
  const groups: [string, string[]][] = [['Drafts (.figures/)', drafts], ...Object.entries(examples)]
  return (
    <main className="pt-28 pb-24">
      <Container>
        <h1 className="text-lead mb-8">Figure lab</h1>
        <div className="grid gap-8 md:grid-cols-4">
          {groups.map(([label, names]) => (
            <section key={label}>
              <h2 className="text-muted-foreground mb-2 text-sm">{label}</h2>
              <ul className="space-y-1 text-sm">
                {names.length ? (
                  names.map((name) => (
                    <li key={name}>
                      <Link className="underline underline-offset-2" href={`/figure-lab/${name}`}>
                        {name}
                      </Link>
                    </li>
                  ))
                ) : (
                  <li className="text-muted-foreground">none</li>
                )}
              </ul>
            </section>
          ))}
        </div>
      </Container>
    </main>
  )
}
