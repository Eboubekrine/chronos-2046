'use client'

import { useEffect, useRef } from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import type { TimelineAnswer, TimelineChallenge } from '@/lib/challenges'
import { ItemStatus, type TypeProps } from './parts'

/**
 * Fil du temps : les jalons s'ordonnent avec des boutons Monter / Descendre (aucun glisser-déposer).
 * Le focus suit le jalon déplacé. Les années et le statut ne sont dévoilés qu'après la réussite.
 */
export function TimelineUI({ challenge, answer, onChange, feedback, locked, solved, accent, announce }: TypeProps<TimelineChallenge, TimelineAnswer>) {
  const root = useRef<HTMLOListElement>(null)
  const pending = useRef<{ id: string; dir: 'up' | 'down' } | null>(null)
  const total = answer.length

  useEffect(() => {
    const p = pending.current
    if (!p || !root.current) return
    pending.current = null
    const pick = (dir: string) => root.current?.querySelector<HTMLButtonElement>(`[data-move="${p.id}:${dir}"]`)
    const first = pick(p.dir)
    const target = first && first.getAttribute('aria-disabled') !== 'true' ? first : pick(p.dir === 'up' ? 'down' : 'up')
    target?.focus()
  }, [answer])

  const move = (id: string, dir: 'up' | 'down') => {
    if (locked) return
    const i = answer.indexOf(id)
    const j = dir === 'up' ? i - 1 : i + 1
    if (i < 0 || j < 0 || j >= answer.length) return
    const next = answer.slice()
    next[i] = answer[j] as string
    next[j] = id
    pending.current = { id, dir }
    onChange(next)
    const ev = challenge.events.find((e) => e.id === id)
    announce(`${ev?.text ?? 'Jalon'} : position ${j + 1} sur ${total}.`)
  }

  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-widest" style={{ color: accent }} aria-hidden="true">
        ↑ Le plus ancien
      </p>
      <ol ref={root} className="relative mt-3 space-y-3 border-l-2 pl-5 md:pl-8" style={{ borderColor: `${accent}80` }}>
        {answer.map((id, i) => {
          const ev = challenge.events.find((e) => e.id === id)
          if (!ev) return null
          const fb = feedback[id]
          const atTop = i === 0
          const atBottom = i === total - 1
          return (
            <li key={id} className="relative bg-void/70 p-4 md:p-5" data-testid={`tl-item-${id}`}>
              <span
                aria-hidden="true"
                className="absolute -left-[31px] top-5 h-3 w-3 rotate-45 md:-left-[43px]"
                style={{ background: solved ? accent : '#080D16', border: `2px solid ${accent}` }}
              />
              <p className="font-mono text-[11px] uppercase tracking-widest text-mist">
                Position {i + 1} sur {total}
                {solved && (
                  <span>
                    {' '}
                    · <span style={{ color: accent }}>{ev.year}</span> · {ev.status === 'fiction' ? '◇ Scénario fictif' : '◆ Fait historique'}
                  </span>
                )}
              </p>
              <p className="mt-2 text-lg leading-snug">{ev.text}</p>
              {fb && <ItemStatus className="mt-3" ok={fb.ok} okText="Bien placé" koText="À déplacer" />}
              {!locked && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    data-move={`${id}:up`}
                    aria-disabled={atTop}
                    aria-label={`Monter : ${ev.text}`}
                    onClick={() => move(id, 'up')}
                    className="inline-flex min-h-11 min-w-11 items-center gap-2 border border-white/25 px-4 text-sm hover:border-white/60 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    Monter
                  </button>
                  <button
                    type="button"
                    data-move={`${id}:down`}
                    aria-disabled={atBottom}
                    aria-label={`Descendre : ${ev.text}`}
                    onClick={() => move(id, 'down')}
                    className="inline-flex min-h-11 min-w-11 items-center gap-2 border border-white/25 px-4 text-sm hover:border-white/60 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    Descendre
                  </button>
                </div>
              )}
            </li>
          )
        })}
      </ol>
      <p className="mt-3 font-mono text-[11px] uppercase tracking-widest" style={{ color: accent }} aria-hidden="true">
        ↓ Le plus lointain
      </p>
    </div>
  )
}
