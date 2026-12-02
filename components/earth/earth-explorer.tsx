'use client'

import Link from 'next/link'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { geoDistance, geoGraticule10, geoOrthographic, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { FeatureCollection, Geometry } from 'geojson'
import world from 'world-atlas/countries-110m.json'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react'
import { ARCHIVES, ROOMS, TOTAL_ARCHIVES, formatCoords, getArchive, getRoom, type Archive, type RoomSlug } from '@/lib/museum-data'
import { Eyebrow, StatusBadge } from '@/components/chronos/primitives'
import { MissionTracker } from '@/components/chronos/trackers'
import { useReducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'
import {
  DEFAULT_REGION,
  REGIONS,
  constatLabel,
  filterArchives,
  getRegion,
  globeDescription,
  groupByContinent,
  lensValueText,
  markersFor,
  type EarthSource,
  type RegionId,
} from './earth-data'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const topo = world as any
const countries = feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry, { name: string }>
const graticule = geoGraticule10()

const SIZE = 600
const RADIUS = 285
const clampLat = (y: number) => Math.max(-70, Math.min(70, y))

const dateFr = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

function SourceLink({ source }: { source: EarthSource }) {
  return (
    <li className="flex min-h-11 flex-col justify-center text-xs leading-snug">
      <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-cyan underline underline-offset-2 hover:text-ink">
        {source.label}
        <span className="sr-only"> (s’ouvre dans un nouvel onglet)</span>
      </a>
      <span className="font-mono text-[11px] text-mist">
        Consultée le {dateFr(source.consultedOn)}
        {source.verification === 'extrait' ? ' · vérifiée par extrait seulement' : ' · page lue'}
      </span>
    </li>
  )
}

function ArchiveLinks({ ids, fiction }: { ids?: string[]; fiction: boolean }) {
  const items = (ids ?? []).map((id) => getArchive(id)).filter((a): a is Archive => Boolean(a))
  if (items.length === 0) return null
  return (
    <ul className="mt-2 space-y-1">
      {items.map((a) => (
        <li key={a.id}>
          <Link
            href={`/exposition/${a.id}`}
            className="inline-flex min-h-11 items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-cyan underline underline-offset-2 hover:text-ink"
          >
            {fiction ? 'Exposition fictive' : 'Exposition'} : {a.title}
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function EarthExplorer() {
  const reduced = useReducedMotion()
  const uid = useId()
  const [rot, setRot] = useState<[number, number]>(getRegion(DEFAULT_REGION).rot)
  const [regionId, setRegionId] = useState<RegionId>(DEFAULT_REGION)
  const [theme, setTheme] = useState<RoomSlug | 'all'>('all')
  const [maxYear, setMaxYear] = useState(2046)
  const [lens, setLens] = useState(50)
  const [selectedId, setSelectedId] = useState<string | null>('hydrogene-nouakchott')
  const drag = useRef<{ x: number; y: number; r: [number, number]; moved: boolean } | null>(null)
  const justDragged = useRef(false)
  const raf = useRef<number | null>(null)

  const region = getRegion(regionId)
  const selected = selectedId ? (getArchive(selectedId) ?? null) : null

  const projection = useMemo(
    () => geoOrthographic().scale(RADIUS).translate([SIZE / 2, SIZE / 2]).rotate([rot[0], rot[1]]).clipAngle(90),
    [rot],
  )
  const path = geoPath(projection)

  const filtered = useMemo(() => filterArchives(ARCHIVES, { room: theme, maxYear }), [theme, maxYear])
  const markers = useMemo(() => markersFor(filtered), [filtered])
  const groups = useMemo(() => groupByContinent(filtered), [filtered])

  const stopTween = useCallback(() => {
    if (raf.current !== null) cancelAnimationFrame(raf.current)
    raf.current = null
  }, [])
  useEffect(() => stopTween, [stopTween])

  /** Pivote vers une rotation : instantané en mouvement réduit, interpolé sinon. Jamais de rotation automatique. */
  const rotateTo = useCallback(
    (target: [number, number]) => {
      stopTween()
      if (reduced) {
        setRot(target)
        return
      }
      const from = rot
      // plus court chemin en longitude
      const dLon = ((((target[0] - from[0]) % 360) + 540) % 360) - 180
      const start = performance.now()
      const duration = 600
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration)
        const e = 1 - Math.pow(1 - t, 3)
        setRot([from[0] + dLon * e, from[1] + (target[1] - from[1]) * e])
        raf.current = t < 1 ? requestAnimationFrame(step) : null
      }
      raf.current = requestAnimationFrame(step)
    },
    [reduced, rot, stopTween],
  )

  const nudge = (dx: number, dy: number) => {
    stopTween()
    setRot(([x, y]) => [x + dx, clampLat(y + dy)])
  }

  const onPointerDown = (e: React.PointerEvent) => {
    stopTween()
    drag.current = { x: e.clientX, y: e.clientY, r: rot, moved: false }
  }
  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (!d.moved && Math.hypot(dx, dy) < 5) return
    if (!d.moved) {
      d.moved = true
      e.currentTarget.setPointerCapture?.(e.pointerId)
    }
    setRot([d.r[0] + dx * 0.3, clampLat(d.r[1] - dy * 0.3)])
  }
  const endDrag = () => {
    justDragged.current = Boolean(drag.current?.moved)
    drag.current = null
    if (justDragged.current) setTimeout(() => (justDragged.current = false), 0)
  }

  const center: [number, number] = [-rot[0], -rot[1]]

  const globe = (era: '2026' | '2046') => (
    <>
      <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill={era === '2046' ? '#0E2A3A' : '#0D1622'} />
      <path d={path(graticule) ?? ''} fill="none" stroke={era === '2046' ? '#54E6E7' : '#94A3B8'} strokeOpacity={era === '2046' ? 0.18 : 0.08} />
      {countries.features.map((f, i) => {
        const isMr = f.properties?.name === 'Mauritania'
        return (
          <path
            key={i}
            d={path(f) ?? ''}
            fill={era === '2046' ? (isMr ? '#50C99A' : '#2E6B58') : isMr ? '#8A7350' : '#2A3444'}
            stroke={era === '2046' ? '#50C99A' : '#94A3B8'}
            strokeOpacity={era === '2046' ? 0.5 : 0.25}
            strokeWidth={0.5}
          />
        )
      })}
    </>
  )

  const lensX = (SIZE * lens) / 100
  const sliderId = `${uid}-lens`

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <MissionTracker mission="earth" />
      <section className="pt-12 md:pt-16">
        <Eyebrow>Salle 07 · Cartographie temporelle</Eyebrow>
        <h1 className="mt-4 font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-8xl">
          Terre <span className="text-cyan">2046</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-mist">
          Faites tourner le globe, filtrez les archives et faites glisser la Lentille temporelle pour comparer des faits
          datés d’aujourd’hui avec des futurs imaginés en 2046. Les premiers sont sourcés ; les seconds sont des scénarios
          fictifs, jamais des prévisions.
        </p>
        <a
          href="#liste-archives"
          className="mt-4 inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-widest text-cyan underline underline-offset-4 hover:text-ink"
        >
          Aller à la liste des archives (sans carte)
        </a>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-wider text-mist" aria-label="Légende">
          <li>
            <span className="text-gold" aria-hidden="true">◆ </span>Fait sourcé · trait plein
          </li>
          <li>
            <span className="text-hope" aria-hidden="true">◇ </span>Scénario fictif · trait pointillé
          </li>
        </ul>
      </section>

      <section className="mt-10 grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Centrer le globe sur une région">
            {REGIONS.map((v) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={regionId === v.id}
                onClick={() => {
                  setRegionId(v.id)
                  rotateTo(v.rot)
                }}
                className={cn(
                  'min-h-11 border px-4 py-2 font-mono text-[11px] uppercase tracking-wider',
                  regionId === v.id ? 'border-cyan bg-cyan text-void' : 'border-white/15 text-mist hover:text-ink',
                )}
              >
                {v.label}
              </button>
            ))}
          </div>

          <div className="relative mx-auto mt-6 aspect-square w-full max-w-[640px]">
            <svg
              viewBox={`0 0 ${SIZE} ${SIZE}`}
              className="h-full w-full cursor-grab select-none active:cursor-grabbing"
              style={{ touchAction: 'pan-y' }}
              role="img"
              aria-label={globeDescription(filtered)}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
            >
              <defs>
                <radialGradient id={`${uid}-atmo`}>
                  <stop offset="88%" stopColor="#54E6E7" stopOpacity="0" />
                  <stop offset="94%" stopColor="#54E6E7" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#54E6E7" stopOpacity="0" />
                </radialGradient>
                <clipPath id={`${uid}-clip`}>
                  <rect x="0" y="0" width={lensX} height={SIZE} />
                </clipPath>
                <radialGradient id={`${uid}-shade`} cx="40%" cy="35%">
                  <stop offset="0%" stopColor="#fff" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#000" stopOpacity="0.45" />
                </radialGradient>
              </defs>
              <circle cx={SIZE / 2} cy={SIZE / 2} r={300} fill={`url(#${uid}-atmo)`} />
              <g>{globe('2026')}</g>
              <g clipPath={`url(#${uid}-clip)`}>{globe('2046')}</g>
              <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill={`url(#${uid}-shade)`} pointerEvents="none" />
              {lens > 0 && lens < 100 && (
                <line x1={lensX} x2={lensX} y1="0" y2={SIZE} stroke="#54E6E7" strokeWidth="1.5" strokeDasharray="4 4" />
              )}
              {markers.map((m) => {
                if (geoDistance([m.lon, m.lat], center) > Math.PI / 2 - 0.05) return null
                const p = projection([m.lon, m.lat])
                if (!p) return null
                const archive = getArchive(m.id)
                if (!archive) return null
                const room = getRoom(archive.room)!
                const active = selectedId === m.id
                return (
                  // Décoratif : la liste des archives est l'équivalent clavier/lecteur d'écran (aria-hidden, hors tabulation).
                  <g
                    key={m.id}
                    aria-hidden="true"
                    transform={`translate(${p[0]} ${p[1]})`}
                    onClick={() => !justDragged.current && setSelectedId(m.id)}
                    className="cursor-pointer"
                  >
                    <circle
                      r={active ? 16 : 11}
                      fill={room.accent}
                      fillOpacity="0.15"
                      stroke={room.accent}
                      strokeOpacity="0.6"
                      className={reduced ? undefined : 'animate-pulse-soft'}
                    />
                    {m.status === 'historique' ? (
                      <rect x="-4" y="-4" width="8" height="8" transform="rotate(45)" fill={room.accent} />
                    ) : (
                      <rect x="-4" y="-4" width="8" height="8" transform="rotate(45)" fill="#080D16" stroke={room.accent} strokeWidth="1.5" strokeDasharray="2 1.5" />
                    )}
                  </g>
                )
              })}
            </svg>
            <span className="pointer-events-none absolute left-2 top-2 bg-void/90 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-hope">
              ◇ 2046 · imaginé
            </span>
            <span className="pointer-events-none absolute right-2 top-2 bg-void/90 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-gold">
              ◆ 2026 · réel
            </span>
          </div>

          <div className="mx-auto mt-3 flex max-w-[640px] flex-wrap items-center justify-center gap-1.5" role="group" aria-label="Pivoter le globe">
            {[
              { label: 'vers la gauche', dx: 10, dy: 0, Icon: ArrowLeft },
              { label: 'vers la droite', dx: -10, dy: 0, Icon: ArrowRight },
              { label: 'vers le haut', dx: 0, dy: -10, Icon: ArrowUp },
              { label: 'vers le bas', dx: 0, dy: 10, Icon: ArrowDown },
            ].map(({ label, dx, dy, Icon }) => (
              <button
                key={label}
                type="button"
                aria-label={`Pivoter le globe ${label}`}
                onClick={() => nudge(dx, dy)}
                className="flex h-11 w-11 items-center justify-center border border-white/15 text-mist hover:text-ink"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </button>
            ))}
          </div>

          <div className="mx-auto mt-4 max-w-[640px]">
            <div className="flex flex-wrap items-center justify-between gap-x-4 font-mono text-[11px] uppercase tracking-widest text-mist">
              <label htmlFor={sliderId}>Lentille temporelle : 2026 vers 2046</label>
              <span className="text-cyan" aria-hidden="true">
                {lens} % en 2046 · {100 - lens} % en 2026
              </span>
            </div>
            <input
              id={sliderId}
              type="range"
              min={0}
              max={100}
              step={5}
              value={lens}
              aria-valuetext={lensValueText(lens)}
              onChange={(e) => setLens(Number(e.target.value))}
              className="mt-1 block h-11 w-full accent-[#54E6E7]"
            />
            <div className="flex justify-between font-mono text-[11px] uppercase tracking-widest text-mist" aria-hidden="true">
              <span>2026 · réel</span>
              <span>2046 · imaginé</span>
            </div>
          </div>

          <section className="mt-10" aria-labelledby={`${uid}-lens-title`}>
            <h2 id={`${uid}-lens-title`} className="font-mono text-[11px] uppercase tracking-widest text-cyan">
              Lentille · {region.label}
            </h2>
            <p className="sr-only" role="status">
              Constats affichés pour : {region.label}
            </p>
            <div className="mt-4 grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="font-mono text-xs uppercase tracking-wider text-gold">◆ Aujourd’hui · faits sourcés</h3>
                <ul className="mt-3 space-y-3">
                  {region.now.map((c) => (
                    <li key={c.id} data-constat="fait" className="border border-gold/40 bg-deep p-4">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-gold">◆ {constatLabel(c)}</p>
                      <p className="mt-2 text-sm leading-relaxed">{c.text}</p>
                      <p className="mt-3 font-mono text-[11px] uppercase tracking-wider text-mist">
                        {c.sources.length > 1 ? 'Sources' : 'Source'}
                      </p>
                      <ul>
                        {c.sources.map((s) => (
                          <SourceLink key={s.url} source={s} />
                        ))}
                      </ul>
                      <ArchiveLinks ids={c.archiveIds} fiction={false} />
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-mono text-xs uppercase tracking-wider text-hope">◇ 2046 · scénarios fictifs</h3>
                <ul className="mt-3 space-y-3">
                  {region.future.map((c) => (
                    <li key={c.id} data-constat="scenario" className="border border-dashed border-hope/70 p-4">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-hope">◇ {constatLabel(c)} · 2046</p>
                      <p className="mt-2 text-sm leading-relaxed">{c.text}</p>
                      <p className="mt-2 text-xs text-mist">Imaginé : ni prévision ni source factuelle.</p>
                      <ArchiveLinks ids={c.archiveIds} fiction />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>

        <aside className="min-w-0 space-y-6">
          <div className="border border-white/10 bg-void/80 p-5">
            <h2 className="font-mono text-[11px] uppercase tracking-widest text-mist">Filtres</h2>
            <label className="mt-4 block text-sm">
              Thème
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as RoomSlug | 'all')}
                className="mt-1 block h-11 w-full border border-white/15 bg-deep px-3"
              >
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
              <input
                type="range"
                min={2006}
                max={2046}
                value={maxYear}
                onChange={(e) => setMaxYear(Number(e.target.value))}
                className="mt-1 block h-11 w-full accent-[#E9C77B]"
              />
            </label>
            <p className="mt-3 font-mono text-[11px] text-mist" role="status">
              {filtered.length} archives sur {TOTAL_ARCHIVES}
            </p>
          </div>

          {selected && (
            <div className="border border-white/10 bg-deep p-5" aria-live="polite">
              <p className="font-mono text-[11px] tracking-widest" style={{ color: getRoom(selected.room)!.accent }}>
                {getRoom(selected.room)!.name} · {selected.place}, {selected.country}
              </p>
              <p className="mt-1 font-mono text-[11px] tabular-nums text-mist">{formatCoords(selected.lat, selected.lon)}</p>
              <p className={cn('mt-3 font-display text-4xl font-bold', selected.status === 'fiction' ? 'text-hope' : 'text-gold')}>{selected.year}</p>
              <p className="mt-1 font-display text-xl font-bold">{selected.title}</p>
              <StatusBadge status={selected.status} className="mt-3" />
              <p className="mt-3 text-sm leading-relaxed text-mist">{selected.summary}</p>
              <Link
                href={`/exposition/${selected.id}`}
                className="mt-4 inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-widest text-cyan underline underline-offset-4 hover:text-ink"
              >
                Ouvrir l&apos;exposition <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </aside>
      </section>

      <section id="liste-archives" className="mt-16 scroll-mt-24" aria-labelledby={`${uid}-list-title`}>
        <h2 id={`${uid}-list-title`} className="font-display text-3xl font-bold md:text-4xl">
          Liste des archives
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-mist">
          Équivalent du globe, navigable au clavier : mêmes archives, mêmes filtres, classées par continent, avec un lien vers
          chaque exposition. ◆ fait historique · ◇ scénario fictif.
        </p>
        <div className="mt-6 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {groups.map((g) => (
            <div key={g.continent}>
              <h3 className="font-mono text-xs uppercase tracking-widest text-cyan">
                {g.continent} · {g.archives.length}
              </h3>
              {g.archives.length === 0 ? (
                <p className="mt-3 text-sm text-mist">Aucune archive dans cette région avec ces filtres.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {g.archives.map((a) => (
                    <li key={a.id}>
                      <Link
                        href={`/exposition/${a.id}`}
                        className={cn(
                          'flex min-h-11 flex-col gap-1 border p-3 hover:bg-deep',
                          a.status === 'historique' ? 'border-gold/40' : 'border-dashed border-hope/70',
                        )}
                      >
                        <span className={cn('font-mono text-[11px] uppercase tracking-wider tabular-nums', a.status === 'historique' ? 'text-gold' : 'text-hope')}>
                          {a.year} · {a.status === 'historique' ? '◆ Fait historique' : '◇ Scénario fictif'}
                        </span>
                        <span className="font-display text-base font-bold leading-snug">{a.title}</span>
                        <span className="text-xs text-mist">
                          {getRoom(a.room)!.name} · {a.place}, {a.country}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-mist">{formatCoords(a.lat, a.lon)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
