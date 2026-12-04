'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { StatusBadge } from '@/components/chronos/primitives'
import type { Archive } from '@/lib/museum-data'
import { getScenario3D } from '@/lib/scenarios-3d'
import { ScenarioFallback } from './scenario-fallback'
import { hasWebGL } from './webgl'

const ScenarioViewer = dynamic(() => import('./scenario-viewer').then((m) => m.ScenarioViewer), { ssr: false, loading: () => <ScenePlaceholder /> })

function ScenePlaceholder() {
  return <div aria-hidden="true" className="h-[320px] border border-hope/30 bg-void/60 sm:h-[380px] lg:h-[440px]" />
}

/**
 * Carte d'un scénario fictif dans une salle : texte à gauche, scène 3D à droite. La 3D n'est téléchargée et montée
 * qu'à l'approche de la carte (aucun clic), se met en pause hors écran (voir ScenarioViewer) et laisse place à une
 * version texte sans WebGL. L'action « Restaurer l'archive » reste disponible à côté du récit.
 */
export function ScenarioCard({ archive, restored }: { archive: Archive; restored: boolean }) {
  const scenario = getScenario3D(archive.id)
  const box = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<'wait' | 'viewer' | 'fallback'>('wait')

  useEffect(() => {
    const el = box.current
    if (!scenario || !el) return
    const start = () => setMode(hasWebGL() ? 'viewer' : 'fallback')
    if (typeof IntersectionObserver === 'undefined') {
      start()
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        start()
      },
      { rootMargin: '200px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [scenario])

  return (
    <div className={`mt-8 grid gap-8 ${scenario ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-center lg:gap-12' : ''}`} data-testid="future-card">
      <div>
        <StatusBadge status="fiction" />
        <p className="mt-4 font-display text-7xl font-bold text-hope/80 md:text-9xl">{archive.year}</p>
        <h3 className="mt-2 font-display text-3xl font-bold md:text-5xl">
          <Link href={`/exposition/${archive.id}`} className="hover:text-hope">
            {archive.title}
          </Link>
        </h3>
        <p className="mt-4 max-w-2xl leading-relaxed text-mist">{archive.summary}</p>
        <div className="mt-6">
          <Link href={`/exposition/${archive.id}`} className="btn btn-primary">
            {restored ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" /> Archive restaurée
              </>
            ) : (
              <>
                Restaurer l&apos;archive<span className="sr-only"> : {archive.title}</span>
              </>
            )}
          </Link>
        </div>
      </div>

      {scenario && (
        <div ref={box} className="min-w-0">
          {mode === 'wait' && <ScenePlaceholder />}
          {mode === 'viewer' && <ScenarioViewer scenario={scenario} compact />}
          {mode === 'fallback' && <ScenarioFallback scenario={scenario} reason="Votre navigateur n’affiche pas la 3D (WebGL indisponible) : voici la version texte du scénario." />}
        </div>
      )}
    </div>
  )
}
