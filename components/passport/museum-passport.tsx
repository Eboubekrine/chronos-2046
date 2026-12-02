'use client'

import Link from 'next/link'
import { ARCHIVES, ROOMS, getArchive, getRoom } from '@/lib/museum-data'
import { progressActions, useProgress, type MissionId } from '@/lib/progress'
import { ChronosMark, Eyebrow } from '@/components/chronos/primitives'
import { cn } from '@/lib/utils'

const MISSIONS: { id: MissionId; title: string; text: string; href: string }[] = [
  { id: 'intro', title: 'Premier saut', text: 'Traverser le portail vers 2046', href: '/' },
  { id: 'timeline', title: 'Navigateur du flux', text: 'Remonter la rivière du temps', href: '/flux' },
  { id: 'lab', title: 'Architecte des futurs', text: 'Simuler un futur au Future Lab', href: '/labo' },
  { id: 'earth', title: 'Cartographe', text: 'Explorer la Terre de 2046', href: '/terre' },
  { id: 'humans', title: 'Gardien des visages', text: 'Visiter les archives humaines', href: '/archives-humaines' },
  { id: 'capsule', title: 'Messager', text: 'Envoyer une capsule à 2046', href: '/capsule' },
]

export function MuseumPassport() {
  const { restored, visitedRooms, missions, capsule, percent, isRestored } = useProgress()
  const recent = [...restored].reverse().slice(0, 4)
  const total = Math.round(((restored.length / ARCHIVES.length) * 0.6 + (visitedRooms.length / 6) * 0.2 + (missions.length / 6) * 0.2) * 100)

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <section className="grid gap-8 pt-12 md:grid-cols-[1fr_auto] md:items-end md:pt-16">
        <div>
          <Eyebrow>Salle 10 · Document de voyage temporel</Eyebrow>
          <h1 className="mt-4 font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-8xl">
            Passeport <span className="text-gold">temporel</span>
          </h1>
          <p className="mt-6 max-w-xl text-mist">Aucun compte requis : votre progression est conservée sur cet appareil.</p>
        </div>
        <div className="text-left md:text-right">
          <p className="font-mono text-[11px] uppercase tracking-widest text-mist">Exploration globale</p>
          <p className="font-display text-7xl font-bold tabular-nums text-cyan">{total}%</p>
        </div>
      </section>

      <section className="mt-12 grid gap-px border border-gold/30 bg-gold/20 lg:grid-cols-[1fr_1.4fr]">
        <div className="relative overflow-hidden bg-deep p-8">
          <div className="absolute inset-0 opacity-[0.04] [background:repeating-linear-gradient(45deg,#E9C77B_0_1px,transparent_1px_12px)]" aria-hidden="true" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <ChronosMark className="h-10 w-10 text-gold" />
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-gold">République du Temps</p>
            </div>
            <dl className="mt-10 grid grid-cols-2 gap-6 font-mono text-sm">
              <div>
                <dt className="text-[10px] uppercase tracking-widest text-mist">Titulaire</dt>
                <dd className="mt-1">{capsule?.signature ?? 'Explorateur·rice 2026'}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-widest text-mist">Statut</dt>
                <dd className="mt-1 text-cyan">{percent === 100 ? 'Restaurateur·rice' : 'En mission'}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-widest text-mist">Archives</dt>
                <dd className="mt-1">{restored.length}/18</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-widest text-mist">Salles</dt>
                <dd className="mt-1">{visitedRooms.length}/6</dd>
              </div>
            </dl>
            <p className="mt-10 break-all font-mono text-[11px] tracking-[0.2em] text-mist/70" aria-hidden="true">
              {'P<CHR<<2026<<2046<<'}
              {String(restored.length).padStart(2, '0')}
              {'<<MEMOIRE<<HUMANITE<<<<<<'}
            </p>
          </div>
        </div>

        <div className="bg-void p-8">
          <h2 className="font-mono text-xs uppercase tracking-[0.25em] text-mist">Fragments de mémoire</h2>
          <ul className="mt-6 grid grid-cols-6 gap-2 sm:gap-3" aria-label={`${restored.length} fragments restaurés sur 18`}>
            {ARCHIVES.map((a) => {
              const on = isRestored(a.id)
              const room = getRoom(a.room)!
              return (
                <li key={a.id}>
                  <Link
                    href={`/exposition/${a.id}`}
                    title={a.title}
                    className="group block aspect-square"
                    aria-label={`${a.title} — ${on ? 'restaurée' : 'non restaurée'}`}
                  >
                    <svg viewBox="0 0 40 40" className="h-full w-full transition group-hover:scale-110">
                      <polygon
                        points="20,2 36,14 30,36 10,36 4,14"
                        fill={on ? room.accent : 'transparent'}
                        fillOpacity={on ? 0.85 : 0}
                        stroke={on ? room.accent : '#94A3B8'}
                        strokeOpacity={on ? 1 : 0.3}
                        strokeDasharray={on ? undefined : '2 3'}
                        style={on ? { filter: `drop-shadow(0 0 6px ${room.accent})` } : undefined}
                      />
                    </svg>
                  </Link>
                </li>
              )
            })}
          </ul>
          <p className="mt-4 font-mono text-[11px] text-mist">Plein = restauré · Pointillé = fragment perdu</p>
        </div>
      </section>

      <section className="mt-16">
        <h2 className="font-mono text-xs uppercase tracking-[0.25em] text-mist">Tampons des salles</h2>
        <ul className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
          {ROOMS.map((r, i) => {
            const v = visitedRooms.includes(r.slug)
            return (
              <li key={r.slug}>
                <Link href={`/salles/${r.slug}`} className="group flex flex-col items-center text-center">
                  <span
                    className={cn('flex aspect-square w-full max-w-36 items-center justify-center rounded-full border-2 transition', v ? '' : 'border-dashed opacity-40')}
                    style={{ borderColor: v ? r.accent : '#94A3B8', transform: `rotate(${(i % 3) * 7 - 7}deg)` }}
                  >
                    <span className="flex flex-col items-center">
                      <span className="font-display text-xl font-bold" style={{ color: v ? r.accent : '#94A3B8' }}>
                        {r.name}
                      </span>
                      <span className="mt-1 font-mono text-[9px] uppercase tracking-widest text-mist">{v ? 'Visitée' : 'À visiter'}</span>
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="mt-16 grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="font-mono text-xs uppercase tracking-[0.25em] text-mist">Missions</h2>
          <ul className="mt-6 grid gap-px bg-white/10 sm:grid-cols-2">
            {MISSIONS.map((m) => {
              const done = missions.includes(m.id)
              return (
                <li key={m.id} className="bg-void">
                  <Link href={m.href} className="flex h-full items-start gap-4 p-5 hover:bg-deep">
                    <span className={cn('mt-1 h-3 w-3 shrink-0 rotate-45', done ? 'bg-hope' : 'border border-mist/50')} aria-hidden="true" />
                    <span>
                      <span className={cn('block font-display text-lg font-bold', done ? 'text-hope' : '')}>{m.title}</span>
                      <span className="text-sm text-mist">
                        {m.text} · {done ? 'accomplie' : 'à accomplir'}
                      </span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
        <div>
          <h2 className="font-mono text-xs uppercase tracking-[0.25em] text-mist">Mémoires récemment restaurées</h2>
          {recent.length === 0 ? (
            <p className="mt-6 text-mist">
              Aucune archive restaurée pour l&apos;instant.{' '}
              <Link href="/musee" className="text-cyan underline underline-offset-4">Retourner au hall</Link>
            </p>
          ) : (
            <ol className="mt-6 space-y-4">
              {recent.map((r) => {
                const a = getArchive(r.id)!
                return (
                  <li key={r.id} className="border-b border-white/10 pb-4">
                    <Link href={`/exposition/${a.id}`} className="group flex items-baseline gap-4">
                      <span className={cn('font-mono text-sm', a.status === 'fiction' ? 'text-hope' : 'text-gold')}>{a.year}</span>
                      <span className="flex-1 group-hover:text-cyan">{a.title}</span>
                      <time className="font-mono text-[10px] text-mist" dateTime={r.at}>
                        {new Date(r.at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </time>
                    </Link>
                  </li>
                )
              })}
            </ol>
          )}
          <div className="mt-10 flex flex-wrap gap-3">
            {percent === 100 ? (
              <Link href="/final" className="bg-hope px-5 py-3 font-mono text-xs uppercase tracking-widest text-void">
                Ouvrir l&apos;épilogue
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => progressActions.restoreAll()}
                className="border border-white/15 px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider text-mist hover:text-ink"
              >
                Mode jury : tout restaurer
              </button>
            )}
            <button
              type="button"
              onClick={() => confirm('Réinitialiser toute votre progression ?') && progressActions.reset()}
              className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider text-mist hover:text-anomaly"
            >
              Réinitialiser
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
