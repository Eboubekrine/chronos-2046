import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  DIMENSION_KEYS, EMPTY_PLAN, INVESTMENT_KEYS, NOUAKCHOTT_ENGINE_VERSION, PLAN_BUDGET, PLAN_PRESETS, THRESHOLDS,
  effectivePoints, levelFor, planTotal, simulatePlan, validatePlan,
  type DimensionKey, type Plan, type PlanOutcome,
} from '@/lib/nouakchott-engine'

const balanced: Plan = { solaire: 15, transports: 15, cotiere: 25, eau: 20, recyclage: 10, numerique: 15 }
const allDyke: Plan = { ...EMPTY_PLAN, cotiere: 100 }

const run = (p: unknown): PlanOutcome => {
  const r = simulatePlan(p)
  if (!r.ok) throw new Error(r.errors.join(' | '))
  return r.value
}
const dim = (o: PlanOutcome, k: DimensionKey) => o.dimensions.find((d) => d.key === k)!.value

/** Toutes les répartitions valides par pas de `step` (somme exactement 100). */
function grid(step: number): Plan[] {
  const out: Plan[] = []
  const rec = (i: number, left: number, acc: number[]) => {
    if (i === INVESTMENT_KEYS.length - 1) {
      const a = [...acc, left]
      out.push(Object.fromEntries(INVESTMENT_KEYS.map((k, j) => [k, a[j]])) as Plan)
      return
    }
    for (let x = 0; x <= left; x += step) rec(i + 1, left - x, [...acc, x])
  }
  rec(0, PLAN_BUDGET, [])
  return out
}

describe('validatePlan : budget de 100 points', () => {
  it('accepte une somme de 100 et renvoie une copie', () => {
    const r = validatePlan(balanced)
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.value).toEqual(balanced)
      expect(r.value).not.toBe(balanced)
    }
  })
  it('refuse 99 avec un message français', () => {
    const r = validatePlan({ ...balanced, recyclage: 9 })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.errors.join(' ')).toMatch(/Plan incomplet : il reste 1 point à répartir \(total 99 sur 100\)/)
  })
  it('refuse 101 avec un message français', () => {
    const r = validatePlan({ ...balanced, recyclage: 11 })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.errors.join(' ')).toMatch(/Budget dépassé : retirez 1 point \(total 101 sur 100\)/)
  })
  it('accepte 100 points sur un seul investissement', () => {
    for (const k of INVESTMENT_KEYS) expect(validatePlan({ ...EMPTY_PLAN, [k]: 100 }).ok, k).toBe(true)
  })
  it('refuse le plan vide', () => expect(validatePlan({ ...EMPTY_PLAN }).ok).toBe(false))
  it.each([
    ['négatif', -5],
    ['supérieur à 100', 101],
    ['décimal', 12.5],
    ['NaN', Number.NaN],
    ['infini', Number.POSITIVE_INFINITY],
    ['chaîne', '10'],
    ['null', null],
  ])('refuse une allocation %s', (_, v) => {
    const r = validatePlan({ ...balanced, solaire: v })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.errors.join(' ')).toContain('Énergie solaire')
  })
  it('refuse clés inconnues, clés manquantes et non-objets', () => {
    expect(validatePlan({ ...balanced, metro: 0 }).ok).toBe(false)
    const { eau: _eau, ...missing } = balanced
    void _eau
    expect(validatePlan(missing).ok).toBe(false)
    for (const v of [null, undefined, 42, 'plan', [], true]) expect(validatePlan(v).ok).toBe(false)
  })
  it('les préréglages sont valides', () => {
    for (const p of PLAN_PRESETS) expect(validatePlan(p.plan).ok, p.name).toBe(true)
  })
  it('planTotal additionne les six investissements', () => expect(planTotal(balanced)).toBe(100))
})

describe('simulatePlan : propriétés du moteur', () => {
  it('déterministe : mêmes entrées, même sortie', () => {
    expect(run(balanced)).toEqual(run({ ...balanced }))
    expect(JSON.stringify(run(allDyke))).toBe(JSON.stringify(run(allDyke)))
  })
  it("n'altère jamais l'entrée", () => {
    const input = { ...balanced }
    const snapshot = JSON.stringify(input)
    const frozen = Object.freeze({ ...balanced })
    run(input)
    run(frozen)
    expect(JSON.stringify(input)).toBe(snapshot)
  })
  it('un plan invalide ne produit aucun résultat', () => {
    expect(simulatePlan({ ...balanced, eau: 19 }).ok).toBe(false)
    expect(simulatePlan({ ...balanced, eau: 21 }).ok).toBe(false)
  })
  it('version exportée et reportée dans le résultat', () => {
    expect(NOUAKCHOTT_ENGINE_VERSION).toMatch(/^\d+\.\d+\.\d+$/)
    expect(run(balanced).engineVersion).toBe(NOUAKCHOTT_ENGINE_VERSION)
  })
  it('cinq dimensions, dans l’ordre, sans score global', () => {
    const o = run(balanced)
    expect(o.dimensions.map((d) => d.key)).toEqual([...DIMENSION_KEYS])
    const keys = Object.keys(o)
    for (const forbidden of ['score', 'global', 'globalScore', 'total', 'overall', 'index']) expect(keys).not.toContain(forbidden)
    for (const d of o.dimensions) expect(Object.keys(d)).not.toContain('score')
  })
  it('chaque dimension reste bornée entre 0 et 100, entière, sur toute la grille (pas de 10)', () => {
    for (const p of grid(10)) {
      for (const d of run(p).dimensions) {
        expect(Number.isInteger(d.value)).toBe(true)
        expect(d.value).toBeGreaterThanOrEqual(0)
        expect(d.value).toBeLessThanOrEqual(100)
        expect(d.level).toBe(levelFor(d.value))
      }
    }
  })
  it('chaque dimension a une explication « Pourquoi ? » en français', () => {
    for (const p of [balanced, allDyke, ...PLAN_PRESETS.map((x) => x.plan)]) {
      const o = run(p)
      for (const d of o.dimensions) {
        expect(d.explanation.length).toBeGreaterThan(60)
        expect(d.levelText).toMatch(/^(Critique|Fragile|Correct|Solide)$/)
      }
      expect(o.notes.length).toBeGreaterThanOrEqual(1)
      expect(o.notes.length).toBeLessThanOrEqual(3)
    }
  })
  it('rendements décroissants : 100 points ne valent que 50 points effectifs', () => {
    expect(effectivePoints(25)).toBe(25)
    expect(effectivePoints(50)).toBe(37.5)
    expect(effectivePoints(100)).toBe(50)
  })
})

