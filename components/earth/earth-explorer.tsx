'use client'

import Link from 'next/link'
import { useMemo, useRef, useState } from 'react'
import { geoDistance, geoGraticule10, geoOrthographic, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { FeatureCollection, Geometry } from 'geojson'
import world from 'world-atlas/countries-110m.json'
import { ArrowRight } from 'lucide-react'
import { ARCHIVES, ROOMS, getRoom, type Archive, type Continent, type RoomSlug } from '@/lib/museum-data'
import { Eyebrow, StatusBadge } from '@/components/chronos/primitives'
import { MissionTracker } from '@/components/chronos/trackers'
import { cn } from '@/lib/utils'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const topo = world as any
const countries = feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry, { name: string }>
const graticule = geoGraticule10()

const VIEWS: { label: Continent | 'Mauritanie'; rot: [number, number] }[] = [
  { label: 'Mauritanie', rot: [10.5, -20] },
  { label: 'Afrique', rot: [-18, -5] },
  { label: 'Europe', rot: [-10, -48] },
  { label: 'Amériques', rot: [85, -20] },
  { label: 'Asie', rot: [-95, -30] },
  { label: 'Océanie', rot: [-140, 25] },
]

const LENS: Record<string, { now: string; then: string }> = {
  Mauritanie: {
    now: 'Désertification active, forte dépendance aux importations alimentaires, potentiel solaire et éolien encore peu exploité.',
    then: 'Scénario : corridors verts de la Grande Muraille, port d’hydrogène vert à Nouakchott, oasis de l’Adrar irriguées par l’humidité de l’air.',
  },
  Afrique: {
    now: 'Population la plus jeune du monde, 600 millions de personnes sans électricité (AIE, 2023), paiement mobile pionnier.',
    then: 'Scénario : continent leader du solaire décentralisé, diagnostic médical de poche, universités nomades.',
  },
  Europe: {
    now: 'Cadre juridique fort sur les données (RGPD), transition énergétique engagée mais incomplète.',
    then: 'Scénario : réseaux électriques interconnectés avec l’Afrique du Nord, villes sans voitures thermiques.',
  },
  Amériques: {
    now: 'Pôles de recherche majeurs, Amazonie sous pression, inégalités d’accès aux soins.',
    then: 'Scénario : Amazonie protégée à 80 %, premières centrales de fusion expérimentales raccordées.',
  },
  Asie: {
    now: 'Premier producteur mondial de panneaux solaires, mégapoles exposées à la chaleur et aux inondations.',
    then: 'Scénario : villes-éponges généralisées, rizières à faibles émissions de méthane.',
  },
  Océanie: {
    now: 'États insulaires menacés par la montée des eaux, récifs coralliens fragilisés.',
    then: 'Scénario : récifs restaurés par aquaculture corallienne, archipels autonomes en énergie.',
  },
}

export function EarthExplorer() {
  const [rot, setRot] = useState<[number, number]>([10.5, -20])
  const [view, setView] = useState<string>('Mauritanie')
  const [theme, setTheme] = useState<RoomSlug | 'all'>('all')
  const [maxYear, setMaxYear] = useState(2046)
  const [lens, setLens] = useState(50)
  const [selected, setSelected] = useState<Archive | null>(ARCHIVES.find((a) => a.id === 'hydrogene-nouakchott') ?? null)
  const drag = useRef<{ x: number; y: number; r: [number, number] } | null>(null)

  const size = 600
  const projection = useMemo(
    () => geoOrthographic().scale(285).translate([size / 2, size / 2]).rotate([rot[0], rot[1]]).clipAngle(90),
    [rot],
  )
  const path = geoPath(projection)

  const filtered = ARCHIVES.filter((a) => (theme === 'all' || a.room === theme) && a.year <= maxYear)

  const onPointerDown = (e: React.PointerEvent) => {
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, r: rot }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    const dy = e.clientY - drag.current.y
    setRot([drag.current.r[0] + dx * 0.3, Math.max(-70, Math.min(70, drag.current.r[1] - dy * 0.3))])
  }
  const onKey = (e: React.KeyboardEvent) => {
    const step = 10
    if (e.key === 'ArrowLeft') setRot(([x, y]) => [x + step, y])
    else if (e.key === 'ArrowRight') setRot(([x, y]) => [x - step, y])
    else if (e.key === 'ArrowUp') setRot(([x, y]) => [x, Math.max(-70, y - step)])
    else if (e.key === 'ArrowDown') setRot(([x, y]) => [x, Math.min(70, y + step)])
    else return
    e.preventDefault()
  }

  const center: [number, number] = [-rot[0], -rot[1]]
  const lensData = LENS[view] ?? LENS.Afrique

  const globe = (era: '2026' | '2046') => (
    <>
      <circle cx={size / 2} cy={size / 2} r={285} fill={era === '2046' ? '#0E2A3A' : '#0D1622'} />
      <path d={path(graticule) ?? ''} fill="none" stroke={era === '2046' ? '#54E6E7' : '#94A3B8'} strokeOpacity={era === '2046' ? 0.18 : 0.08} />
      {countries.features.map((f, i) => {
        const isMr = f.properties?.name === 'Mauritania'
        return (
          <path
            key={i}
            d={path(f) ?? ''}
            fill={
              era === '2046'
                ? isMr
                  ? '#50C99A'
                  : '#2E6B58'
                : isMr
                  ? '#8A7350'
                  : '#2A3444'
            }
            stroke={era === '2046' ? '#50C99A' : '#94A3B8'}
            strokeOpacity={era === '2046' ? 0.5 : 0.25}
            strokeWidth={0.5}
          />
        )
      })}
    </>
  )

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <MissionTracker mission="earth" />
      <section className="pt-12 md:pt-16">
        <Eyebrow>Salle 07 · Cartographie temporelle</Eyebrow>
        <h1 className="mt-4 font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-8xl">
          Terre <span className="text-cyan">2046</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-mist">
          Faites tourner le globe, filtrez les archives et faites glisser la Lentille temporelle pour comparer le monde de
          2026 avec ses transformations imaginées en 2046.
        </p>
      </section>

      <section className="mt-10 grid gap-8 lg:grid-cols-[1fr_400px]">
        <div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Centrer le globe sur une région">
            {VIEWS.map((v) => (
              <button
                key={v.label}
                type="button"
                aria-pressed={view === v.label}
                onClick={() => {
                  setView(v.label)
                  setRot(v.rot)
                }}
                className={cn(
                  'border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider',
                  view === v.label ? 'border-cyan bg-cyan text-void' : 'border-white/15 text-mist hover:text-ink',
                )}
              >
                {v.label}
              </button>
            ))}
          </div>

          <div className="relative mx-auto mt-6 aspect-square w-full max-w-[640px]">
            <svg
              viewBox={`0 0 ${size} ${size}`}
              className="h-full w-full cursor-grab touch-none select-none active:cursor-grabbing"
              role="application"
              aria-label="Globe interactif. Utilisez les flèches du clavier pour le faire pivoter."
              tabIndex={0}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
              onKeyDown={onKey}
            >
              <defs>
                <radialGradient id="atmo">
                  <stop offset="88%" stopColor="#54E6E7" stopOpacity="0" />
                  <stop offset="94%" stopColor="#54E6E7" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#54E6E7" stopOpacity="0" />
                </radialGradient>
                <clipPath id="lens-clip">
                  <rect x={(size * lens) / 100} y="0" width={size} height={size} />
                </clipPath>
                <radialGradient id="globe-shade" cx="40%" cy="35%">
                  <stop offset="0%" stopColor="#fff" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#000" stopOpacity="0.45" />
                </radialGradient>
              </defs>
              <circle cx={size / 2} cy={size / 2} r={300} fill="url(#atmo)" />
              <g>{globe('2026')}</g>
              <g clipPath="url(#lens-clip)">{globe('2046')}</g>
              <circle cx={size / 2} cy={size / 2} r={285} fill="url(#globe-shade)" pointerEvents="none" />
              <line x1={(size * lens) / 100} x2={(size * lens) / 100} y1="0" y2={size} stroke="#54E6E7" strokeWidth="1.5" strokeDasharray="4 4" />
              {filtered.map((a) => {
                if (geoDistance([a.lon, a.lat], center) > Math.PI / 2 - 0.05) return null
                const p = projection([a.lon, a.lat])
                if (!p) return null
                const room = getRoom(a.room)!
                const active = selected?.id === a.id
                return (
                  <g
                    key={a.id}
                    transform={`translate(${p[0]} ${p[1]})`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${a.title}, ${a.year}, ${a.status === 'historique' ? 'fait historique' : 'scénario fictif'}`}
                    onClick={() => setSelected(a)}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setSelected(a))}
                    className="cursor-pointer outline-none [&:focus-visible>circle:first-child]:stroke-ink"
                  >
                    <circle r={active ? 16 : 11} fill={room.accent} fillOpacity="0.15" stroke={room.accent} strokeOpacity="0.6" className="animate-pulse-soft" />
                    {a.status === 'historique' ? (
                      <rect x="-4" y="-4" width="8" height="8" transform="rotate(45)" fill={room.accent} />
                    ) : (
                      <rect x="-4" y="-4" width="8" height="8" transform="rotate(45)" fill="#080D16" stroke={room.accent} strokeWidth="1.5" />
                    )}
                  </g>
                )
              })}
            </svg>
            <span className="pointer-events-none absolute left-2 top-2 bg-void/80 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-mist">2026 · réel</span>
            <span className="pointer-events-none absolute right-2 top-2 bg-void/80 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-hope">2046 · imaginé</span>
          </div>

          <div className="mx-auto mt-4 max-w-[640px]">
            <label htmlFor="lens" className="flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-mist">
              <span>Lentille temporelle</span>
              <span className="text-cyan">{100 - lens}% en 2046</span>
            </label>
            <input id="lens" type="range" min={0} max={100} value={lens} onChange={(e) => setLens(Number(e.target.value))} className="mt-2 w-full accent-[#54E6E7]" />
          </div>
        </div>

        <aside className="space-y-6">
          <div className="border border-white/10 bg-void/80 p-5">
            <p className="font-mono text-[11px] uppercase tracking-widest text-mist">Filtres</p>
            <label className="mt-4 block text-sm">
              Thème
              <select value={theme} onChange={(e) => setTheme(e.target.value as RoomSlug | 'all')} className="mt-1 w-full border border-white/15 bg-deep px-3 py-2">
                <option value="all">Toutes les salles</option>
                {ROOMS.map((r) => (
                  <option key={r.slug} value={r.slug}>
                    {r.name} — {r.domain}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-4 block text-sm">
              Jusqu&apos;à l&apos;année <span className="font-mono text-cyan">{maxYear}</span>
              <input type="range" min={2006} max={2046} value={maxYear} onChange={(e) => setMaxYear(Number(e.target.value))} className="mt-2 w-full accent-[#E9C77B]" />
            </label>
            <p className="mt-3 font-mono text-[11px] text-mist">{filtered.length} archives · ◆ historique · ◇ fiction</p>
          </div>

          <div className="border-l-2 border-cyan pl-5">
            <p className="font-mono text-[11px] uppercase tracking-widest text-cyan">Lentille · {view}</p>
            <p className="mt-3 text-xs uppercase tracking-wider text-mist">2026 — constat</p>
            <p className="mt-1 text-sm leading-relaxed">{lensData.now}</p>
            <p className="mt-4 text-xs uppercase tracking-wider text-hope">2046 — futur imaginé</p>
            <p className="mt-1 text-sm leading-relaxed">{lensData.then}</p>
          </div>

          {selected && (
            <div className="border border-white/10 bg-deep p-5" aria-live="polite">
              <p className="font-mono text-[11px] tracking-widest" style={{ color: getRoom(selected.room)!.accent }}>
                {getRoom(selected.room)!.name} · {selected.place}, {selected.country}
              </p>
              <p className={cn('mt-3 font-display text-4xl font-bold', selected.status === 'fiction' ? 'text-hope' : 'text-gold')}>{selected.year}</p>
              <p className="mt-1 font-display text-xl font-bold">{selected.title}</p>
              <StatusBadge status={selected.status} className="mt-3" />
              <p className="mt-3 text-sm leading-relaxed text-mist">{selected.summary}</p>
              <Link href={`/exposition/${selected.id}`} className="mt-4 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-cyan hover:text-ink">
                Ouvrir l&apos;exposition <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}

          <details className="border border-white/10 p-5">
            <summary className="cursor-pointer font-mono text-[11px] uppercase tracking-widest text-mist">Liste des archives (accessible)</summary>
            <ul className="mt-4 space-y-2 text-sm">
              {filtered.map((a) => (
                <li key={a.id}>
                  <button type="button" onClick={() => setSelected(a)} className="text-left hover:text-cyan">
                    <span className="font-mono text-mist">{a.year}</span> {a.title} — {a.country}
                  </button>
                </li>
              ))}
            </ul>
          </details>
        </aside>
      </section>
    </div>
  )
}
