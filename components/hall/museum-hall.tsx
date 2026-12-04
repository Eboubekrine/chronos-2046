'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useState } from 'react'
import { Compass } from 'lucide-react'
import { ARCHIVES, ROOMS, archivesByRoom } from '@/lib/museum-data'
import { useProgress } from '@/lib/progress'
import { useReducedMotion } from '@/lib/motion'
import { Eyebrow, Portal, StatusBadge } from '@/components/chronos/primitives'
import { cn } from '@/lib/utils'
import { PROMO_VIDEO, PromoVideoCredit, PromoVideoPlayer } from '@/components/ui/promo-video'
import { PROMO_VIDEO, PromoVideoCredit, PromoVideoPlayer } from '@/components/ui/promo-video'
import { HallAtmosphere } from './hall-atmosphere'
import { LIVING_STATES } from './living-states'
import { RoomDoor } from './room-door'
import { RestorationMoment } from './restoration-moment'
import { useRestoration } from './use-restoration'

/** Colonnade du grand écran : les portes intérieures sont les plus hautes, comme une nef en perspective. */
const DOOR_PLACEMENT = [
  'xl:col-start-1 xl:min-h-[17rem]',
  'xl:col-start-2 xl:min-h-[20rem]',
  'xl:col-start-3 xl:min-h-[23rem]',
  'xl:col-start-5 xl:min-h-[23rem]',
  'xl:col-start-6 xl:min-h-[20rem]',
  'xl:col-start-7 xl:min-h-[17rem]',
]

/**
 * La visite guidée n'est chargée qu'à la première ouverture (T15b) : hors du chemin critique, préchargée au survol
 * ou au focus du bouton. `ssr: false` : le dialogue n'est jamais rendu fermé.
 */
const loadTour = () => import('./guided-tour').then((m) => m.GuidedTour)
const GuidedTour = dynamic(loadTour, { ssr: false })

/** Bouton et dialogue de la visite : l'état « ouvert » vit ici, l'ouverture ne re-rend donc pas tout le hall. */
function TourLauncher() {
  const [tourOpen, setTourOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setMounted(true)
          setTourOpen(true)
        }}
        onPointerEnter={() => void loadTour()}
        onFocus={() => void loadTour()}
        className="btn btn-secondary"
      >
        <Compass className="h-4 w-4" aria-hidden="true" /> Lancer la visite guidée
      </button>
      {mounted && <GuidedTour open={tourOpen} onClose={() => setTourOpen(false)} />}
    </>
  )
}

const OTHER_SPACES = [
  { href: '/flux', t: 'Chronologie', d: '2006 → 2046, les archives dans le temps' },
  { href: '/labo', t: 'Future Lab', d: 'Répartissez 100 points et simulez votre 2046' },
  { href: '/nouakchott-2046', t: 'Les villes de demain', d: 'Villes durables et résilientes, avec Nouakchott pour étude de cas' },
  { href: '/terre', t: 'Terre 2046', d: 'Le globe : constats 2026 et futurs imaginés' },
  { href: '/archives-humaines', t: 'Archives humaines', d: 'Les personnes derrière les progrès' },
  { href: '/batisseurs', t: 'Participer', d: 'Déposez une capsule, un engagement ou un scénario' },
]

