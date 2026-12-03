// Captures pleine page avant/après + débordement horizontal et erreurs console.
// Usage : node scripts/capture-review.mjs <baseURL> <outDir> [routes séparées par des virgules]
import { chromium } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'

const [base = 'http://localhost:3100', out = 'artifacts/visual-review/redesign', only] = process.argv.slice(2)
const defaults = ['/', '/musee', '/salles/gaia', '/salles/humania', '/exposition/grande-muraille-verte', '/flux', '/labo', '/terre', '/archives-humaines', '/capsule', '/passeport', '/final', '/catalogue', '/batisseurs', '/administration/chronos', '/nouakchott-2046', '/inexistante']
const routes = only ? only.split(',') : defaults
const profiles = {
  desktop: { viewport: { width: 1440, height: 900 } },
  tablet: { viewport: { width: 768, height: 1024 }, isMobile: true, hasTouch: true },
  mobile: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  narrow: { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true },
}
mkdirSync(out, { recursive: true })
const browser = await chromium.launch()
const report = []
for (const [name, opts] of Object.entries(profiles)) {
  const ctx = await browser.newContext({ ...opts, reducedMotion: 'reduce' })
  await ctx.addInitScript(() => localStorage.setItem('chronos-2046:intro-seen', '1'))
  for (const r of routes) {
    const page = await ctx.newPage()
    const msgs = []
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && msgs.push(`${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => msgs.push(`pageerror: ${e.message}`))
    const res = await page.goto(base + r, { waitUntil: 'load' })
    await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {})
    await page.waitForTimeout(500)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    const file = `${out}/${name}${r === '/' ? '-home' : r.replaceAll('/', '_')}.png`
    // Les captures pleine page très longues sont plafonnées pour rester lisibles.
    await page.screenshot({ path: file, fullPage: true, clip: undefined, timeout: 60000 }).catch(() => page.screenshot({ path: file }))
    report.push({ profile: name, route: r, status: res?.status(), overflowX: overflow, console: msgs })
    console.log(`${name} ${r} ${res?.status()} overflowX=${overflow}px ${msgs.length ? '\n  ' + msgs.join('\n  ') : 'console OK'}`)
    await page.close()
  }
  await ctx.close()
}
await browser.close()
writeFileSync(`${out}/report.json`, JSON.stringify(report, null, 2))
