'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { useReducedMotion } from '@/lib/motion'

const MOMENT_MS = 6200

/**
 * Conclusion brève et non modale du Musée vivant. Elle ne bloque jamais la navigation et n'est jouée
 * qu'une fois par session par `MuseumHall`. En mouvement réduit, le résultat final reste visible sans séquence.
 */
export function RestorationMoment({ onDone }: { onDone(): void }) {
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced) return
    const timer = window.setTimeout(onDone, MOMENT_MS)
    return () => window.clearTimeout(timer)
  }, [onDone, reduced])

  return (
    <aside
      aria-label="Restauration complète du musée"
      data-testid="restoration-moment"
      className="relative mx-auto mb-10 max-w-[1440px] overflow-hidden border-y border-hope/50 bg-deep/95 px-4 py-7 md:px-8"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-y-0 left-1/2 w-px bg-hope/60 shadow-[0_0_42px_12px_rgb(80_201_154_/_0.24)]" />
        <div className="absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan/30 shadow-[0_0_80px_rgb(80_201_154_/_0.18)] motion-safe:animate-pulse" />
      </div>
      <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-hope">Synchronisation accomplie · 6 salles en lumière</p>
          <h2 className="mt-3 font-display text-3xl font-bold md:text-5xl">Le portail se souvient de tout.</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-mist">
            Les vingt mémoires sont reconnectées. Le flux vers 2046 est stable ; votre voyage peut maintenant devenir un message pour l’avenir.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 md:justify-end">
          <Link href="/final" className="inline-flex min-h-11 items-center bg-hope px-6 py-3 font-mono text-xs uppercase tracking-widest text-void hover:bg-ink">
            Entrer dans l’épilogue
          </Link>
          <button type="button" onClick={onDone} className="min-h-11 border border-white/25 px-5 py-3 font-mono text-xs uppercase tracking-widest text-ink hover:border-cyan hover:text-cyan">
            Continuer dans le hall
          </button>
        </div>
      </div>
    </aside>
  )
}
