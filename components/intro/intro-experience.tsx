'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ParticleField, type FieldMode } from './particle-field'
import {
  AnomalyScene,
  AwakenScene,
  CONTROL_CLASS,
  Coordinates,
  EarthImage,
  FutureScene,
  MissionPanel,
  ReturningScreen,
  SKIP_CLASS,
  StaticIntro,
  TransmissionLines,
  WarpScene,
  markIntroDone,
  readEntry,
} from './intro-panels'
import { TITLES, TRANSMISSION } from './narrative'
import {
  AUTO_TOTAL_MS,
  GATE_MS,
  STEP_COUNT,
  TICK_MS,
  linesAt,
  sceneAt,
  sceneProgress,
  stepNumber,
  yearAt,
  type Scene,
} from './timeline'
import { useReducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

const KEYFRAMES = `
@keyframes intro-letter{from{opacity:0;transform:translateY(.4em);filter:blur(8px)}to{opacity:1;transform:none;filter:none}}
@keyframes intro-flash{from{opacity:1}to{opacity:0}}
@keyframes intro-zoom{from{transform:scale(1.12)}to{transform:scale(1)}}
`

const FLASH: Partial<Record<Scene, string>> = {
  warp: 'rgba(84,230,231,0.28)',
  future: 'rgba(244,245,247,0.3)',
  anomaly: 'rgba(248,113,113,0.3)',
}

const MODE: Record<Scene, FieldMode> = {
  awaken: 'form',
  transmission: 'portal',
  warp: 'warp',
  future: 'stars',
  anomaly: 'anomaly',
  mission: 'stars',
}

const noopSubscribe = () => () => {}

export function IntroExperience() {
  // Faux côté serveur / vrai après hydratation : évite tout écart de balisage avec le contenu dépendant du navigateur.
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false)
  const reduced = useReducedMotion()
  const [entry] = useState(readEntry)
  const [returning, setReturning] = useState(entry.seen && !entry.replay)
  const [textMode, setTextMode] = useState(false)
  const [run, setRun] = useState(0)

  if (!hydrated) {
    return (
      <main className="relative h-dvh w-full overflow-hidden bg-void text-ink">
        <h1 className="sr-only">CHRONOS 2046 — Introduction temporelle</h1>
        <div className="absolute right-4 top-4 md:right-8">
          <Link href="/musee" className={SKIP_CLASS}>
            Passer l&apos;introduction
          </Link>
        </div>
      </main>
    )
  }

  const replay = () => {
    setReturning(false)
    setTextMode(false)
    setRun((r) => r + 1)
  }

  if (returning) return <ReturningScreen onReplay={replay} />
  if (reduced) return <StaticIntro />
  if (textMode) return <StaticIntro onReplay={replay} />
  return <Sequence key={run} onReplay={replay} onText={() => setTextMode(true)} />
}

