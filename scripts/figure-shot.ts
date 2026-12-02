import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { type Browser, chromium, type Page } from 'playwright'

/**
 * `pnpm figure shot <name>`: screenshots of a draft on the running dev server,
 * so an agent looks at what it made instead of trusting the spec. One shot per
 * tour stop on desktop, the opening view in dark, and the opening view on a
 * phone. Console errors print; any error fails the run.
 */

const VIEWPORTS = {
  desktop: { width: 1280, height: 1600 },
  phone: { width: 390, height: 1400 },
} as const

async function launch(): Promise<Browser> {
  const args = ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=metal']
  try {
    return await chromium.launch({ args })
  } catch {
    // Playwright's pinned browser is missing: fall back to installed Chrome.
    return chromium.launch({ args, channel: 'chrome' })
  }
}

async function open(
  browser: Browser,
  url: string,
  viewport: keyof typeof VIEWPORTS,
  title?: string,
) {
  const page = await browser.newPage({ viewport: VIEWPORTS[viewport] })
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 120_000 })
  if (!response?.ok()) throw new Error(`${url} answered ${response?.status()}`)
  // Site chrome, the custom cursor and the dev badge float over the page; the shot is of the figure.
  await page.addStyleTag({
    content: '[data-chrome],[class*="__cursor"],nextjs-portal{display:none!important}',
  })
  const figure = (
    title ? page.locator('figure', { hasText: title }) : page.locator('figure')
  ).first()
  await figure.scrollIntoViewIfNeeded()
  await page
    .locator('.explorable-canvas[data-ready], [data-figure-ready]')
    .first()
    .waitFor({ timeout: 20_000 })
    .catch(() => undefined)
  await page.waitForTimeout(1200)
  return { errors, figure, page }
}

async function stops(page: Page) {
  return page
    .locator('figure [data-tour-count]')
    .first()
    .getAttribute('data-tour-count')
    .then((value) => Number(value ?? 0))
    .catch(() => 0)
}

export async function shot(name: string, url: string, outDir: string, title?: string) {
  mkdirSync(outDir, { recursive: true })
  const browser = await launch()
  const written: string[] = []
  const errors: string[] = []
  try {
    const desktop = await open(browser, url, 'desktop', title)
    const count = Math.max(1, await stops(desktop.page))
    for (let stop = 0; stop < count; stop++) {
      if (stop > 0) {
        await desktop.page.getByRole('button', { name: 'Next step' }).click()
        await desktop.page.waitForTimeout(1400)
      }
      const path = join(outDir, `${name}-desktop-${stop + 1}.png`)
      await desktop.figure.screenshot({ path })
      written.push(path)
    }
    await desktop.page
      .getByRole('button', { name: /^Step 1:/ })
      .click()
      .catch(() => undefined)
    await desktop.page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'))
    await desktop.page.waitForTimeout(1400)
    const dark = join(outDir, `${name}-dark.png`)
    await desktop.figure.screenshot({ path: dark })
    written.push(dark)
    errors.push(...desktop.errors)

    const phone = await open(browser, url, 'phone', title)
    const phonePath = join(outDir, `${name}-phone.png`)
    await phone.figure.screenshot({ path: phonePath })
    written.push(phonePath)
    errors.push(...phone.errors)
  } finally {
    await browser.close()
  }
  return { errors: [...new Set(errors)], written }
}
