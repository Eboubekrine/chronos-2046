'use client'

import { useId } from 'react'
import { presentationOrder, type FactOrFictionAnswer, type FactOrFictionChallenge, type Verdict } from '@/lib/challenges'
import { ItemStatus, RadioChoice, type TypeProps } from './parts'

const VERDICTS: { value: Verdict; label: string; glyph: string }[] = [
  { value: 'fait', label: 'Fait sourcé', glyph: '◆' },
  { value: 'fiction', label: 'Fiction du musée', glyph: '◇' },
]

/** Fait ou fiction : des cartes d'affirmations à classer, un groupe de deux choix par carte. */
export function FactOrFictionUI({ challenge, answer, onChange, feedback, locked, solved, accent }: TypeProps<FactOrFictionChallenge, FactOrFictionAnswer>) {
  const base = useId()
  const order = presentationOrder(challenge).statements ?? []
  const total = order.length
  return (
    <div className="relative">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan to-transparent opacity-70" />
      <p className="mb-4 pt-4 font-mono text-[11px] uppercase tracking-[0.24em] text-mist">Fragments détectés · analyse individuelle</p>
      <ol className="space-y-4">
      {order.map((id, i) => {
        const s = challenge.statements.find((x) => x.id === id)
        if (!s) return null
        const fb = feedback[id]
        const labelId = `${base}-${id}`
        return (
          <li key={id} className="border-l-2 bg-void/70 p-4 md:p-5" style={{ borderColor: fb ? (fb.ok ? '#50C99A' : '#E9C77B') : `${accent}99` }}>
            <p className="font-mono text-[11px] uppercase tracking-widest text-mist">
              Affirmation {i + 1} sur {total}
            </p>
            <p id={labelId} className="mt-2 text-lg leading-snug">
              {s.text}
            </p>
            <div role="radiogroup" aria-labelledby={labelId} className="mt-4 grid gap-2 sm:grid-cols-2">
              {VERDICTS.map((v) => (
                <RadioChoice
                  key={v.value}
                  name={`${base}-${id}`}
                  value={v.value}
                  checked={answer[id] === v.value}
                  disabled={locked}
                  accent={accent}
                  onSelect={() => onChange({ ...answer, [id]: v.value })}
                >
                  <span className="text-sm font-medium">
                    <span aria-hidden="true" className={v.value === 'fait' ? 'text-gold' : 'text-hope'}>
                      {v.glyph}{' '}
                    </span>
                    {v.label}
                  </span>
                </RadioChoice>
              ))}
            </div>
            {fb && (
              <div className="mt-3 space-y-1" data-testid={`fof-feedback-${id}`}>
                <ItemStatus ok={fb.ok} okText="Bien classé" koText="À revoir" />
                {fb.message && (!fb.ok || solved) && <p className="text-sm leading-relaxed text-ink/85">{fb.message}</p>}
              </div>
            )}
          </li>
        )
      })}
      </ol>
    </div>
  )
}
