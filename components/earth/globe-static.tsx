import type { Era } from './earth-logic'

/**
 * Globe statique : emplacement réservé avant le chargement de la 3D, et repli sans WebGL ou en cas d'échec.
 * Aucun JavaScript lourd : une simple image NASA (équirectangulaire, 1024 px, domaine public) rognée en disque, centrée
 * approximativement sur la région courante. Dès 768 px, deux disques (2026 réel · 2046 fiction) comme le comparateur ;
 * en dessous, un seul disque. Le texte alternatif décrit les mêmes archives que la liste sous le globe.
 * Mêmes dimensions que le comparateur chargé (cadre + rangée d'outils réservée) : aucun décalage de mise en page.
 */
export type GlobeStaticState = 'pending' | 'fallback' | 'failed'

const MESSAGE: Record<GlobeStaticState, string> = {
  pending: 'Globe en chargement…',
  fallback: 'Globe 3D indisponible sur cet appareil : utilisez la liste des archives',
  failed: 'Globe indisponible : utilisez la liste des archives',
}

/** Rangée d'outils sous le cadre : hauteur réservée (2 lignes sous 480 px, 1 ligne au-delà), partagée avec le globe chargé. */
export const TOOLBAR_ROW = 'mt-3 flex min-h-[102px] flex-wrap items-start justify-center gap-x-4 gap-y-2 min-[480px]:min-h-[54px]'

function Disc({ era, lon, lat, className }: { era: Era; lon: number; lat: number; className?: string }) {
  const px = ((lon + 180) / 120 - 0.5) * 50
  const py = Math.max(0, Math.min(100, (((90 - lat) / 180) * 1.5 - 0.5) * 200))
  const future = era === '2046'
  return (
    <div className={'relative ' + (className ?? '')}>
      <div
        aria-hidden="true"
        className="absolute inset-[9%] rounded-full"
        style={{
          backgroundImage: 'url(/textures/earth/day_1k.webp)',
          backgroundSize: '300% 150%',
          backgroundRepeat: 'repeat-x',
          backgroundPosition: `${px}% ${py}%`,
          boxShadow: 'inset -34px -14px 70px rgba(2,6,14,0.82), inset 6px 4px 24px rgba(180,220,255,0.1), 0 0 24px rgba(90,170,255,0.12)',
        }}
      />
      <span
        aria-hidden="true"
        className={'font-semibold absolute left-2 top-2 bg-void/90 px-2 py-1 text-[10px] uppercase tracking-widest sm:text-xs ' + (future ? 'text-hope' : 'text-gold')}
      >
        {future ? '◇ 2046 · fiction' : '◆ 2026 · données réelles'}
      </span>
    </div>
  )
}

export function GlobeStatic({ description, state, lon = 0, lat = 0, era = '2026' }: { description: string; state: GlobeStaticState; lon?: number; lat?: number; era?: Era }) {
  // Mobile : l'époque active ; bureau : les deux. La disposition est purement CSS (aucun décalage à l'hydratation).
  return (
    <>
      <div
        role="img"
        aria-label={description}
        data-globe={state}
        className="relative mx-auto mt-3 grid aspect-square w-full max-w-[640px] grid-cols-1 overflow-hidden border border-white/15 md:aspect-[2/1] md:max-w-[1120px] md:grid-cols-2"
        style={{ contain: 'layout paint style', background: 'radial-gradient(circle at 50% 45%, #0b1a2c 0%, #05080f 72%)' }}
      >
        {/* Sur bureau l'ordre est toujours 2026 puis 2046 ; sur mobile, seule l'époque active s'affiche. */}
        <Disc era="2026" lon={lon} lat={lat} className={era === '2026' ? '' : 'max-md:hidden'} />
        <Disc era="2046" lon={lon} lat={lat} className={era === '2046' ? '' : 'max-md:hidden'} />
        <p className="font-semibold absolute inset-x-0 bottom-3 px-6 text-center text-xs uppercase tracking-widest text-mist">{MESSAGE[state]}</p>
      </div>
      <div className={TOOLBAR_ROW} aria-hidden="true" />
    </>
  )
}
