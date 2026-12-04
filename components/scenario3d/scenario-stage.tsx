'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import type { Scenario3D } from '@/lib/scenarios-3d'
import { ScenarioFallback } from './scenario-fallback'
import { hasWebGL } from './webgl'

const ScenarioViewer = dynamic(() => import('./scenario-viewer').then((m) => m.ScenarioViewer), { ssr: false, loading: () => <StagePlaceholder /> })

function StagePlaceholder() {
  return <div aria-hidden="true" className="h-[320px] border border-hope/30 bg-void/60 sm:h-[380px] lg:h-[440px]" />
}

/**
 * Emplacement unique de la scène 3D d'un scénario fictif (carte de salle, hero d'exposition) : la 3D n'est téléchargée
 * et montée qu'à l'approche de l'emplacement, sans clic ; le visualiseur se met en pause hors écran ; sans WebGL,
 * la version texte la remplace sans rien télécharger.
 */
export function ScenarioStage({ scenario }: { scenario: Scenario3D }) {
  const box = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<'wait' | 'viewer' | 'fallback'>('wait')

  useEffect(() => {
    const el = box.current
    if (!el) return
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
  }, [])

  return (
    <div ref={box} className="min-w-0">
      {mode === 'wait' && <StagePlaceholder />}
      {mode === 'viewer' && <ScenarioViewer scenario={scenario} compact />}
      {mode === 'fallback' && <ScenarioFallback scenario={scenario} reason="Votre navigateur n’affiche pas la 3D (WebGL indisponible) : voici la version texte du scénario." />}
    </div>
  )
}
