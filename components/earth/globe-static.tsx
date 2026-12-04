/**
 * Globe statique : emplacement réservé avant le chargement de la 3D, et repli sans WebGL ou en cas d'échec.
 * Aucun JavaScript lourd : une simple image NASA (équirectangulaire, 1024 px, domaine public) rognée en disque, centrée
 * approximativement sur la région courante. Le texte alternatif décrit les mêmes archives que la liste sous le globe.
 */
export type GlobeStaticState = 'pending' | 'fallback' | 'failed'

const MESSAGE: Record<GlobeStaticState, string> = {
  pending: 'Globe en chargement…',
  fallback: 'Globe 3D indisponible sur cet appareil : utilisez la liste des archives',
  failed: 'Globe indisponible : utilisez la liste des archives',
}

export function GlobeStatic({ description, state, lon = 0, lat = 0 }: { description: string; state: GlobeStaticState; lon?: number; lat?: number }) {
  const px = ((lon + 180) / 120 - 0.5) * 50
  const py = Math.max(0, Math.min(100, (((90 - lat) / 180) * 1.5 - 0.5) * 200))
  return (
    <>
      <div
        role="img"
        aria-label={description}
        data-globe={state}
        className="relative mx-auto mt-6 aspect-square w-full max-w-[640px] overflow-hidden"
        style={{ contain: 'layout paint style', background: 'radial-gradient(circle at 50% 45%, #0b1a2c 0%, #05080f 72%)' }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-[9%] rounded-full"
          style={{
            backgroundImage: 'url(/textures/earth/day_1k.webp)',
            backgroundSize: '300% 150%',
            backgroundRepeat: 'repeat-x',
            backgroundPosition: `${px}% ${py}%`,
            boxShadow: 'inset -34px -14px 70px rgba(2,6,14,0.82), inset 6px 4px 24px rgba(180,220,255,0.12), 0 0 50px rgba(90,170,255,0.22)',
          }}
        />
        <p className="font-semibold absolute inset-x-0 bottom-3 px-6 text-center text-xs uppercase tracking-widest text-mist">{MESSAGE[state]}</p>
      </div>
      <div className="mx-auto mt-3 min-h-11 max-w-[640px]" aria-hidden="true" />
    </>
  )
}
