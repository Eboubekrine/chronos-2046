'use client'

import { useEffect, useRef, useState } from 'react'
import type { Capsule } from '@/lib/progress'
import { OPENING_YEAR } from './capsule-text'

const SEAL_MS = 1400
const TOTAL_MS = 3800

/**
 * Cérémonie de scellement : le sceau se pose sur le message, puis celui-ci s'envole vers 2046.
 * Purement décorative : la capsule est déjà enregistrée, l'animation se saute d'un geste et n'est jamais
 * rendue avec « réduire les animations » (le parent saute directement au résultat).
 * L'annonce vocale est faite une seule fois par le parent (role=status) : tout le décor est masqué aux lecteurs d'écran.
 */
export function SealingCeremony({ capsule, onDone }: { capsule: Capsule; onDone(): void }) {
  const [stamped, setStamped] = useState(false)
  const [flying, setFlying] = useState(false)
  const skipRef = useRef<HTMLButtonElement>(null)
  const doneRef = useRef(onDone)
  useEffect(() => {
    doneRef.current = onDone
  })

  useEffect(() => {
    skipRef.current?.focus() // le formulaire vient de disparaître : le focus reste dans la page
    const s = setTimeout(() => setStamped(true), 150)
    const a = setTimeout(() => setFlying(true), SEAL_MS)
    const b = setTimeout(() => doneRef.current(), TOTAL_MS)
    return () => {
      clearTimeout(s)
      clearTimeout(a)
      clearTimeout(b)
    }
  }, [])

  return (
    <div className="mx-auto flex max-w-md flex-col items-center">
      <div aria-hidden="true" className="relative h-[52dvh] min-h-[320px] w-full max-w-sm overflow-hidden">
        {/* faisceau vers l'avenir */}
        <div
          className="absolute bottom-0 left-1/2 top-0 w-px bg-gradient-to-t from-cyan/70 via-cyan/20 to-transparent"
          style={{ opacity: flying ? 1 : 0.25, transition: 'opacity 1.2s ease' }}
        />
        <p
          className="absolute inset-x-0 top-2 text-center font-mono text-5xl font-bold tracking-[0.2em] text-cyan"
          style={{ opacity: flying ? 1 : 0.25, textShadow: flying ? '0 0 24px rgb(84 230 231 / 0.5)' : 'none', transition: 'opacity 1.6s ease 0.4s' }}
        >
          {OPENING_YEAR}
        </p>

        {/* le message */}
        <div
          className="absolute bottom-6 left-1/2 w-64 max-w-[80%]"
          style={{
            transform: `translateX(-50%) translateY(${flying ? '-38dvh' : '0'}) scale(${flying ? 0.35 : 1})`,
            transformOrigin: '50% 100%',
            opacity: flying ? 0 : 1,
            transition: flying ? 'transform 2.2s cubic-bezier(.55,0,.3,1), opacity 1s ease 1.2s' : 'none',
          }}
        >
          <div className="border border-gold/60 bg-deep p-4 shadow-[0_0_40px_rgb(233_199_123_/_0.12)]">
            <p className="font-mono text-[11px] uppercase tracking-widest text-gold">{capsule.code}</p>
            <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-ink">{capsule.problem}</p>
            <p className="mt-3 truncate font-mono text-[11px] text-mist">{capsule.signature}</p>
          </div>
          <div
            className="mx-auto -mt-5 flex h-10 w-10 items-center justify-center rounded-full bg-gold font-mono text-[10px] font-bold text-void"
            style={{ transform: `scale(${stamped ? 1 : 0.2})`, opacity: stamped ? 1 : 0, transition: 'transform 0.5s cubic-bezier(.3,1.6,.5,1), opacity 0.3s' }}
          >
            CHR
          </div>
        </div>
      </div>

      <p aria-hidden="true" className="mt-4 font-mono text-xs uppercase tracking-[0.3em] text-cyan">
        {flying ? 'Envol symbolique vers 2046…' : 'Scellement de la capsule…'}
      </p>
      <button
        ref={skipRef}
        type="button"
        onClick={() => doneRef.current()}
        className="mt-6 min-h-11 border border-white/20 px-5 py-2.5 font-mono text-xs uppercase tracking-widest text-ink hover:border-cyan hover:text-cyan"
      >
        Passer l&apos;animation
      </button>
    </div>
  )
}
