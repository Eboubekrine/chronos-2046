// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryChallenge } from '@/components/challenge/memory-challenge'
import { CHALLENGES, getPrimaryChallenge } from '@/lib/challenge-data'
import { correctAnswer } from '@/lib/challenges'
import { getRoom, ARCHIVES } from '@/lib/museum-data'

afterEach(cleanup)

const setup = (archiveId: string, onSolved = vi.fn()) => {
  const challenge = getPrimaryChallenge(archiveId)!
  const archive = ARCHIVES.find((a) => a.id === archiveId)!
  const room = getRoom(archive.room)!
  render(<MemoryChallenge challenge={challenge} room={room} mode="primary" onSolved={onSolved} />)
  return { challenge, onSolved }
}

describe('MemoryChallenge (jsdom)', () => {
  it('une seule région aria-live polie, Valider inactif mais focusable tant que la réponse est incomplète', () => {
    setup('ignition-fusion')
    expect(document.querySelectorAll('[aria-live]')).toHaveLength(1)
    expect(document.querySelector('[aria-live]')?.getAttribute('aria-live')).toBe('polite')
    const validate = screen.getByRole('button', { name: 'Valider' })
    expect(validate.getAttribute('aria-disabled')).toBe('true')
    expect(validate.hasAttribute('disabled')).toBe(false)
  })

  it('valider une réponse incomplète n’appelle jamais onSolved et donne une consigne', () => {
    const { onSolved } = setup('ignition-fusion')
    fireEvent.click(screen.getByRole('button', { name: 'Valider' }))
    expect(onSolved).not.toHaveBeenCalled()
    expect(screen.getByTestId('challenge-result').textContent).toMatch(/avant de valider/)
  })

  it('afficher la réponse restaure une seule fois, avec l’explication, puis verrouille le défi', () => {
    const { challenge, onSolved } = setup('ignition-fusion')
    fireEvent.click(screen.getByRole('button', { name: 'Voir la réponse et restaurer' }))
    expect(onSolved).toHaveBeenCalledTimes(1)
    expect(onSolved).toHaveBeenCalledWith({ revealed: true })
    expect(screen.getByTestId('challenge-result').textContent).toContain(challenge.explanation)
    expect(screen.queryByRole('button', { name: 'Valider' })).toBeNull()
    fireEvent.click(screen.getByTestId('memory-challenge'))
    expect(onSolved).toHaveBeenCalledTimes(1)
  })

  it('timeline : on part d’un ordre complet qui n’est jamais la solution', () => {
    for (const c of CHALLENGES.filter((x) => x.type === 'timeline')) {
      cleanup()
      const room = getRoom(ARCHIVES.find((a) => a.id === c.archiveId)!.room)!
      render(<MemoryChallenge challenge={c} room={room} mode="bonus" />)
      const ids = [...document.querySelectorAll('[data-testid^="tl-item-"]')].map((e) => e.getAttribute('data-testid')!.replace('tl-item-', ''))
      expect(ids).toHaveLength(c.type === 'timeline' ? c.events.length : 0)
      expect(ids).not.toEqual(correctAnswer(c))
    }
  })
})
