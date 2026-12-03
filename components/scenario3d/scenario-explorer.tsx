'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'
import { Box } from 'lucide-react'
import { StatusBadge } from '@/components/chronos/primitives'
import { getScenario3D } from '@/lib/scenarios-3d'
import { ScenarioFallback } from './scenario-fallback'

/**
 * Lanceur « Explorer en 3D » d'un scénario fictif. three.js, React Three Fiber et la scène ne sont téléchargés qu'au clic
 * (préchargés au survol ou au focus du bouton) ; sans WebGL, la version texte s'affiche à la place, sans rien télécharger.
 */
const loadViewer = () => import('./scenario-viewer').then((m) => m.ScenarioViewer)
const ScenarioViewer = dynamic(loadViewer, {
  ssr: false,
  loading: () => (
    <p role="status" className="border border-white/10 p-6 text-mist">
      Chargement de la scène 3D…
    </p>
  ),
})

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    const gl = (canvas.getContext('webgl2') ?? canvas.getContext('webgl')) as WebGLRenderingContext | null
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(window.WebGLRenderingContext && gl)
  } catch {
    return false
  }
}

export function ScenarioExplorer({ archiveId, title }: { archiveId: string; title: string }) {
  const scenario = getScenario3D(archiveId)
  const [mode, setMode] = useState<'idle' | 'viewer' | 'fallback'>('idle')
  if (!scenario) return null

  return (
    <section aria-labelledby={`scene3d-${archiveId}`} className="border-t border-white/10 py-16 md:py-20" data-testid="scenario3d">
      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge status="fiction" />
        <p className="font-semibold text-xs uppercase tracking-[0.16em] text-mist">Explorer en 3D</p>
      </div>
      <h2 id={`scene3d-${archiveId}`} className="mt-4 font-display text-3xl font-bold md:text-4xl">
        Visiter ce futur imaginé
      </h2>
      <p className="mt-3 max-w-2xl text-mist">
        Une maquette 3D du scénario « {title} » : tournez autour, zoomez et touchez les repères pour comprendre son mécanisme. C’est une illustration fictive.
      </p>

      <div className="mt-8">
        {mode === 'idle' && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setMode(hasWebGL() ? 'viewer' : 'fallback')}
            onPointerEnter={() => void loadViewer()}
            onFocus={() => void loadViewer()}
          >
            <Box className="h-4 w-4" aria-hidden="true" /> Explorer en 3D
          </button>
        )}
        {mode === 'viewer' && (
          <>
            <ScenarioViewer scenario={scenario} />
            <button type="button" className="btn btn-secondary mt-6" onClick={() => setMode('idle')}>
              Fermer la scène 3D
            </button>
          </>
        )}
        {mode === 'fallback' && (
          <>
            <ScenarioFallback scenario={scenario} reason="Votre navigateur n’affiche pas la 3D (WebGL indisponible) : voici la version texte du scénario." />
            <button type="button" className="btn btn-secondary mt-6" onClick={() => setMode('idle')}>
              Fermer
            </button>
          </>
        )}
      </div>
    </section>
  )
}
