'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, X } from 'lucide-react'
import { ARCHIVES, ROOMS, getArchive, getRoom, type Archive, type ArchiveStatus, type RoomSlug } from '@/lib/museum-data'
import { useProgress } from '@/lib/progress'
import { Eyebrow, StatusBadge } from '@/components/chronos/primitives'
import { MissionTracker } from '@/components/chronos/trackers'
import { cn } from '@/lib/utils'

const YEARS = Array.from({ length: 41 }, (_, i) => 2006 + i)

const waveTile = (color: string, dashed: boolean) =>
  `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='240'><path d='M60 0 C 100 60, 100 60, 60 120 S 20 180, 60 240' fill='none' stroke='${color}' stroke-width='2' ${dashed ? "stroke-dasharray='6 8'" : ''}/><path d='M60 0 C 90 60, 90 60, 60 120 S 30 180, 60 240' fill='none' stroke='${color}' stroke-opacity='0.35' stroke-width='8'/></svg>`,
  )}")`

export function TimeStream() {
  const { isRestored } = useProgress()
  const [themes, setThemes] = useState<RoomSlug[]>([])
  const [status, setStatus] = useState<'tous' | ArchiveStatus>('tous')
  const [current, setCurrent] = useState(2006)
  const [selected, setSelected] = useState<Archive | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const visible = useMemo(
    () =>
      ARCHIVES.filter(
        (a) => (themes.length === 0 || themes.includes(a.room)) && (status === 'tous' || a.status === status),
      ),
    [themes, status],
  )

  useEffect(() => {
    const root = listRef.current
    if (!root) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setCurrent(Number((e.target as HTMLElement).dataset.year))
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    root.querySelectorAll('[data-year]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [visible])

  useEffect(() => {
    if (!selected) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSelected(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selected])

  const jump = (y: number) => {
    document.getElementById(`annee-${y}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const isFuture = current > 2026
  const related = new Set(selected?.related ?? [])

  return (
    <div className="relative">
      <MissionTracker mission="timeline" />

      <section className="mx-auto max-w-[1440px] px-4 pt-12 md:px-8 md:pt-16">
        <Eyebrow>Salle 04 · Flux temporel</Eyebrow>
        <h1 className="mt-4 max-w-4xl font-display text-5xl font-bold leading-[0.95] tracking-tight text-balance md:text-8xl">
          La rivière du <span className="text-cyan">temps</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-mist">
          Quarante années, de 2006 à 2046. En amont, la rivière est dorée : ce sont les faits vérifiés. Après 2026, elle
          devient verte et pointillée : ce sont des futurs imaginés, pas des prédictions.
        </p>
      </section>

      <div className="sticky top-16 z-30 mt-10 border-y border-white/10 bg-void/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-3 px-4 py-3 md:px-8">
          <fieldset className="flex flex-wrap gap-1.5">
            <legend className="sr-only">Filtrer par thème</legend>
            {ROOMS.map((r) => {
              const on = themes.includes(r.slug)
              return (
                <button
                  key={r.slug}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setThemes((t) => (on ? t.filter((x) => x !== r.slug) : [...t, r.slug]))}
                  className={cn('border px-2.5 py-1 font-mono text-[11px] tracking-wider transition', on ? 'text-void' : 'border-white/15 text-mist hover:text-ink')}
                  style={on ? { background: r.accent, borderColor: r.accent } : undefined}
                >
                  {r.name}
                </button>
              )
            })}
          </fieldset>
          <span className="hidden h-5 w-px bg-white/15 md:block" aria-hidden="true" />
          <fieldset className="flex gap-1.5">
            <legend className="sr-only">Filtrer par statut</legend>
            {(['tous', 'historique', 'fiction'] as const).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={status === s}
                onClick={() => setStatus(s)}
                className={cn(
                  'border px-2.5 py-1 font-mono text-[11px] tracking-wider',
                  status === s ? 'border-cyan bg-cyan/10 text-cyan' : 'border-white/15 text-mist hover:text-ink',
                )}
              >
                {s === 'tous' ? 'Tout' : s === 'historique' ? '◆ Historique' : '◇ Fiction'}
              </button>
            ))}
          </fieldset>
          <label className="ml-auto flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-mist">
            Aller à
            <select
              value={current}
              onChange={(e) => jump(Number(e.target.value))}
              className="border border-white/15 bg-deep px-2 py-1 text-ink"
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1440px] gap-8 px-4 md:px-8 lg:grid-cols-[280px_1fr]">
        <aside className="pointer-events-none sticky top-36 z-20 hidden h-[calc(100dvh-10rem)] flex-col justify-center lg:flex" aria-hidden="true">
          <p className={cn('font-mono text-xs uppercase tracking-[0.3em]', isFuture ? 'text-hope' : 'text-gold')}>
            {isFuture ? '◇ Futur possible' : current === 2026 ? '● Présent' : '◆ Passé vérifié'}
          </p>
          <p className={cn('font-display text-[7.5rem] font-bold leading-none tabular-nums transition-colors duration-500', isFuture ? 'text-hope' : 'text-gold')}>
            {current}
          </p>
          <div className="mt-4 h-1 w-full bg-white/10">
            <div className="h-full bg-cyan transition-all duration-500" style={{ width: `${((current - 2006) / 40) * 100}%` }} />
          </div>
          <p className="mt-2 flex justify-between font-mono text-[10px] text-mist">
            <span>2006</span>
            <span>2026</span>
            <span>2046</span>
          </p>
        </aside>

        <div className="sticky top-[7.5rem] z-20 -mx-4 bg-void/80 px-4 py-2 backdrop-blur lg:hidden" aria-live="polite">
          <p className={cn('font-display text-3xl font-bold tabular-nums', isFuture ? 'text-hope' : 'text-gold')}>
            {current} <span className="font-mono text-[11px] uppercase tracking-wider text-mist">{isFuture ? 'futur possible' : 'passé vérifié'}</span>
          </p>
        </div>

        <div ref={listRef} className="relative py-16">
          <div
            className="absolute inset-y-0 left-0 w-[60px] md:left-1/2 md:w-[120px] md:-translate-x-1/2"
            style={{
              backgroundImage: `${waveTile('#E9C77B', false)}`,
              backgroundRepeat: 'repeat-y',
              backgroundSize: '100% 240px',
              maskImage: 'linear-gradient(to bottom, transparent, black 4%, black 96%, transparent)',
            }}
            aria-hidden="true"
          />
          <ol className="relative">
            {YEARS.map((y) => {
              const events = visible.filter((a) => a.year === y)
              const future = y > 2026
              return (
                <li key={y} id={`annee-${y}`} data-year={y} className={cn('relative', events.length ? 'py-10' : 'py-3')}>
                  {y === 2027 && (
                    <div className="absolute inset-x-0 -top-4 flex items-center gap-3 pl-16 md:justify-center md:pl-0">
                      <span className="bg-void px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-hope">
                        Frontière du présent — au-delà : scénarios fictifs
                      </span>
                    </div>
                  )}
                  <div className="absolute left-[30px] top-1/2 -translate-x-1/2 -translate-y-1/2 md:left-1/2" aria-hidden="true">
                    <span
                      className={cn(
                        'block rounded-full',
                        events.length ? 'h-3 w-3' : 'h-1 w-1',
                        future ? 'bg-hope' : 'bg-gold',
                        y === 2026 && 'h-4 w-4 bg-cyan ring-4 ring-cyan/20',
                      )}
                    />
                  </div>
                  {(events.length > 0 || y % 5 === 1 || y === 2026) && (
                    <p
                      className={cn(
                        'pl-16 font-mono text-xs md:absolute md:left-1/2 md:top-1/2 md:-translate-y-1/2 md:pl-10',
                        y === 2026 ? 'text-cyan' : 'text-mist',
                      )}
                    >
                      {y}
                      {y === 2026 && ' · Vous êtes ici'}
                    </p>
                  )}
                  <div className="mt-3 space-y-4 pl-16 md:mt-0 md:pl-0">
                    {events.map((a, i) => {
                      const room = getRoom(a.room)!
                      const left = (ARCHIVES.indexOf(a) + i) % 2 === 0
                      const isRel = related.has(a.id)
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => setSelected(a)}
                          className={cn(
                            'group block w-full border bg-void/90 p-5 text-left transition hover:-translate-y-0.5 md:w-[calc(50%-5rem)]',
                            left ? 'md:mr-auto' : 'md:ml-auto',
                            selected?.id === a.id ? 'border-cyan' : isRel ? 'border-gold' : 'border-white/10 hover:border-white/30',
                            a.status === 'fiction' && 'border-dashed',
                          )}
                        >
                          <span className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-[11px] tracking-widest" style={{ color: room.accent }}>
                              {room.name} · {a.year}
                            </span>
                            <StatusBadge status={a.status} />
                          </span>
                          <span className="mt-3 block font-display text-xl font-bold leading-tight md:text-2xl">{a.title}</span>
                          <span className="mt-2 line-clamp-2 block text-sm text-mist">{a.summary}</span>
                          <span className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-mist">
                            <span>{isRestored(a.id) ? '✓ Restaurée' : 'Fragment non restauré'}</span>
                            {isRel && <span className="text-gold">Connexion temporelle</span>}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </li>
              )
            })}
          </ol>
          {visible.length === 0 && (
            <p className="py-20 text-center text-mist">Aucune archive ne correspond à ces filtres.</p>
          )}
        </div>
      </div>

      {selected && <EventPreview archive={selected} onClose={() => setSelected(null)} onSelect={setSelected} />}
    </div>
  )
}

function EventPreview({ archive, onClose, onSelect }: { archive: Archive; onClose: () => void; onSelect: (a: Archive) => void }) {
  const room = getRoom(archive.room)!
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => ref.current?.focus(), [archive.id])
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-label={`Aperçu : ${archive.title}`}
      className="fixed inset-x-0 bottom-0 z-[60] max-h-[75dvh] overflow-y-auto border-t border-cyan/40 bg-deep p-6 outline-none animate-enter md:inset-x-auto md:bottom-6 md:right-6 md:top-24 md:max-h-none md:w-[420px] md:border"
    >
      <div className="flex items-start justify-between gap-4">
        <p className="font-mono text-[11px] tracking-widest" style={{ color: room.accent }}>
          {room.name} · {archive.place}
        </p>
        <button type="button" onClick={onClose} aria-label="Fermer l'aperçu" className="text-mist hover:text-ink">
          <X className="h-5 w-5" />
        </button>
      </div>
      <p className={cn('mt-4 font-display text-6xl font-bold', archive.status === 'fiction' ? 'text-hope' : 'text-gold')}>{archive.year}</p>
      <h2 className="mt-2 font-display text-2xl font-bold">{archive.title}</h2>
      <StatusBadge status={archive.status} className="mt-3" />
      <p className="mt-4 leading-relaxed text-mist">{archive.summary}</p>

      <div className="mt-6">
        <p className="font-mono text-[11px] uppercase tracking-widest text-gold">Connexions temporelles</p>
        <ul className="mt-3 space-y-2">
          {archive.related.map((id) => {
            const r = getArchive(id)
            if (!r) return null
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => onSelect(r)}
                  className="flex w-full items-center gap-3 border border-white/10 px-3 py-2 text-left text-sm hover:border-gold"
                >
                  <span className={cn('font-mono text-xs', r.status === 'fiction' ? 'text-hope' : 'text-gold')}>{r.year}</span>
                  <span className="flex-1">{r.title}</span>
                  <span aria-hidden="true">{r.year > archive.year ? '→' : '←'}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <Link
        href={`/exposition/${archive.id}`}
        className="mt-6 flex items-center justify-center gap-2 bg-cyan px-5 py-3 font-mono text-xs uppercase tracking-widest text-void hover:bg-ink"
      >
        Ouvrir l&apos;exposition <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  )
}
