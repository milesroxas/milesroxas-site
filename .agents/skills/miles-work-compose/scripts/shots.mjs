#!/usr/bin/env node
// Full-page screenshot of every variant behind the picker, with the scroll reveals played.
//   node shots.mjs <url> <out dir> [width]      width defaults to 1440; pass 390 for a phone
// Also saves one image per band of the page (<n>-<variant>-<width>-band<k>.png): read those, the full page is too tall to read.
// A block with states (tabs, a media list, a carousel) is shot in its first state only.
// Prints the variant names and every console or page error.
import { chromium } from 'playwright'

const [url, out, width = '1440'] = process.argv.slice(2)
if (!url || !out) {
  console.error('usage: node shots.mjs <url> <out dir> [width]')
  process.exit(1)
}
const browser = await chromium.launch()
const context = await browser.newContext({
  viewport: { width: Number(width), height: 900 },
  reducedMotion: 'reduce',
})
const page = await context.newPage()
const errors = []
page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 300)))
page.on('pageerror', (e) => errors.push(`PAGEERROR ${String(e).slice(0, 300)}`))
await page.goto(url, { waitUntil: 'networkidle', timeout: 120000 })
const names = await page.$$eval('.proto-picker-item:not(.proto-picker-replay)', (els) =>
  els.map((e) => e.textContent),
)
for (let i = 0; i < names.length; i++) {
  await page.keyboard.press(String(i + 1))
  await page.waitForTimeout(600)
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < height; y += 700) {
    await page.evaluate((top) => window.scrollTo(0, top), y)
    await page.waitForTimeout(250)
  }
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(400)
  const stem = `${out}/${i + 1}-${names[i].toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${width}`
  await page.screenshot({ path: `${stem}.png`, fullPage: true })
  const bands = await page.$$('article section:not(section section)')
  for (let k = 0; k < bands.length; k++) {
    await bands[k].scrollIntoViewIfNeeded()
    await page.waitForTimeout(300)
    await bands[k].screenshot({ path: `${stem}-band${k + 1}.png` })
  }
}
console.log(JSON.stringify({ names, errors }, null, 1))
await browser.close()
