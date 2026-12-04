'use client'

import Link from 'next/link'
import { Check } from 'lucide-react'
import { StatusBadge } from '@/components/chronos/primitives'
import type { Archive } from '@/lib/museum-data'
import { getScenario3D } from '@/lib/scenarios-3d'
import { ScenarioStage } from './scenario-stage'

/**
 * Carte d'un scénario fictif dans une salle : année, titre et description à gauche, scène 3D à droite
 * (voir ScenarioStage : chargement automatique à l'approche, pause hors écran, repli texte). L'action
 * « Restaurer l'archive » reste à côté du récit.
 */
export function ScenarioCard({ archive, restored }: { archive: Archive; restored: boolean }) {
  const scenario = getScenario3D(archive.id)
  return (
    <div className={`mt-8 grid gap-8 ${scenario ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-center lg:gap-12' : ''}`} data-testid="future-card">
      <div>
        <StatusBadge status="fiction" />
        <p className="mt-4 font-display text-7xl font-bold text-hope/80 md:text-8xl">{archive.year}</p>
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
      {scenario && <ScenarioStage scenario={scenario} />}
    </div>
  )
}
