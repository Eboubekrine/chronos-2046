'use client'

import Link from 'next/link'
import { useRef, useState, useSyncExternalStore } from 'react'
import { ARCHIVES, ROOMS, getRoom } from '@/lib/museum-data'
import { demoActions, progressActions, useDemoMode, useProgress, type MissionId } from '@/lib/progress'
import { ChronosMark, Eyebrow } from '@/components/chronos/primitives'
import { Dialog } from '@/components/chronos/dialog'
import { DemoBanner } from '@/components/passport/demo-banner'
import { cn } from '@/lib/utils'

// Clé réellement utilisée par lib/progress.ts (affichée pour que le visiteur sache où sont ses données).
const PROGRESS_KEY = 'chronos-2046:progress:v1'
const LEGACY_PROGRESS_KEY = 'chronos-2046-progress'

const MISSIONS: { id: MissionId; title: string; text: string; href: string }[] = [
  { id: 'intro', title: 'Premier saut', text: 'Traverser le portail vers 2046', href: '/' },
  { id: 'timeline', title: 'Navigateur du flux', text: 'Remonter la rivière du temps', href: '/flux' },
  { id: 'lab', title: 'Architecte des futurs', text: 'Simuler un futur au Future Lab', href: '/labo' },
  { id: 'earth', title: 'Cartographe', text: 'Explorer la Terre de 2046', href: '/terre' },
  { id: 'humans', title: 'Gardien des visages', text: 'Visiter les archives humaines', href: '/archives-humaines' },
  { id: 'capsule', title: 'Messager', text: 'Envoyer une capsule à 2046', href: '/capsule' },
  { id: 'nouakchott', title: 'Construire Nouakchott 2046', text: 'Valider un plan de 100 points au Future Lab', href: '/labo#nouakchott' },
]

let storageProbe: boolean | undefined
/** Le stockage local est-il utilisable en écriture ? (navigation privée, quota, stockage bloqué). Résultat mis en cache. */
function probeStorage() {
  if (storageProbe === undefined) {
    try {
      const k = 'chronos-2046:probe'
      window.localStorage.setItem(k, '1')
      window.localStorage.removeItem(k)
      storageProbe = true
    } catch {
      storageProbe = false
    }
  }
  return storageProbe
}
const noopSubscribe = () => () => {}
const useStorageAvailable = () => useSyncExternalStore(noopSubscribe, probeStorage, () => true)