function Sequence({ onReplay, onText }: { onReplay: () => void; onText: () => void }) {
  const [t, setT] = useState(0)
  const [paused, setPaused] = useState(false)
  const [activated, setActivated] = useState(false)
  const [skipped, setSkipped] = useState(false)
  const mainRef = useRef<HTMLElement>(null)
  const activateRef = useRef<HTMLButtonElement>(null)
  const lastScene = useRef<Scene>('awaken')

  const scene: Scene = skipped ? 'mission' : sceneAt(t, activated)
  const running = !paused && scene !== 'mission'
  const lines = linesAt(t)
  const canActivate = scene === 'transmission' && lines >= TRANSMISSION.length

  // Horloge unique de la séquence. Gelée en pause, hors onglet visible et tant que le portail attend le visiteur.
  useEffect(() => {
    if (!running) return
    let last = performance.now()
    const id = setInterval(() => {
      const now = performance.now()
      const dt = Math.min(now - last, 120)
      last = now
      if (document.hidden) return
      setT((prev) => Math.min(prev + dt, activated ? AUTO_TOTAL_MS : GATE_MS))
    }, TICK_MS)
    return () => clearInterval(id)
  }, [running, activated])

  // Échap : passage immédiat.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSkipped(true)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Arrivée : mission « intro » (seule écriture dans la progression) et mémorisation du passage.
  useEffect(() => {
    if (scene === 'mission') markIntroDone()
  }, [scene])

  // Focus à chaque étape : titre de la scène, sauf si le visiteur est sur la barre de contrôles.
  useEffect(() => {
    if (lastScene.current === scene) return
    lastScene.current = scene
    // À l'arrivée les contrôles disparaissent : le focus doit alors aller au titre de la mission.
    if (scene !== 'mission' && document.activeElement?.closest('[data-intro-controls]')) return
    mainRef.current?.querySelector<HTMLElement>('[data-intro-heading]')?.focus({ preventScroll: true })
  }, [scene])

  // Quand le portail est prêt, le bouton d'activation reçoit le focus si le visiteur n'est pas ailleurs.
  useEffect(() => {
    if (!canActivate) return
    const a = document.activeElement
    if (a === document.body || a?.hasAttribute('data-intro-heading')) activateRef.current?.focus({ preventScroll: true })
  }, [canActivate])

  const activate = () => {
    setActivated(true)
    setT((prev) => Math.max(prev, GATE_MS))
  }

  const intensity = scene === 'warp' ? sceneProgress(t, 'warp') : scene === 'anomaly' ? 1 : 0
  const year = yearAt(t, scene)
  const showEarth = scene === 'transmission' || scene === 'warp' || scene === 'future'
  const flash = FLASH[scene]

  return (
    <main
      ref={mainRef}
      className={cn(
        'relative h-dvh w-full overflow-hidden bg-void text-ink [&_[data-intro-heading]]:outline-none',
        paused && '[&_*]:[animation-play-state:paused]!',
      )}
    >
      <style>{KEYFRAMES}</style>
      <h1 className="sr-only">CHRONOS 2046 — Introduction temporelle</h1>
      <p role="status" className="sr-only">
        {`Étape ${stepNumber(scene)} sur ${STEP_COUNT} : ${TITLES[scene]}`}
      </p>

      <ParticleField mode={MODE[scene]} reduced={false} paused={paused || scene === 'future'} intensity={intensity} />

      {showEarth && (
        <div
          className={cn('absolute inset-0 z-[5] transition-opacity duration-700', scene === 'future' ? 'opacity-100' : 'opacity-0')}
          aria-hidden={scene !== 'future'}
        >
          <div className="absolute inset-0" style={scene === 'future' ? { animation: 'intro-zoom 3.4s ease-out both' } : undefined}>
            <EarthImage />
          </div>
        </div>
      )}

      {flash && (
        <div
          key={scene}
          className="pointer-events-none absolute inset-0 z-30"
          style={{ background: flash, animation: 'intro-flash 0.8s ease-out both' }}
          aria-hidden="true"
        />
      )}

      <div className="absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-2 px-4 py-4 md:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-mist" aria-hidden="true">
          Séquence {stepNumber(scene)}/{STEP_COUNT}
        </p>
        <div className="flex flex-wrap gap-2" data-intro-controls>
          {scene !== 'mission' && (
            <>
              <button type="button" onClick={() => setSkipped(true)} className={SKIP_CLASS} aria-label="Passer l'introduction">
                <span className="sm:hidden" aria-hidden="true">Passer</span>
                <span className="hidden sm:inline" aria-hidden="true">Passer l&apos;introduction</span>
              </button>
              <button type="button" onClick={() => setPaused((p) => !p)} className={CONTROL_CLASS}>
                {paused ? 'Reprendre' : 'Pause'}
              </button>
              <button type="button" onClick={onText} className={CONTROL_CLASS}>
                Version texte
              </button>
            </>
          )}
        </div>
      </div>

      {scene === 'awaken' && <AwakenScene />}

      {scene === 'transmission' && (
        <section className="absolute inset-0 z-10 flex items-center justify-center px-4">
          <div className="w-full max-w-2xl border border-cyan/30 bg-void/80 backdrop-blur-sm animate-enter">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan/20 px-4 py-2 font-mono text-[11px] uppercase tracking-widest">
              <h2 data-intro-heading tabIndex={-1} className="flex items-center gap-2 font-mono text-[11px] font-normal uppercase tracking-widest text-cyan">
                <span className="h-2 w-2 rounded-full bg-cyan animate-pulse-soft" aria-hidden="true" />
                Transmission · 2046
              </h2>
              <Coordinates t={t} />
            </div>
            <div className="min-h-56 space-y-3 p-5 font-mono text-sm leading-relaxed md:p-8 md:text-base">
              <TransmissionLines lines={lines} />
            </div>
            <div className="flex flex-col items-start gap-3 border-t border-cyan/20 p-5 md:flex-row md:items-center md:justify-between md:p-8">
              <p className="text-sm text-mist">Destination : 2046 · Durée estimée : 20 ans</p>
              <button
                ref={activateRef}
                type="button"
                onClick={activate}
                disabled={!canActivate}
                className={cn(
                  'bg-cyan px-6 py-3 font-display text-sm font-bold uppercase tracking-[0.2em] text-void transition disabled:opacity-30',
                  canActivate && 'animate-pulse-soft shadow-[0_0_32px_rgba(84,230,231,0.45)]',
                )}
              >
                Activer le portail
              </button>
            </div>
          </div>
        </section>
      )}

      {scene === 'warp' && <WarpScene year={year} progress={sceneProgress(t, 'warp')} />}
      {scene === 'future' && <FutureScene />}
      {scene === 'anomaly' && <AnomalyScene year={year} />}

      {scene === 'mission' && (
        <section className="absolute inset-0 z-10 overflow-y-auto">
          <MissionPanel onReplay={onReplay} />
        </section>
      )}
    </main>
  )
}
