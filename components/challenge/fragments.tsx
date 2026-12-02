'use client'

import { useState } from 'react'
import { Check, RotateCcw } from 'lucide-react'
import { presentationOrder, type FragmentsAnswer, type FragmentsChallenge } from '@/lib/challenges'
import { cn } from '@/lib/utils'
import type { TypeProps } from './parts'

/**
 * Fragments de mémoire : un récit à trous. Un trou est « actif » ; choisir un fragment le place dans ce trou.
 * Chaque fragment n'est utilisable qu'une fois : le replacer ailleurs le déplace. Tout se fait avec des boutons.
 */
export function FragmentsUI({ challenge, answer, onChange, feedback, locked, accent, announce }: TypeProps<FragmentsChallenge, FragmentsAnswer>) {
  const blanks = challenge.segments.flatMap((s) => (s.kind === 'blank' ? [s.id] : []))
  const [active, setActive] = useState<string>(blanks[0] ?? '')
  const order = presentationOrder(challenge).fragments ?? []
  const textOf = (id: string) => challenge.fragments.find((f) => f.id === id)?.text ?? ''
  const slotOf = (fragmentId: string) => blanks.find((b) => answer[b] === fragmentId)

  const place = (fragmentId: string) => {
    if (locked) return
    const here = slotOf(fragmentId)
    if (here === active) {
      const next = { ...answer }
      delete next[active]
      onChange(next)
      announce(`Fragment retiré du trou ${blanks.indexOf(active) + 1}.`)
      return
    }
    const next: FragmentsAnswer = { ...answer }
    if (here) delete next[here]
    next[active] = fragmentId
    onChange(next)
    const following = blanks.find((b) => !next[b])
    if (following && following !== active) {
      setActive(following)
      announce(`Fragment placé dans le trou ${blanks.indexOf(active) + 1}. Trou ${blanks.indexOf(following) + 1} sélectionné.`)
    } else {
      announce(`Fragment placé dans le trou ${blanks.indexOf(active) + 1}.`)
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-t border-white/10 pt-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-mist">Archive incomplète · sélectionne un emplacement</p>
      </div>
      <p className="bg-void/70 p-4 text-lg leading-[2.6] md:p-6 md:text-xl md:leading-[2.6]" data-testid="fragments-narrative">
        {challenge.segments.map((seg, i) => {
          if (seg.kind === 'text') return <span key={i}>{seg.text}</span>
          const n = blanks.indexOf(seg.id) + 1
          const value = answer[seg.id]
          const fb = feedback[seg.id]
          const isActive = active === seg.id && !locked
          return (
            <button
              key={i}
              type="button"
              disabled={locked}
              aria-pressed={isActive}
              onClick={() => setActive(seg.id)}
              data-testid={`blank-${seg.id}`}
              className={cn(
                'mx-1 inline-flex min-h-11 max-w-full items-center gap-2 border px-3 py-1 align-middle text-left text-base leading-snug transition-all',
                value ? 'text-ink' : 'text-mist',
                isActive && 'outline outline-2 outline-offset-2',
              )}
              style={{
                borderColor: value ? accent : 'rgba(148,163,184,0.5)',
                borderStyle: value ? 'solid' : 'dashed',
                background: value ? `${accent}26` : '#080D16',
                outlineColor: accent,
                boxShadow: value ? `0 0 18px -6px ${accent}` : 'none',
              }}
            >
              <span className="sr-only">{`Trou ${n} sur ${blanks.length} : `}</span>
              <span aria-hidden="true" className="font-mono text-[11px]" style={{ color: accent }}>
                {n}
              </span>
              <span>{value ? textOf(value) : <span aria-hidden="true">…………</span>}</span>
              {!value && <span className="sr-only">vide</span>}
              {fb && <span className="sr-only">{fb.ok ? ', bien placé' : ', à revoir'}</span>}
              {fb &&
                (fb.ok ? (
                  <Check className="h-4 w-4 shrink-0 text-hope" aria-hidden="true" />
                ) : (
                  <RotateCcw className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                ))}
            </button>
          )
        })}
      </p>

      <div>
        <p className="font-mono text-[11px] uppercase tracking-widest text-mist" id={`${challenge.id}-tray`}>
          Fragments disponibles · chacun ne sert qu’une fois
        </p>
        <div role="group" aria-labelledby={`${challenge.id}-tray`} className="mt-3 grid gap-2 sm:grid-cols-2">
          {order.map((id) => {
            const slot = slotOf(id)
            const inActive = slot === active
            return (
              <button
                key={id}
                type="button"
                disabled={locked}
                aria-pressed={!!slot && inActive}
                onClick={() => place(id)}
                data-testid={`fragment-${id}`}
                className="flex min-h-12 items-center justify-between gap-3 border bg-void px-4 py-3 text-left text-sm transition-colors hover:bg-white/5"
                style={{ borderColor: slot ? accent : 'rgba(148,163,184,0.35)', background: slot ? `${accent}14` : undefined }}
              >
                <span>{textOf(id)}</span>
                {slot ? (
                  <span className="shrink-0 font-mono text-[11px] uppercase tracking-wider" style={{ color: accent }}>
                    Trou {blanks.indexOf(slot) + 1}
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