describe('compromis réels', () => {
  it('tout pour la digue : résilience maximale mais économie et qualité de vie inférieures au plan équilibré', () => {
    const dyke = run(allDyke)
    const bal = run(balanced)
    expect(dim(dyke, 'resilience')).toBeGreaterThan(dim(bal, 'resilience'))
    expect(dim(dyke, 'economie')).toBeLessThan(dim(bal, 'economie') - 30)
    expect(dim(dyke, 'qualite')).toBeLessThan(dim(bal, 'qualite') - 30)
    expect(dim(dyke, 'inclusion')).toBeLessThan(dim(bal, 'inclusion'))
    expect(dyke.notes.join(' ')).toMatch(/digue très coûteuse/)
  })
  it('sans protection côtière suffisante, la résilience est plafonnée et le risque de submersion signalé', () => {
    for (const p of grid(10).filter((x) => x.cotiere < THRESHOLDS.coastalMin)) {
      const o = run(p)
      expect(dim(o, 'resilience')).toBeLessThanOrEqual(THRESHOLDS.coastalCap)
      expect(o.floodRisk).toBe(true)
      expect(o.notes[0]).toMatch(/Risque de submersion/)
      expect(o.dimensions.find((d) => d.key === 'resilience')!.explanation).toMatch(/submersion/)
    }
    expect(run(balanced).floodRisk).toBe(false)
  })
  it('aucune répartition de la grille (pas de 5) ne maximise les cinq dimensions à la fois', () => {
    const plans = grid(5)
    const outcomes = plans.map((p) => run(p).dimensions.map((d) => d.value))
    const best = DIMENSION_KEYS.map((_, i) => Math.max(...outcomes.map((o) => o[i])))
    expect(outcomes.some((o) => o.every((v, i) => v === best[i]))).toBe(false)
  })
  it('la ville connectée excelle en inclusion mais reste exposée à la mer', () => {
    const connected = run(PLAN_PRESETS.find((p) => p.id === 'connectee')!.plan)
    expect(dim(connected, 'inclusion')).toBeGreaterThan(dim(run(balanced), 'inclusion'))
    expect(dim(connected, 'resilience')).toBeLessThan(dim(run(balanced), 'resilience'))
  })
  it('synergie solaire + eau : à budget égal, associer les deux améliore la qualité de vie', () => {
    const paired = run({ solaire: 20, transports: 15, cotiere: 25, eau: 20, recyclage: 10, numerique: 10 })
    const unpaired = run({ solaire: 0, transports: 15, cotiere: 25, eau: 40, recyclage: 10, numerique: 10 })
    expect(paired.synergies).toContain('solaire-eau')
    expect(unpaired.synergies).not.toContain('solaire-eau')
    expect(dim(paired, 'qualite')).toBeGreaterThan(dim(unpaired, 'qualite'))
  })
  it('synergie transports + éducation numérique : meilleure inclusion qu’un seul des deux', () => {
    const paired = run({ solaire: 10, transports: 20, cotiere: 25, eau: 20, recyclage: 5, numerique: 20 })
    const onlyDigital = run({ solaire: 10, transports: 0, cotiere: 25, eau: 20, recyclage: 5, numerique: 40 })
    expect(dim(paired, 'inclusion')).toBeGreaterThan(dim(onlyDigital, 'inclusion'))
    expect(paired.dimensions.find((d) => d.key === 'inclusion')!.explanation).toMatch(/Synergie/)
  })
  it('eau négligée : qualité de vie plafonnée', () => {
    const o = run({ solaire: 20, transports: 30, cotiere: 25, eau: 0, recyclage: 15, numerique: 10 })
    expect(dim(o, 'qualite')).toBeLessThanOrEqual(THRESHOLDS.waterCap)
    expect(o.notes.join(' ')).toMatch(/Eau négligée/)
  })
})

describe('module pur', () => {
  it('aucun aléa, horloge, réseau ni React', () => {
    const src = readFileSync('lib/nouakchott-engine.ts', 'utf8')
    for (const forbidden of ['Math.random', 'Date', 'fetch(', 'react', 'window', 'localStorage']) expect(src).not.toContain(forbidden)
    expect(src).toMatch(/FICTION PEDAGOGIQUE/)
  })
})
