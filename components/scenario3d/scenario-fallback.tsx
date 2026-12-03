import type { Scenario3D } from '@/lib/scenarios-3d'
import { StatusBadge } from '@/components/chronos/primitives'

/**
 * Version statique d'un scénario 3D : WebGL indisponible ou scène en échec. Composant sans three.js, rendu côté serveur
 * possible ; le même contenu pédagogique (description et trois repères) reste lisible sans la 3D.
 */
export function ScenarioFallback({ scenario, reason }: { scenario: Scenario3D; reason: string }) {
  return (
    <div data-testid="scenario3d-fallback" className="border border-dashed border-hope/50 p-5 md:p-8">
      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge status="fiction" />
        <p className="text-sm text-mist">{reason}</p>
      </div>
      <p className="mt-5 max-w-3xl leading-relaxed text-ink/90">{scenario.description}</p>
      <dl className="mt-6 grid gap-6 md:grid-cols-3">
        {scenario.hotspots.map((h) => (
          <div key={h.id} className="border-t border-hope/40 pt-4">
            <dt className="font-display text-lg font-bold">{h.title}</dt>
            <dd className="mt-2 text-sm leading-relaxed text-mist">{h.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
