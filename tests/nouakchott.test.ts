import { describe, expect, it } from 'vitest'
import { FUTURE_LABEL, NK_SOURCES, NK_THEMES, getNkTheme, nkAllSources } from '@/lib/nouakchott-data'

const EXPECTED_THEMES = ['climat', 'littoral', 'eau', 'energie', 'transport', 'dechets', 'urbanisme', 'numerique']

describe('Nouakchott 2046 : structure de l’exposition', () => {
  it('exactement huit thèmes, dans l’ordre, numérotés 01 à 08', () => {
    expect(NK_THEMES).toHaveLength(8)
    expect(NK_THEMES.map((t) => t.id)).toEqual(EXPECTED_THEMES)
    expect(NK_THEMES.map((t) => t.number)).toEqual(['01', '02', '03', '04', '05', '06', '07', '08'])
    expect(getNkTheme('eau')?.title).toBe('Gestion de l’eau')
    expect(getNkTheme('inconnu')).toBeUndefined()
  })

  it('chaque thème a au moins un fait, deux futurs et un ou deux leviers', () => {
    for (const t of NK_THEMES) {
      expect(t.facts.length, t.id).toBeGreaterThanOrEqual(1)
      expect(t.futures.preoccupant.kind, t.id).toBe('preoccupant')
      expect(t.futures.resilient.kind, t.id).toBe('resilient')
      expect(t.levers.length, t.id).toBeGreaterThanOrEqual(1)
      expect(t.levers.length, t.id).toBeLessThanOrEqual(2)
      expect(t.title.length).toBeGreaterThan(3)
      expect(t.question.length).toBeGreaterThan(10)
    }
  })

  it('identifiants uniques (thèmes, faits, futurs)', () => {
    const ids = NK_THEMES.flatMap((t) => [t.id, ...t.facts.map((f) => f.id), t.futures.preoccupant.id, t.futures.resilient.id])
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('Nouakchott 2046 : faits sourcés et fiction étiquetée', () => {
  it('chaque fait a au moins une source https datée et qualifiée', () => {
    for (const t of NK_THEMES) {
      for (const f of t.facts) {
        expect(f.sources.length, f.id).toBeGreaterThanOrEqual(1)
        for (const s of f.sources) {
          expect(s.url, f.id).toMatch(/^https:\/\//)
          expect(s.label.length, f.id).toBeGreaterThan(5)
          expect(s.consultedOn, f.id).toMatch(/^\d{4}-\d{2}-\d{2}$/)
          expect(['page-lue', 'extrait']).toContain(s.verification)
        }
      }
    }
  })

  it('les constats des thèmes reposent sur des pages lues (aucun simple extrait)', () => {
    for (const s of nkAllSources()) expect(s.verification, s.url).toBe('page-lue')
  })

  it('chaque futur est une fiction, sans chiffre inventé ni source', () => {
    for (const t of NK_THEMES) {
      for (const f of [t.futures.preoccupant, t.futures.resilient]) {
        expect(f.fiction, f.id).toBe(true)
        expect('sources' in f, f.id).toBe(false)
        expect(f.text, f.id).not.toMatch(/\d/)
        expect(f.title, f.id).not.toMatch(/\d/)
      }
    }
    expect(FUTURE_LABEL.preoccupant).toBe('Futur préoccupant — fiction')
    expect(FUTURE_LABEL.resilient).toBe('Futur résilient — fiction')
  })

  it('le registre de sources ne contient aucun doublon d’URL', () => {
    const urls = Object.values(NK_SOURCES).map((s) => s.url)
    expect(new Set(urls).size).toBe(urls.length)
  })
})
