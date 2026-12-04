'use client'

import Link from 'next/link'
import { memo, useCallback, useEffect, useId, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { ARCHIVES, ROOMS, TOTAL_ARCHIVES, formatCoords, getRoom, getArchive, type Archive, type Continent, type RoomSlug } from '@/lib/museum-data'
import { Eyebrow, StatusBadge } from '@/components/chronos/primitives'
import { MissionTracker } from '@/components/chronos/trackers'
import { cn } from '@/lib/utils'
import {
  CONTINENT_ORDER,
  DEFAULT_REGION,
  REGION_NAV,
  filterArchives,
  getRegionNav,
  globeDescription,
  groupByContinent,
  ERA_LABEL,
  type Era,
  markersFor,
  type ArchiveGroup,
  type RegionId,
  type RegionNav,
} from './earth-logic'
import type { EarthGlobeProps, GlobeTarget } from './earth-globe'
import { GlobeStatic } from './globe-static'

/**
 * Terre 2046 : coque interactive. Le texte utile (introduction, constats de TOUTES les régions rendus côté serveur,
 * liste des archives par continent, filtres) est servi dans le HTML et fonctionne sans le globe. Le globe
 * (Terre 3D, Three.js) est un module séparé chargé par `import()` quand son emplacement approche de l'écran
 * ou dès que le visiteur touche une commande du globe. L'emplacement a une taille réservée (aucun décalage).
 */

const continentSlug = (c: Continent) => c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const defaultNav = getRegionNav(DEFAULT_REGION)

const ArchiveGroups = memo(function ArchiveGroups({
  groups,
  open,
  onToggle,
}: {
  groups: ArchiveGroup[]
  open: Continent | null
  onToggle: (c: Continent) => void
}) {
  return (
    <div className="mt-6 grid gap-4 md:grid-cols-2 md:gap-8 xl:grid-cols-3">
      {groups.map((g) => {
        const slug = continentSlug(g.continent)
        const isOpen = open === g.continent
        const panelId = `liste-${slug}`
        const title = `${g.continent} · ${g.archives.length}`
        return (
          <div key={g.continent}>
            {/* Mobile : un continent à la fois (bouton, aria-expanded). Bureau : tout est déplié, sans bouton. */}
            <h3 id={`continent-${slug}`} className="font-semibold scroll-mt-24 text-xs uppercase tracking-widest text-cyan">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => onToggle(g.continent)}
                className="flex min-h-11 w-full items-center justify-between gap-3 border border-white/15 px-3 text-left uppercase tracking-widest md:hidden"
              >
                <span>{title}</span>
                <ChevronDown className={cn('h-4 w-4 shrink-0 transition-transform', isOpen && 'rotate-180')} aria-hidden="true" />
              </button>
              <span className="hidden md:inline">{title}</span>
            </h3>
            <div id={panelId} className={cn(!isOpen && 'max-md:hidden')}>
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
                        <span className={cn('font-mono text-xs uppercase tracking-wider tabular-nums', a.status === 'historique' ? 'text-gold' : 'text-hope')}>
                          {a.year} · {a.status === 'historique' ? '◆ Fait historique' : '◇ Scénario fictif'}
                        </span>
                        <span className="font-display text-base font-bold leading-snug">{a.title}</span>
                        <span className="text-xs text-mist">
                          {getRoom(a.room)!.name} · {a.place}, {a.country}
                        </span>
                        <span className="font-mono text-xs tabular-nums text-mist">{formatCoords(a.lat, a.lon)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
})

const SelectedArchive = memo(function SelectedArchive({ archive }: { archive: Archive }) {
  const room = getRoom(archive.room)!
  return (
    <div className="border border-white/10 bg-deep p-5" aria-live="polite">
      <p className="font-mono text-xs tracking-widest" style={{ color: room.accent }}>
        {room.name} · {archive.place}, {archive.country}
      </p>
      <p className="mt-1 font-mono text-xs tabular-nums text-mist">{formatCoords(archive.lat, archive.lon)}</p>
      <p className={cn('mt-3 font-display text-4xl font-bold', archive.status === 'fiction' ? 'text-hope' : 'text-gold')}>{archive.year}</p>
      <p className="mt-1 font-display text-xl font-bold">{archive.title}</p>
      <StatusBadge status={archive.status} className="mt-3" />
      <p className="mt-3 text-sm leading-relaxed text-mist">{archive.summary}</p>
      <Link
        href={`/exposition/${archive.id}`}
        className="font-semibold mt-4 inline-flex min-h-11 items-center gap-2 text-xs uppercase tracking-widest text-cyan underline underline-offset-4 hover:text-ink"
      >
        Ouvrir l&apos;exposition
      </Link>
    </div>
  )
})

export function EarthExplorer({ regionPanels }: { regionPanels: Record<RegionId, ReactNode> }) {
  const uid = useId()
  const [regionId, setRegionId] = useState<RegionId>(DEFAULT_REGION)
  const [target, setTarget] = useState<GlobeTarget>({ rot: defaultNav.rot, n: 0 })
  const [theme, setTheme] = useState<RoomSlug | 'all'>('all')
  const [maxYear, setMaxYear] = useState(2046)
  const [era, setEra] = useState<Era>('2026')
  const [selectedId, setSelectedId] = useState<string | null>('hydrogene-nouakchott')
  const [openContinent, setOpenContinent] = useState<Continent | null>(defaultNav.continent)
  const [announce, setAnnounce] = useState('')
  const [Globe, setGlobe] = useState<ComponentType<EarthGlobeProps> | null>(null)
  const [globeFailed, setGlobeFailed] = useState(false)
  const slotRef = useRef<HTMLDivElement>(null)
  const armed = useRef(false)

  const region = getRegionNav(regionId)
  const selected = selectedId ? (getArchive(selectedId) ?? null) : null

  const filtered = useMemo(() => filterArchives(ARCHIVES, { room: theme, maxYear }), [theme, maxYear])
  const markers = useMemo(() => markersFor(filtered), [filtered])
  const groups = useMemo(() => groupByContinent(filtered), [filtered])
  const description = useMemo(() => globeDescription(filtered), [filtered])

  /** Charge le module du globe (une seule fois). */
  const loadGlobe = useCallback(() => {
    if (armed.current) return
    armed.current = true
    import('./earth-globe').then(
      (m) => setGlobe(() => m.default),
      () => setGlobeFailed(true),
    )
  }, [])

  // Chargement différé : quand l'emplacement approche de l'écran (marge 300 px), sinon à la première interaction.
  useEffect(() => {
    const el = slotRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      loadGlobe()
      return
    }
    let idle: number | undefined
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        // Après l'hydratation : le texte et les commandes passent avant le globe (inactivité, 1,5 s au plus).
        idle = window.requestIdleCallback ? window.requestIdleCallback(loadGlobe, { timeout: 1500 }) : window.setTimeout(loadGlobe, 300)
      },
      { rootMargin: '300px 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      if (idle !== undefined) (window.cancelIdleCallback ?? window.clearTimeout)(idle)
    }
  }, [loadGlobe])

  const selectRegion = useCallback((v: RegionNav, opts?: { hash?: boolean }) => {
    setRegionId(v.id)
    setTarget((t) => ({ rot: v.rot, n: t.n + 1 }))
    setOpenContinent(v.continent)
    if (opts?.hash !== false) history.replaceState(history.state, '', `#region-${v.id}`)
  }, [])

  const toggleContinent = useCallback(
    (c: Continent) => {
      const next = openContinent === c ? null : c
      setOpenContinent(next)
      setAnnounce(`${c} : liste ${next ? 'dépliée' : 'repliée'}`)
      history.replaceState(history.state, '', `#continent-${continentSlug(c)}`)
    },
    [openContinent],
  )

  const onSelect = useCallback((id: string) => setSelectedId(id), [])

  // Lien direct : #region-afrique (lentille) ou #continent-asie (liste). Lu au montage et à chaque hashchange.
  useEffect(() => {
    const apply = (initial: boolean) => {
      const h = decodeURIComponent(window.location.hash.slice(1))
      if (h.startsWith('region-')) {
        const v = REGION_NAV.find((r) => r.id === h.slice(7))
        if (v) {
          selectRegion(v, { hash: false })
          if (initial) document.getElementById('lentille')?.scrollIntoView({ block: 'start' })
        }
      } else if (h.startsWith('continent-')) {
        const c = CONTINENT_ORDER.find((x) => continentSlug(x) === h.slice(10))
        if (c) setOpenContinent(c)
      }
    }
    const t = window.setTimeout(() => apply(true), 0)
    const onHash = () => apply(false)
    window.addEventListener('hashchange', onHash)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('hashchange', onHash)
    }
  }, [selectRegion])

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      {/* Sans JavaScript : rien n'est caché (toutes les régions et tous les continents sont dépliés). */}
      <noscript>
        <style>{'[id^="panneau-"]{display:block!important}.max-md\\:hidden{display:block!important}.noscript-region{display:block!important}#liste-archives h3 button{display:none!important}#liste-archives h3 span.hidden{display:inline!important}'}</style>
      </noscript>
      <MissionTracker mission="earth" />
      <section className="pt-12 md:pt-16">
        <Eyebrow>Salle 07 · Cartographie temporelle</Eyebrow>
        <h1 className="mt-4 font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-8xl">
          Terre <span className="text-cyan">2046</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-mist">
          Faits sourcés d’aujourd’hui et futurs imaginés en 2046 (scénarios fictifs, jamais des prévisions) : faites tourner la Terre
          et basculez entre « 2026 — Monde réel » et « 2046 — Futur imaginé ».
        </p>
        <a
          href="#liste-archives"
          className="font-semibold mt-4 inline-flex min-h-11 items-center text-xs uppercase tracking-widest text-cyan underline underline-offset-4 hover:text-ink"
        >
          Aller à la liste des archives (sans carte)
        </a>
        <ul className="font-semibold mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs uppercase tracking-wider text-mist" aria-label="Légende">
          <li>
            <span className="text-gold" aria-hidden="true">◆ </span>Fait sourcé · losange plein
          </li>
          <li>
            <span className="text-hope" aria-hidden="true">◇ </span>Scénario fictif · losange creux
          </li>
        </ul>
      </section>

      <section className="mt-10 grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Centrer le globe sur une région">
            {REGION_NAV.map((v) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={regionId === v.id}
                onPointerEnter={loadGlobe}
                onFocus={loadGlobe}
                onClick={() => selectRegion(v)}
                className={cn(
                  'font-semibold min-h-11 border px-4 py-2 text-xs uppercase tracking-wider',
                  regionId === v.id ? 'border-cyan bg-cyan text-void' : 'border-white/15 text-mist hover:text-ink',
                )}
              >
                {v.label}
              </button>
            ))}
          </div>

          <div ref={slotRef}>
            {Globe ? (
              <Globe target={target} era={era} markers={markers} selectedId={selectedId} onSelect={onSelect} description={description} />
            ) : (
              <GlobeStatic description={description} state={globeFailed ? 'failed' : 'pending'} lon={-region.rot[0]} lat={-region.rot[1]} />
            )}
          </div>

          <div className="mx-auto mt-4 max-w-[640px]">
            <div role="group" aria-label="Époque du globe" className="grid grid-cols-2 gap-px border border-white/15 bg-white/15">
              {(['2026', '2046'] as const).map((e) => {
                const on = era === e
                return (
                  <button
                    key={e}
                    type="button"
                    aria-pressed={on}
                    onPointerEnter={loadGlobe}
                    onFocus={loadGlobe}
                    onClick={() => {
                      loadGlobe()
                      setEra(e)
                    }}
                    className={cn(
                      'min-h-14 px-3 py-2 text-left transition-colors',
                      on ? (e === '2026' ? 'bg-gold text-void' : 'bg-hope text-void') : 'bg-void text-mist hover:text-ink',
                    )}
                  >
                    <span className="font-semibold block text-xs uppercase tracking-widest sm:text-sm">
                      <span aria-hidden="true">{e === '2026' ? '◆ ' : '◇ '}</span>
                      {ERA_LABEL[e].title}
                    </span>
                    <span className={cn('block text-xs', on ? 'text-void/80' : 'text-mist')}>{ERA_LABEL[e].detail}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <section id="lentille" className="mt-10 scroll-mt-24" aria-labelledby={`${uid}-lens-title`}>
            <h2 id={`${uid}-lens-title`} className="font-semibold text-xs uppercase tracking-widest text-cyan">
              Lentille · {region.label}
            </h2>
            <p className="sr-only" role="status">
              Constats affichés pour : {region.label}
            </p>
            {/* Constats de toutes les régions : rendus côté serveur ; une seule région visible à la fois. */}
            {REGION_NAV.map((v) => (
              <div key={v.id} id={`panneau-${v.id}`} className={cn(v.id !== regionId && 'hidden')}>
                {regionPanels[v.id]}
              </div>
            ))}
          </section>
        </div>

        <aside className="min-w-0 space-y-6">
          <div className="border border-white/10 bg-void/80 p-5">
            <h2 className="font-semibold text-xs uppercase tracking-widest text-mist">Filtres</h2>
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
            <p className="mt-3 font-mono text-xs text-mist" role="status">
              {filtered.length} archives sur {TOTAL_ARCHIVES}
            </p>
          </div>

          {selected && <SelectedArchive archive={selected} />}
        </aside>
      </section>

      <section id="liste-archives" className="mt-16 scroll-mt-24" aria-labelledby={`${uid}-list-title`}>
        <h2 id={`${uid}-list-title`} className="font-display text-3xl font-bold md:text-4xl">
          Liste des archives
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-mist">
          Équivalent du globe, navigable au clavier : mêmes archives, mêmes filtres, classées par continent, avec un lien vers
          chaque exposition. ◆ fait historique · ◇ scénario fictif.<span className="md:hidden"> Un continent à la fois : touchez un continent pour déplier ou replier sa liste.</span>
        </p>
        <p className="sr-only" role="status">
          {announce}
        </p>
        <ArchiveGroups groups={groups} open={openContinent} onToggle={toggleContinent} />
      </section>
    </div>
  )
}
