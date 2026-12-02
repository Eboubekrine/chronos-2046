'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Share2 } from 'lucide-react'
import { ARCHIVES, getRoom } from '@/lib/museum-data'
import { progressActions, useProgress } from '@/lib/progress'
import { Portal } from '@/components/chronos/primitives'

const LINES = [
  'Vous avez exploré notre passé.',
  'Vous avez découvert nos futurs possibles.',
  "Mais le futur n'est pas encore écrit.",
  'Il commence avec vous.',
]

export function FinalExperience() {
  const { restored, ratio, isRestored, missions } = useProgress()
  const [step, setStep] = useState(0)
  const [copied, setCopied] = useState(false)
  const complete = ratio === 1

  useEffect(() => {
    if (!complete) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return setStep(LINES.length)
    const iv = setInterval(() => setStep((s) => (s >= LINES.length ? s : s + 1)), 1700)
    return () => clearInterval(iv)
  }, [complete])

  const share = async () => {
    const text = `J'ai restauré ${restored.length}/18 mémoires de l'humanité au musée CHRONOS 2046. Le futur ne se prédit pas. Il se construit.`
    try {
      if (navigator.share) await navigator.share({ title: 'CHRONOS 2046', text, url: window.location.origin })
      else {
        await navigator.clipboard.writeText(`${text} ${window.location.origin}`)
        setCopied(true)
      }
    } catch {}
  }

  return (
    <div
      className="relative min-h-[calc(100dvh-4rem)] overflow-hidden transition-colors duration-[3000ms]"
      style={{ background: complete ? 'radial-gradient(ellipse at 50% 40%, #1d4a48 0%, #102434 45%, #080D16 100%)' : undefined }}
    >
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {ARCHIVES.map((a, i) => {
          const ang = (i / ARCHIVES.length) * Math.PI * 2
          const x = Math.round(500 + Math.cos(ang) * 420)
          const y = Math.round(450 + Math.sin(ang) * 380)
          const on = isRestored(a.id)
          const color = getRoom(a.room)!.accent
          return (
            <g key={a.id}>
              <line
                x1={x}
                y1={y}
                x2="500"
                y2="450"
                stroke={color}
                strokeOpacity={on ? 0.5 : 0.06}
                strokeDasharray="600"
                strokeDashoffset={on ? 0 : 600}
                style={{ transition: `stroke-dashoffset 2s ease-out ${i * 90}ms` }}
              />
              <circle cx={x} cy={y} r={on ? 6 : 3} fill={on ? color : '#94A3B8'} opacity={on ? 1 : 0.3} />
            </g>
          )
        })}
      </svg>

      <div className="relative mx-auto flex max-w-5xl flex-col items-center px-6 py-16 text-center md:py-24">
        <div className="w-60 md:w-80">
          <Portal intensity={ratio}>
            <span className="font-mono text-[10px] uppercase tracking-widest text-ink">
              {complete ? 'Portail restauré' : `${restored.length}/18`}
            </span>
          </Portal>
        </div>

        {complete ? (
          <>
            <h1 className="sr-only">Épilogue — Le portail est restauré</h1>
            <div className="mt-12 space-y-3" aria-live="polite">
              {LINES.map((l, i) => (
                <p
                  key={l}
                  className="font-display text-3xl font-bold leading-tight text-balance transition-all duration-1000 md:text-6xl"
                  style={{
                    opacity: step > i ? 1 : 0,
                    transform: step > i ? 'none' : 'translateY(16px)',
                    color: i === LINES.length - 1 ? '#50C99A' : '#F4F5F7',
                  }}
                >
                  {l}
                </p>
              ))}
            </div>
            <div
              className="mt-14 flex flex-wrap justify-center gap-4 transition-opacity duration-1000"
              style={{ opacity: step >= LINES.length ? 1 : 0 }}
            >
              <button type="button" onClick={share} className="flex items-center gap-2 bg-hope px-6 py-3.5 font-mono text-xs uppercase tracking-widest text-void hover:bg-ink">
                <Share2 className="h-4 w-4" aria-hidden="true" /> Partager mon voyage
              </button>
              <Link href="/labo" className="border border-white/30 px-6 py-3.5 font-mono text-xs uppercase tracking-widest hover:border-cyan hover:text-cyan">
                Construire mon futur
              </Link>
              <Link href="/musee" className="px-6 py-3.5 font-mono text-xs uppercase tracking-widest text-mist hover:text-ink">
                Continuer l&apos;exploration
              </Link>
            </div>
            <p className="mt-4 text-sm text-hope" aria-live="polite">{copied ? 'Message copié dans le presse-papiers.' : ''}</p>
            <p className="mt-10 font-mono text-[11px] text-mist">
              {restored.length} archives · {missions.length}/6 missions · CHRONOS 2046 — Nuit de l&apos;Info 2026
            </p>
          </>
        ) : (
          <>
            <h1 className="mt-12 font-display text-4xl font-bold leading-tight md:text-6xl">
              Le portail n&apos;est pas encore <span className="text-anomaly">restauré</span>.
            </h1>
            <p className="mt-6 max-w-lg text-mist">
              Il reste {18 - restored.length} mémoires dispersées dans le musée. Chaque archive restaurée reconnecte un fil de
              lumière vers le portail.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Link href="/musee" className="bg-gold px-6 py-3.5 font-mono text-xs uppercase tracking-widest text-void hover:bg-ink">
                Retourner au hall
              </Link>
              <button
                type="button"
                onClick={() => progressActions.restoreAll()}
                className="border border-white/20 px-6 py-3.5 font-mono text-xs uppercase tracking-widest hover:border-cyan hover:text-cyan"
              >
                Mode jury : restaurer toutes les mémoires
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
