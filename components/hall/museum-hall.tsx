'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowUpRight, Compass, X } from 'lucide-react'
import { ARCHIVES, ROOMS, archivesByRoom } from '@/lib/museum-data'
import { useProgress } from '@/lib/progress'
import { Eyebrow, Portal, StatusBadge } from '@/components/chronos/primitives'
import { cn } from '@/lib/utils'

const TOUR = [
  { title: 'Le portail central', text: "Il est presque éteint. Chaque archive restaurée lui rend un peu de lumière. Quand il sera complet, l'épilogue s'ouvrira." },
  { title: 'Les six salles', text: 'GAÏA, ENERGIA, VITA, NEXUS, HUMANIA et AQUA. Chaque salle conserve trois archives : deux réalités, un futur possible — ou l’inverse.' },
  { title: 'Fait ou fiction ?', text: 'Le losange plein ◆ doré signale un fait historique sourcé. Le losange vide ◇ vert signale un scénario fictif imaginé pour 2046.' },
  { title: 'Le Flux temporel et la Terre', text: 'Parcourez 40 ans d’archives sur la rivière du temps, puis explorez leur géographie sur le globe de 2046.' },
  { title: 'À vous de construire', text: 'Au Future Lab, vous répartissez des ressources pour imaginer votre 2046. Puis vous laissez un message dans la Capsule temporelle.' },
]