export function MuseumPassport() {
  const real = useProgress()
  const demo = useDemoMode()
  const storageOk = useStorageAvailable()
  const [confirmReset, setConfirmReset] = useState(false)
  const cancelRef = useRef<HTMLButtonElement>(null)

  // Mode démonstration : actif tant que l'état de session contient des archives restaurées.
  // L'état affiché est alors celui de la démonstration ; la progression réelle n'est jamais modifiée.
  const demoActive = demo.restoredCount > 0
  const { restoredCount, total, remaining, visitedRooms, missions, capsule, percent, isRestored } = demoActive ? demo : real
  const nextArchive = ARCHIVES.find((a) => !isRestored(a.id))

  const doReset = () => {
    progressActions.reset()
    try {
      window.localStorage.removeItem(LEGACY_PROGRESS_KEY) // ancien schéma v0, lu pour migration : effacé aussi
    } catch {}
    setConfirmReset(false)
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      {demoActive && <DemoBanner className="mt-6" />}
      <section className="grid gap-8 pt-12 md:grid-cols-[1fr_auto] md:items-end md:pt-16">
        <div>
          <Eyebrow>Salle 10 · Document de voyage temporel</Eyebrow>
          <h1 className="mt-4 font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-8xl">
            Passeport <span className="text-gold">temporel</span>
          </h1>
          <p className="mt-6 max-w-xl text-mist">Aucun compte : votre progression reste sur cet appareil.</p>
          <div className="mt-6">
            {nextArchive ? (
              <Link href={`/exposition/${nextArchive.id}`} className="btn btn-primary">
                {restoredCount === 0 ? 'Commencer la visite' : 'Continuer la visite'}
              </Link>
            ) : (
              <Link href="/final" className="btn btn-primary">
                Ouvrir l&apos;épilogue
              </Link>
            )}
          </div>
        </div>
        <div className="text-left md:text-right">
          <p className="font-semibold text-xs uppercase tracking-widest text-mist">Restauration</p>
          <p className="font-display text-7xl font-bold tabular-nums text-cyan">{percent}%</p>
        </div>
      </section>

      <section className="mt-12 grid gap-px border border-gold/30 bg-gold/20 lg:grid-cols-[1fr_1.4fr]">
        <div className="relative overflow-hidden bg-deep p-5 sm:p-8">
          <div className="absolute inset-0 opacity-[0.04] [background:repeating-linear-gradient(45deg,#E9C77B_0_1px,transparent_1px_12px)]" aria-hidden="true" />
          <div className="relative">
            <div className="flex items-center justify-between gap-3">
              <ChronosMark className="h-10 w-10 shrink-0 text-gold" />
              <p className="font-semibold text-xs uppercase tracking-[0.16em] text-gold">République du Temps</p>
            </div>
            <dl className="mt-10 grid grid-cols-2 gap-6 font-mono text-sm">
              <div>
                <dt className="text-xs uppercase tracking-widest text-mist">Titulaire</dt>
                <dd className="mt-1 break-words">{demoActive ? 'Démonstration' : (capsule?.signature ?? 'Explorateur·rice 2026')}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-widest text-mist">Statut</dt>
                <dd className="mt-1 text-cyan">{percent === 100 ? 'Restaurateur·rice' : 'En mission'}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-widest text-mist">Archives</dt>
                <dd className="mt-1">
                  {restoredCount}/{total}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-widest text-mist">Salles</dt>
                <dd className="mt-1">
                  {visitedRooms.length}/{ROOMS.length}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="bg-void p-5 sm:p-8">
          <h2 className="font-semibold text-xs uppercase tracking-[0.14em] text-mist">Fragments de mémoire</h2>
          <ul className="mt-6 grid grid-cols-4 gap-2 sm:grid-cols-6 sm:gap-3" aria-label={`${restoredCount} fragments restaurés sur ${total}`}>
            {ARCHIVES.map((a) => {
              const on = isRestored(a.id)
              const room = getRoom(a.room)!
              return (
                <li key={a.id}>
                  <Link
                    href={`/exposition/${a.id}`}
                    prefetch={false}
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
                        
                      />
                    </svg>
                  </Link>
                </li>
              )
            })}
          </ul>
          <p className="mt-4 font-mono text-xs text-mist">
            Plein = restauré · Pointillé = fragment perdu ·{' '}
            {remaining === 0 ? 'toutes les archives sont restaurées' : `${remaining} à restaurer`}
          </p>
        </div>
      </section>

      <section className="mt-16">
        <h2 className="font-semibold text-xs uppercase tracking-[0.14em] text-mist">Tampons des salles</h2>
        <ul className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
          {ROOMS.map((r, i) => {
            const v = visitedRooms.includes(r.slug)
            return (
              <li key={r.slug}>
                <Link href={`/salles/${r.slug}`} className="group flex flex-col items-center text-center">
                  <span
                    className={cn('flex aspect-square w-full max-w-36 items-center justify-center rounded-full border-2 transition', v ? '' : 'border-dashed')}
                    style={{ borderColor: v ? r.accent : 'rgba(148,163,184,0.45)', transform: `rotate(${(i % 3) * 7 - 7}deg)` }}
                  >
                    <span className="flex flex-col items-center">
                      <span className="font-display text-xl font-bold" style={{ color: v ? r.accent : '#94A3B8' }}>
                        {r.name}
                      </span>
                      <span className="font-semibold mt-1 text-xs uppercase tracking-widest text-mist">{v ? 'Visitée' : 'À visiter'}</span>
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="mt-16">
        <h2 className="font-semibold text-xs uppercase tracking-[0.14em] text-mist">Missions</h2>
        <ul className="mt-6 grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
          {MISSIONS.map((m) => {
            const done = missions.includes(m.id)
            return (
              <li key={m.id} className="bg-void">
                <Link href={m.href} className="flex h-full min-h-11 items-start gap-4 p-5 hover:bg-deep">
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
      </section>

      <section aria-labelledby="stockage" className="mt-16 grid gap-8 border-t border-white/10 pt-12 lg:grid-cols-2">
        <div>
          <h2 id="stockage" className="font-semibold text-xs uppercase tracking-[0.14em] text-mist">
            Vos données sur cet appareil
          </h2>
          <p className="mt-4 max-w-xl text-mist">Rien ne quitte votre navigateur : aucun serveur, aucun compte (clé <code className="break-all font-mono text-ink">{PROGRESS_KEY}</code>).</p>
          <dl className="mt-6 divide-y divide-white/10 border-y border-white/10 text-sm">
            <div className="flex justify-between gap-4 py-3">
              <dt>Archives restaurées (identifiant et heure)</dt>
              <dd className="font-mono tabular-nums">{real.restoredCount}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt>Salles visitées</dt>
              <dd className="font-mono tabular-nums">{real.visitedRooms.length}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt>Missions accomplies</dt>
              <dd className="font-mono tabular-nums">{real.missions.length}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt>Capsule temporelle (vos textes et votre signature)</dt>
              <dd className="font-mono">{real.capsule ? 'enregistrée' : 'aucune'}</dd>
            </div>
          </dl>
          {!storageOk && (
            <p role="status" className="mt-4 border border-anomaly/40 bg-anomaly/10 px-4 py-3 text-sm text-ink">
              Le stockage local de ce navigateur est indisponible (navigation privée ou stockage bloqué). Vous pouvez continuer la visite :
              votre progression ne sera conservée que jusqu&apos;à la fermeture de la page.
            </p>
          )}
          <div className="mt-6">
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="btn btn-secondary text-mist hover:text-anomaly"
            >
              Réinitialiser ma progression
            </button>
          </div>
        </div>

        <div id="demo" className="border border-dashed border-gold/50 p-5 sm:p-8">
          <h2 className="font-semibold text-xs uppercase tracking-[0.14em] text-gold">Mode démonstration</h2>
          <p className="mt-4 text-mist">
            Présente un musée restauré sans toucher à ta progression : l&apos;état est limité à cet onglet.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {demoActive ? (
              <button
                type="button"
                onClick={() => demoActions.reset()}
                className="btn border border-gold/70 text-gold hover:bg-gold hover:text-void"
              >
                Quitter la démonstration
              </button>
            ) : (
              <button
                type="button"
                onClick={() => demoActions.restoreAll()}
                className="btn border border-gold/70 text-gold hover:bg-gold hover:text-void"
              >
                Lancer la démonstration
              </button>
            )}
            {demoActive && (
              <Link
                href="/final"
                className="btn btn-secondary"
              >
                Voir l&apos;épilogue en démonstration
              </Link>
            )}
          </div>
        </div>
      </section>

      <Dialog open={confirmReset} onClose={() => setConfirmReset(false)} labelledBy="reset-titre" initialFocus={cancelRef}>
        <div className="flex min-h-dvh items-center justify-center p-4">
          <div className="w-full max-w-md border border-white/15 bg-deep p-6 sm:p-8">
            <h2 id="reset-titre" className="font-display text-2xl font-bold">
              Réinitialiser votre progression ?
            </h2>
            <p className="mt-4 text-mist">
              Archives, salles, missions et capsule enregistrées sur cet appareil seront effacées. Action définitive ; la démonstration n&apos;est pas concernée.
            </p>
            <div className="mt-8 flex flex-wrap justify-end gap-3">
              <button
                ref={cancelRef}
                type="button"
                onClick={() => setConfirmReset(false)}
                className="btn btn-secondary"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={doReset}
                className="font-semibold min-h-11 bg-anomaly px-4 py-2.5 text-xs uppercase tracking-wider text-void hover:bg-ink"
              >
                Tout effacer
              </button>
            </div>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
