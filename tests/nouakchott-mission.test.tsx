// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { ARCHIVES } from '@/lib/museum-data'

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))

const KEY = 'chronos-2046:progress:v1'
const DEMO_KEY = 'chronos-2046:demo:v1'

/** Le magasin de progression est un singleton de module : on recharge le composant à chaque test. */
async function mount() {
  vi.resetModules()
  const { NouakchottMission } = await import('@/components/lab/nouakchott-mission')
  render(<NouakchottMission />)
}
const storedMissions = () => (JSON.parse(localStorage.getItem(KEY) ?? '{"missions":[]}') as { missions: string[] }).missions

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  window.requestAnimationFrame = (cb: FrameRequestCallback) => {
    cb(0)
    return 0
  }
  window.HTMLElement.prototype.scrollIntoView = () => {}
})
afterEach(cleanup)

describe('NouakchottMission (jsdom)', () => {
  it('plan incomplet : message clair, aucun résultat, mission non accomplie', async () => {
    await mount()
    fireEvent.change(screen.getByRole('slider', { name: 'Protection côtière' }), { target: { value: '60' } })
    expect(screen.getByText(/Reste 40 points à répartir/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Valider mon plan' }))
    expect(document.querySelector('[aria-live=polite]')?.textContent).toMatch(/Plan non valide/)
    expect(document.querySelectorAll('[data-dimension]')).toHaveLength(0)
    expect(storedMissions()).not.toContain('nouakchott')
  })

  it('budget dépassé : 101 points refusés', async () => {
    await mount()
    fireEvent.click(screen.getByRole('button', { name: 'Plan équilibré' }))
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter 1 point : Recyclage' }))
    expect(screen.getByText(/Budget dépassé : retirez 1 point/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Valider mon plan' }))
    expect(storedMissions()).not.toContain('nouakchott')
  })

  it('plan valide : cinq dimensions expliquées, notes de compromis, mission accomplie', async () => {
    await mount()
    fireEvent.click(screen.getByRole('button', { name: 'Ville connectée' }))
    fireEvent.click(screen.getByRole('button', { name: 'Valider mon plan' }))
    expect(document.querySelectorAll('[data-dimension]')).toHaveLength(5)
    expect(screen.getAllByText(/Pourquoi \?/)).toHaveLength(5)
    expect(screen.getByTestId('nk-notes').textContent).toMatch(/Risque de submersion/)
    expect(storedMissions()).toEqual(['nouakchott'])
  })

  it('mode démonstration : le plan est validé mais la progression réelle n’est jamais écrite', async () => {
    sessionStorage.setItem(
      DEMO_KEY,
      JSON.stringify({ v: 1, restored: [{ id: ARCHIVES[0].id, at: '2026-01-01T00:00:00.000Z' }], visitedRooms: [], missions: [], capsule: null }),
    )
    await mount()
    fireEvent.click(screen.getByRole('button', { name: 'Plan équilibré' }))
    fireEvent.click(screen.getByRole('button', { name: 'Valider mon plan' }))
    expect(document.querySelectorAll('[data-dimension]')).toHaveLength(5)
    expect(document.querySelector('[aria-live=polite]')?.textContent).toMatch(/Mode démonstration/)
    expect(localStorage.getItem(KEY)).toBeNull()
  })
})
