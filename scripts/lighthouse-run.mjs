#!/usr/bin/env node
// Lighthouse mobile, N exécutions par route et par mode, médianes.
// Usage : node scripts/lighthouse-run.mjs <baseURL> [runs=3] [nom-de-sortie=summary] [routes séparées par des virgules] [modes=simule,devtools]
// Requiert CHROME_PATH. À lancer sur une machine au repos (la charge fausse le mode simulé : voir docs/PERF.md § 7).
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const [base, runs = '3', outName = 'summary', routeArg, modeArg] = process.argv.slice(2)
const routes = routeArg ? routeArg.split(',') : ['/musee', '/salles/gaia', '/exposition/grande-muraille-verte', '/flux', '/labo', '/terre', '/capsule']
const allModes = { simule: [], devtools: ['--throttling-method=devtools'] }
const modes = Object.fromEntries(Object.entries(allModes).filter(([m]) => !modeArg || modeArg.split(',').includes(m)))
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)]
mkdirSync('artifacts/lighthouse', { recursive: true })
const out = []
for (const [mode, extra] of Object.entries(modes)) {
  for (const r of routes) {
    const vals = { perf: [], a11y: [], bp: [], seo: [], lcp: [], tbt: [], cls: [] }
    for (let i = 0; i < Number(runs); i++) {
      const f = `artifacts/lighthouse/${outName}-${mode}${r.replaceAll('/', '_')}-${i}.json`
      execFileSync('npx', ['--yes', 'lighthouse@12', base + r, '--chrome-flags=--headless=new --no-sandbox', '--only-categories=performance,accessibility,best-practices,seo', '--output=json', `--output-path=${f}`, '--quiet', ...extra], { stdio: 'ignore' })
      const j = JSON.parse(readFileSync(f, 'utf8'))
      vals.perf.push(j.categories.performance.score * 100)
      vals.a11y.push(j.categories.accessibility.score * 100)
      vals.bp.push(j.categories['best-practices'].score * 100)
      vals.seo.push(j.categories.seo.score * 100)
      vals.lcp.push(j.audits['largest-contentful-paint'].numericValue)
      vals.tbt.push(j.audits['total-blocking-time'].numericValue)
      vals.cls.push(j.audits['cumulative-layout-shift'].numericValue)
    }
    out.push({ mode, route: r, perf: med(vals.perf), a11y: med(vals.a11y), bp: med(vals.bp), seo: med(vals.seo), lcpMs: Math.round(med(vals.lcp)), tbtMs: Math.round(med(vals.tbt)), cls: +med(vals.cls).toFixed(3) })
    console.log(JSON.stringify(out.at(-1)))
  }
}
writeFileSync(`artifacts/lighthouse/${outName}.json`, JSON.stringify({ runs: Number(runs), generated: new Date().toISOString(), results: out }, null, 2))