export function MuseumHall() {
  const { restoredCount, total, remaining, percent, ratio, livingState, roomProgress, isRestored, visitedRooms } =
    useProgress()
  const nextArchive = ARCHIVES.find((a) => !isRestored(a.id))
  const cfg = LIVING_STATES[livingState]
  const stable = remaining === 0
  // Séquence de restauration : liée à la progression réelle uniquement (jamais à `useDemoMode`).
  const reduced = useReducedMotion()
  const restoration = useRestoration(stable, reduced)
  const { playing, step, sealed } = restoration

  return (
    <div data-living-state={livingState}>
      <section aria-labelledby="hall-titre" className="relative isolate overflow-hidden">
        <HallAtmosphere state={livingState} lightStep={step} />

        <div className="mx-auto max-w-[1440px] px-4 pb-14 md:px-8 md:pb-20">
          <div className="grid gap-8 pt-10 md:pt-14 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-end">
            <div>
              <Eyebrow>Le musée de demain · 2006 → 2046</Eyebrow>
              <h1
                id="hall-titre"
                className="mt-4 font-display text-5xl font-bold leading-[0.95] tracking-tight text-balance md:text-7xl"
              >
                Le Hall des <span className="text-gold">mémoires</span>
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink/85">
                Les réussites de l&apos;humanité entre 2006 et 2046 : faits vérifiés et futurs imaginés, toujours
                signalés. Relevez le défi de chaque archive pour rallumer le musée.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                {nextArchive ? (
                  <Link href={`/exposition/${nextArchive.id}`} className="btn btn-primary">
                    {restoredCount === 0 ? 'Commencer la visite' : 'Continuer la visite'}
                  </Link>
                ) : (
                  <Link href="/final" className="btn btn-primary">
                    Lire l&apos;épilogue complet
                  </Link>
                )}
                <TourLauncher />
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-px self-end border border-white/10 bg-white/10 text-sm lg:justify-self-end">
              <div className="bg-void px-5 py-4">
                <dt className="label">Lumière du musée</dt>
                <dd className="mt-1 font-semibold" style={{ color: cfg.tone }}>
                  {cfg.label} · {percent} %
                </dd>
              </div>
              <div className="bg-void px-5 py-4">
                <dt className="label">État du musée</dt>
                <dd className={cn('mt-1 font-semibold', stable ? 'text-hope' : 'text-ink')} data-testid="hall-flux">
                  {stable
                    ? 'Entièrement restauré'
                    : `${remaining} ${remaining > 1 ? 'fragments à restaurer' : 'fragment à restaurer'}`}
                </dd>
              </div>
            </dl>
          </div>

          {stable && <RestorationMoment restoration={restoration} total={total} canReplay={!reduced} />}

          <h2 className="sr-only">Entrées des {ROOMS.length} salles thématiques</h2>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:mt-12 xl:grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,2.4fr)_repeat(3,minmax(0,1fr))] xl:items-end">
            {/* Portail central : le cœur du hall, teinté par le palier du musée vivant. */}
            <div className="mb-4 sm:col-span-2 lg:col-span-3 xl:col-span-1 xl:col-start-4 xl:row-start-1 xl:mb-0 xl:self-center">
              <Portal intensity={ratio} state={livingState} forming={!sealed} className="mx-auto w-56 sm:w-72 xl:-mx-10 xl:w-auto">
                <div className="text-center">
                  <p className="font-display text-4xl font-bold tabular-nums xl:text-5xl" data-testid="hall-percent">
                    {percent}%
                  </p>
                  <p
                    className={cn(
                      'font-semibold text-xs uppercase tracking-widest text-ink',
                      stable && sealed && 'font-semibold',
                    )}
                  >
                    {stable && sealed ? 'Portail restauré' : 'portail restauré'}
                  </p>
                </div>
              </Portal>
              <p className="font-semibold mt-2 text-center text-xs uppercase tracking-widest" style={{ color: cfg.tone }}>
                Palier {livingState + 1}/{LIVING_STATES.length} ·{' '}
                <span data-testid="hall-palier">{cfg.label}</span>
              </p>
            </div>

            {ROOMS.map((r, i) => {
              const { lit, total: roomTot } = roomProgress(r.slug)
              return (
                <RoomDoor
                  key={r.slug}
                  room={r}
                  lit={lit}
                  total={roomTot}
                  segments={archivesByRoom(r.slug).map((a) => isRestored(a.id))}
                  visited={visitedRooms.includes(r.slug)}
                  light={playing ? (step <= i ? 'dim' : step === i + 1 ? 'flash' : undefined) : undefined}
                  className={cn('xl:row-start-1', DOOR_PLACEMENT[i])}
                />
              )
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
        <section
          aria-label="Progression et visite"
          className="grid border-t border-white/10 md:grid-cols-2 md:divide-x md:divide-white/10"
        >
          <div className="py-8 md:pr-8">
            <p className="font-semibold text-xs uppercase tracking-widest text-mist">Restauration des archives</p>
            <p className="mt-3 font-display text-5xl font-bold tabular-nums" data-testid="hall-count">
              {restoredCount}
              <span className="text-mist">/{total}</span>
              <span className="ml-3 text-sm font-normal uppercase tracking-widest text-mist">fragments restaurés</span>
            </p>
            <div
              className="mt-4 h-1.5 w-full bg-white/10"
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuetext={`${restoredCount} sur ${total} fragments restaurés, palier ${cfg.label}`}
              aria-label="Progression de la restauration"
            >
              <div
                className="h-full transition-[width] duration-1000"
                style={{ width: `${percent}%`, background: cfg.tone }}
              />
            </div>
          </div>

          <div className="border-t border-white/10 py-8 md:border-t-0 md:pl-8">
            <p className="font-semibold text-xs uppercase tracking-widest text-mist">Prochaine archive</p>
            {nextArchive ? (
              <Link href={`/exposition/${nextArchive.id}`} className="group mt-3 block">
                <p className="font-mono text-sm text-gold">{nextArchive.year}</p>
                <p className="mt-1 font-display text-2xl font-bold leading-tight group-hover:text-cyan">
                  {nextArchive.title}
                </p>
                <StatusBadge status={nextArchive.status} className="mt-3" />
              </Link>
            ) : (
              <Link href="/final" className="mt-3 block font-display text-2xl font-bold text-hope hover:text-ink">
                L&apos;épilogue complet vous attend
              </Link>
            )}
          </div>

        </section>

        <section
          aria-labelledby="hall-video-titre"
          className="grid gap-8 border-t border-white/10 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:items-center"
        >
          <div>
            <Eyebrow>Présentation</Eyebrow>
            <h2 id="hall-video-titre" className="mt-3 font-display text-3xl font-bold md:text-4xl">
              {PROMO_VIDEO.title}
            </h2>
            <p className="mt-4 max-w-md leading-relaxed text-mist">
              Le concept, les six salles et les vingt archives à restaurer, en une courte vidéo. La lecture démarre
              seulement quand vous le choisissez.
            </p>
          </div>
          <div>
            <PromoVideoPlayer />
            <PromoVideoCredit className="mt-3" />
          </div>
        </section>

        <section
          aria-labelledby="hall-video-titre"
          className="grid gap-8 border-t border-white/10 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:items-center"
        >
          <div>
            <p className="font-semibold text-xs uppercase tracking-widest text-mist">Présentation</p>
            <h2 id="hall-video-titre" className="mt-3 font-display text-3xl font-bold md:text-4xl">
              {PROMO_VIDEO.title}
            </h2>
            <p className="mt-4 max-w-md leading-relaxed text-mist">
              Le musée, ses six salles et sa mission en une courte vidéo. Elle ne se charge que si vous la lancez.
            </p>
          </div>
          <div>
            <PromoVideoPlayer />
            <PromoVideoCredit className="mt-3" />
          </div>
        </section>

        <nav aria-label="Parcours d'exploration" className="mt-12">
          <p className="font-semibold mb-4 text-xs uppercase tracking-widest text-mist">Explorer aussi</p>
          <ul className="grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
            {OTHER_SPACES.map((l) => (
              <li key={l.href} className="bg-void">
                <Link href={l.href} className="group flex h-full min-h-11 flex-col gap-2 p-6 hover:bg-deep">
                  <span className="flex items-center justify-between gap-3 font-display text-xl font-bold group-hover:text-gold">
                    {l.t}
                  </span>
                  <span className="text-sm text-mist">{l.d}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <p className="mt-10 text-sm text-mist">
          <Link
            href="/?intro=1"
            className="inline-flex min-h-11 items-center underline decoration-white/30 underline-offset-4 hover:text-cyan hover:decoration-cyan"
          >
            Revoir l&apos;introduction
          </Link>
        </p>
      </div>
    </div>
  )
}
