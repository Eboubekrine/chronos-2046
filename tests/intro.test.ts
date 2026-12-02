import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ANOMALY_TEXT, FUTURE, MISSION, TITLES, TRANSMISSION, WARP_TEXT, formatCoordinates } from '@/components/intro/narrative'
import {
  AUTO_SCENES,
  AUTO_TOTAL_MS,
  GATE_MS,
  LINE_AT_MS,
  MAX_AUTO_MS,
  ORDER,
  SCENE_MS,
  START_MS,
  linesAt,
  sceneAt,
  yearAt,
} from '@/components/intro/timeline'
import { StaticIntro } from '@/components/intro/intro-panels'
import { TOTAL_ARCHIVES } from '@/lib/museum-data'

describe('portail : durée de la séquence automatique (CHR-01)', () => {
  it('la somme des scènes automatiques tient dans 15 s', () => {
    const sum = AUTO_SCENES.reduce((acc, s) => acc + SCENE_MS[s], 0)
    expect(sum).toBe(AUTO_TOTAL_MS)
    expect(AUTO_TOTAL_MS).toBeLessThanOrEqual(MAX_AUTO_MS)
    expect(AUTO_TOTAL_MS).toBeGreaterThan(10_000) // une séquence cinématographique, pas un simple flash
  })

  it('les scènes s’enchaînent sans trou ni chevauchement', () => {
    let at = 0
    for (const s of AUTO_SCENES) {
      expect(START_MS[s]).toBe(at)
      at += SCENE_MS[s]
    }
    expect(START_MS.mission).toBe(at)
    expect(ORDER).toEqual([...AUTO_SCENES, 'mission'])
  })

  it('toutes les lignes de transmission apparaissent avant la fin de la scène', () => {
    expect(LINE_AT_MS).toHaveLength(TRANSMISSION.length)
    expect(LINE_AT_MS[LINE_AT_MS.length - 1]).toBeLessThan(SCENE_MS.transmission)
    expect([...LINE_AT_MS]).toEqual([...LINE_AT_MS].sort((a, b) => a - b))
  })
})

describe('portail : scène à l’instant t', () => {
  it('suit l’ordre des scènes une fois le portail activé', () => {
    expect(sceneAt(0, true)).toBe('awaken')
    for (const s of AUTO_SCENES) {
      expect(sceneAt(START_MS[s], true)).toBe(s)
      expect(sceneAt(START_MS[s] + SCENE_MS[s] - 1, true)).toBe(s)
    }
    expect(sceneAt(AUTO_TOTAL_MS, true)).toBe('mission')
    expect(sceneAt(AUTO_TOTAL_MS + 60_000, true)).toBe('mission')
  })

  it('reste sur la transmission tant que le visiteur n’a pas activé le portail', () => {
    expect(sceneAt(GATE_MS - 1, false)).toBe('transmission')
    expect(sceneAt(GATE_MS, false)).toBe('transmission')
    expect(sceneAt(AUTO_TOTAL_MS * 5, false)).toBe('transmission')
    expect(sceneAt(GATE_MS, true)).toBe('warp')
  })

  it('compte les lignes de transmission', () => {
    expect(linesAt(0)).toBe(0)
    expect(linesAt(START_MS.transmission + LINE_AT_MS[0])).toBe(1)
    expect(linesAt(START_MS.transmission + SCENE_MS.transmission)).toBe(TRANSMISSION.length)
  })

  it('l’année monte de 2026 à 2046 puis retombe à 2026, de façon monotone', () => {
    expect(yearAt(START_MS.warp, 'warp')).toBe(2026)
    expect(yearAt(START_MS.future - 1, 'warp')).toBeGreaterThanOrEqual(2045)
    expect(yearAt(START_MS.future, 'future')).toBe(2046)
    expect(yearAt(START_MS.anomaly, 'anomaly')).toBe(2046)
    expect(yearAt(AUTO_TOTAL_MS, 'anomaly')).toBe(2026)
    let prev = 0
    for (let t = START_MS.warp; t < START_MS.future; t += 50) {
      const y = yearAt(t, 'warp')
      expect(y).toBeGreaterThanOrEqual(prev)
      prev = y
    }
  })
})

describe('portail : contenu', () => {
  it('le nombre d’archives vient des données, jamais d’une valeur codée en dur', () => {
    expect(MISSION.body).toContain(`${TOTAL_ARCHIVES} archives`)
  })

  it('coordonnées au format du design system : valeur absolue et hémisphère', () => {
    expect(formatCoordinates(18.0735, -15.9582)).toBe('18.07°N · 15.96°O')
    expect(formatCoordinates(-33.8688, 151.2093)).toBe('33.87°S · 151.21°E')
    expect(formatCoordinates(18.0735, -15.9582)).not.toMatch(/-/)
  })

  it('l’alternative statique contient tout le contenu narratif', () => {
    const html = renderToStaticMarkup(createElement(StaticIntro))
    const text = html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&gt;/g, '>').replace(/\s+/g, ' ')
    const norm = (s: string) => s.replace(/\s+/g, ' ')
    for (const l of TRANSMISSION) expect(text).toContain(norm(l))
    for (const s of [WARP_TEXT, FUTURE.body, ANOMALY_TEXT, MISSION.body, MISSION.statement, TITLES.transmission, TITLES.warp, TITLES.anomaly]) {
      expect(text).toContain(norm(s))
    }
    expect(html).not.toContain('animation')
    expect(html).toContain('href="/musee"')
  })
})