export function MuseumHall() {
  const { restored, isRestored, ratio, percent, visitedRooms } = useProgress()
  const [tour, setTour] = useState<number | null>(null)
  const nextArchive = ARCHIVES.find((a) => !isRestored(a.id))

  useEffect(() => {
    if (tour === null) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setTour(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [tour])

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <section className="grid gap-6 pt-10 md:grid-cols-[1fr_auto] md:items-end md:pt-16">
        <div>
          <Eyebrow>Hall central · Niveau 0 · 2026</Eyebrow>
          <h1 className="mt-4 font-display text-5xl font-bold leading-[0.95] tracking-tight text-balance md:text-8xl">
            Le Hall des <span className="text-gold">mémoires</span>
          </h1>
        </div>
        <div className="flex flex-col gap-1 font-mono text-xs text-mist md:items-end">
          <span>LAT 18.0735°N · LON 15.9582°O</span>
          <span>T-ACTUEL 02.12.2026 · CIBLE 2046</span>
          <span className={cn(ratio === 1 ? 'text-hope' : 'text-anomaly')}>
            {ratio === 1 ? 'FLUX STABILISÉ' : `FLUX INSTABLE · ${18 - restored.length} FRAGMENTS PERDUS`}
          </span>
        </div>
      </section>

      <section aria-labelledby="salles-titre" className="relative mt-10">
        <h2 id="salles-titre" className="sr-only">
          Entrées des six salles thématiques
        </h2>

        {/* Desktop orbital layout */}
        <div className="relative mx-auto hidden aspect-[16/10] max-w-6xl lg:block">
          <div className="absolute left-1/2 top-1/2 w-[44%] -translate-x-1/2 -translate-y-1/2">
            <Portal intensity={ratio}>
              <div className="text-center">
                <p className="font-display text-5xl font-bold tabular-nums">{percent}%</p>
                <p className="font-mono text-[10px] uppercase tracking-widest text-mist">portail restauré</p>
              </div>
            </Portal>
          </div>
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1600 1000" aria-hidden="true">
            {ROOMS.map((r, i) => {
              const a = (i / 6) * Math.PI * 2 - Math.PI / 2 + Math.PI / 6
              const lit = archivesByRoom(r.slug).filter((x) => isRestored(x.id)).length
              return (
                <line
                  key={r.slug}
x1={(800 + Math.cos(a) * 230).toFixed(2)}
                y1={(500 + Math.sin(a) * 230).toFixed(2)}
                x2={(800 + Math.cos(a) * 560).toFixed(2)}
                y2={(500 + Math.sin(a) * 400).toFixed(2)}
                  stroke={r.accent}
                  strokeOpacity={0.1 + lit * 0.25}
                  strokeDasharray={lit === 3 ? undefined : '3 9'}
                  className="animate-flow"
                />
              )
            })}
          </svg>
          {ROOMS.map((r, i) => {
            const a = (i / 6) * Math.PI * 2 - Math.PI / 2 + Math.PI / 6
            const x = 50 + Math.cos(a) * 37
            const y = 50 + Math.sin(a) * 42
            return (
              <div
                key={r.slug}
                className="absolute w-56 -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                <RoomEntrance slug={r.slug} visited={visitedRooms.includes(r.slug)} />
              </div>
            )
          })}
        </div>

        {/* Mobile / tablet layout */}
        <div className="lg:hidden">
          <div className="mx-auto w-64 max-w-full sm:w-80">
            <Portal intensity={ratio}>
              <div className="text-center">
                <p className="font-display text-4xl font-bold tabular-nums">{percent}%</p>
                <p className="font-mono text-[10px] uppercase tracking-widest text-mist">portail restauré</p>
              </div>
            </Portal>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {ROOMS.map((r) => (
              <RoomEntrance key={r.slug} slug={r.slug} visited={visitedRooms.includes(r.slug)} />
            ))}
          </div>
        </div>
      </section>

      <section className="mt-16 grid gap-px border border-white/10 bg-white/10 md:grid-cols-3">
        <div className="bg-void p-6 md:p-8">
          <p className="font-mono text-[11px] uppercase tracking-widest text-mist">Restauration des archives</p>
          <p className="mt-3 font-display text-5xl font-bold">
            {restored.length}
            <span className="text-mist">/{ARCHIVES.length}</span>
          </p>
          <div
            className="mt-4 h-1.5 w-full bg-white/10"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progression de la restauration"
          >
            <div className="h-full bg-gradient-to-r from-gold via-cyan to-hope transition-all duration-1000" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-4 text-sm text-mist">
            {ratio === 0
              ? 'Le musée est plongé dans la pénombre. Restaurez une première archive pour rallumer les salles.'
              : ratio < 1
                ? 'La lumière revient. Chaque fragment restauré réveille une partie du musée.'
                : "Toutes les mémoires sont restaurées. L'épilogue vous attend."}
          </p>
        </div>

        <div className="bg-void p-6 md:p-8">
          <p className="font-mono text-[11px] uppercase tracking-widest text-mist">Prochaine découverte recommandée</p>
          {nextArchive ? (
            <Link href={`/exposition/${nextArchive.id}`} className="group mt-3 block">
              <p className="font-mono text-sm text-gold">{nextArchive.year}</p>
              <p className="mt-1 font-display text-2xl font-bold leading-tight group-hover:text-cyan">
                {nextArchive.title}
                <ArrowUpRight className="ml-1 inline h-5 w-5" aria-hidden="true" />
              </p>
              <StatusBadge status={nextArchive.status} className="mt-3" />
            </Link>
          ) : (
            <Link href="/final" className="mt-3 block font-display text-2xl font-bold text-hope hover:text-ink">
              Ouvrir l&apos;épilogue →
            </Link>
          )}
        </div>

        <div className="flex flex-col justify-between gap-6 bg-void p-6 md:p-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-mist">Visite guidée</p>
            <p className="mt-3 text-sm leading-relaxed text-mist">
              Cinq étapes pour comprendre le musée, ses symboles et votre mission.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTour(0)}
            className="flex items-center justify-center gap-2 border border-cyan px-5 py-3 font-mono text-xs uppercase tracking-widest text-cyan hover:bg-cyan hover:text-void"
          >
            <Compass className="h-4 w-4" aria-hidden="true" /> Lancer la visite guidée
          </button>
        </div>
      </section>

      <nav aria-label="Parcours d'exploration" className="mt-16">
        <p className="mb-4 font-mono text-[11px] uppercase tracking-widest text-mist">Autres espaces du musée</p>
        <ul className="grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: '/flux', t: 'Flux temporel', d: '2006 → 2046, la rivière des archives', c: 'text-cyan' },
            { href: '/labo', t: 'Future Lab', d: 'Simulez votre 2046', c: 'text-hope' },
            { href: '/terre', t: 'Terre 2046', d: 'Globe et lentille temporelle', c: 'text-cyan' },
            { href: '/archives-humaines', t: 'Archives humaines', d: 'Les visages du progrès', c: 'text-gold' },
          ].map((l) => (
            <li key={l.href} className="bg-void">
              <Link href={l.href} className="group flex h-full flex-col gap-2 p-6 hover:bg-deep">
                <span className={cn('font-display text-xl font-bold', l.c)}>{l.t}</span>
                <span className="text-sm text-mist">{l.d}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {tour !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tour-title"
          className="fixed inset-0 z-[60] flex items-end justify-center bg-void/80 p-4 backdrop-blur-sm md:items-center"
        >
          <div className="w-full max-w-lg border border-cyan/30 bg-deep p-6 animate-enter md:p-8">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[11px] uppercase tracking-widest text-cyan">
                Étape {tour + 1}/{TOUR.length}
              </p>
              <button type="button" onClick={() => setTour(null)} aria-label="Fermer la visite guidée" className="text-mist hover:text-ink">
                <X className="h-5 w-5" />
              </button>
            </div>
            <h2 id="tour-title" className="mt-4 font-display text-3xl font-bold">
              {TOUR[tour].title}
            </h2>
            <p className="mt-3 leading-relaxed text-mist">{TOUR[tour].text}</p>
            <div className="mt-8 flex items-center justify-between">
              <button
                type="button"
                disabled={tour === 0}
                onClick={() => setTour(tour - 1)}
                className="font-mono text-xs uppercase tracking-widest text-mist hover:text-ink disabled:opacity-30"
              >
                ← Précédent
              </button>
              {tour < TOUR.length - 1 ? (
                <button
                  type="button"
                  autoFocus
                  onClick={() => setTour(tour + 1)}
                  className="bg-cyan px-5 py-2.5 font-mono text-xs uppercase tracking-widest text-void"
                >
                  Suivant →
                </button>
              ) : (
                <Link href="/salles/gaia" className="bg-gold px-5 py-2.5 font-mono text-xs uppercase tracking-widest text-void">
                  Commencer par GAÏA
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function RoomEntrance({ slug, visited }: { slug: string; visited: boolean }) {
  const { isRestored } = useProgress()
  const room = ROOMS.find((r) => r.slug === slug)!
  const items = archivesByRoom(room.slug)
  const lit = items.filter((a) => isRestored(a.id)).length
  return (
    <Link
      href={`/salles/${room.slug}`}
      className="group relative block overflow-hidden border bg-void/80 p-4 backdrop-blur-sm transition-all duration-500 hover:-translate-y-1"
      style={{ borderColor: `${room.accent}${lit ? '80' : '30'}`, boxShadow: lit ? `0 0 ${lit * 14}px -6px ${room.accent}` : undefined }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-2xl font-bold tracking-wider" style={{ color: lit ? room.accent : '#F4F5F7' }}>
            {room.name}
          </p>
          <p className="text-xs text-mist">{room.domain}</p>
        </div>
        <ArrowUpRight className="h-4 w-4 text-mist transition group-hover:text-ink" aria-hidden="true" />
      </div>
      <div className="mt-4 flex items-center justify-between">
        <span className="flex gap-1" aria-hidden="true">
          {items.map((a) => (
            <span
              key={a.id}
              className="h-1.5 w-6 transition-colors duration-700"
              style={{ background: isRestored(a.id) ? room.accent : 'rgba(255,255,255,0.12)' }}
            />
          ))}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-mist">
          {lit}/3 · {visited ? 'visitée' : 'inexplorée'}
        </span>
      </div>
    </Link>
  )
}
