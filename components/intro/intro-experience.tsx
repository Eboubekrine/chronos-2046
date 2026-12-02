'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ParticleField, type FieldMode } from './particle-field'
import { ChronosMark } from '@/components/chronos/primitives'
import { progressActions } from '@/lib/progress'
import { cn } from '@/lib/utils'

type Scene = 'awaken' | 'transmission' | 'warp' | 'future' | 'anomaly' | 'mission'
const ORDER: Scene[] = ['awaken', 'transmission', 'warp', 'future', 'anomaly', 'mission']

const TRANSMISSION = [
  '> Signal entrant détecté…',
  '> Origine : 12.02.2046 — 04:17:09 UTC',
  "> Je suis CHRONOS, l'intelligence gardienne du Musée de Demain.",
  "> En 2046, l'humanité a trouvé des réponses. Je souhaite vous les montrer.",
  '> Portail temporel prêt. Autorisation requise.',
]

function useReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

export function IntroExperience() {
  const reduced = useReducedMotion()
  const [scene, setScene] = useState<Scene>('awaken')
  const [year, setYear] = useState(2026)
  const [lines, setLines] = useState(0)

  const next = () => setScene((s) => ORDER[Math.min(ORDER.indexOf(s) + 1, ORDER.length - 1)])

  useEffect(() => {
    if (reduced) {
      if (scene === 'transmission') setLines(TRANSMISSION.length)
      if (scene === 'warp') setYear(2046)
      if (scene === 'anomaly') setYear(2026)
      return
    }
    let t: ReturnType<typeof setTimeout> | undefined
    let iv: ReturnType<typeof setInterval> | undefined
    if (scene === 'awaken') t = setTimeout(next, 3800)
    if (scene === 'transmission') {
      setLines(0)
      iv = setInterval(() => setLines((l) => (l >= TRANSMISSION.length ? l : l + 1)), 900)
    }
    if (scene === 'warp') {
      setYear(2026)
      iv = setInterval(() => setYear((y) => (y >= 2046 ? 2046 : y + 1)), 140)
      t = setTimeout(next, 3600)
    }
    if (scene === 'future') t = setTimeout(next, 5200)
    if (scene === 'anomaly') {
      setYear(2046)
      iv = setInterval(() => setYear((y) => (y <= 2026 ? 2026 : y - 2)), 90)
      t = setTimeout(next, 2800)
    }
    if (scene === 'mission') progressActions.completeMission('intro')
    return () => {
      clearTimeout(t)
      clearInterval(iv)
    }
  }, [scene, reduced])

  useEffect(() => {
    if (scene === 'mission') progressActions.completeMission('intro')
  }, [scene])

  const mode: FieldMode =
    scene === 'awaken' ? 'form' : scene === 'warp' ? 'warp' : scene === 'anomaly' ? 'anomaly' : 'stars'

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-void text-ink">
      <h1 className="sr-only">CHRONOS 2046 — Introduction temporelle</h1>
      {scene !== 'future' && <ParticleField mode={mode} reduced={reduced} />}

      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 py-4 md:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-mist" aria-live="polite">
          Séquence {ORDER.indexOf(scene) + 1}/6
        </p>
        <div className="flex gap-2">
          {scene !== 'mission' && (
            <button
              type="button"
              onClick={() => setScene('mission')}
              className="border border-white/20 bg-void/60 px-3 py-2 font-mono text-xs uppercase tracking-widest text-ink hover:border-cyan hover:text-cyan"
            >
              Passer l&apos;introduction
            </button>
          )}
        </div>
      </div>

      {scene === 'awaken' && (
        <section className="absolute inset-x-0 bottom-[14%] z-10 flex flex-col items-center gap-6 px-6 text-center animate-enter">
          <p className="font-display text-4xl font-bold tracking-[0.35em] md:text-6xl">CHRONOS</p>
          <p className="font-mono text-xs uppercase tracking-[0.4em] text-gold">Le Musée de Demain</p>
          {reduced && <NextButton onClick={next}>Continuer</NextButton>}
        </section>
      )}

      {scene === 'transmission' && (
        <section className="absolute inset-0 z-10 flex items-center justify-center px-4">
          <div className="w-full max-w-2xl border border-cyan/30 bg-void/80 backdrop-blur-sm animate-enter">
            <div className="flex items-center justify-between border-b border-cyan/20 px-4 py-2 font-mono text-[11px] uppercase tracking-widest">
              <span className="flex items-center gap-2 text-cyan">
                <span className="h-2 w-2 rounded-full bg-cyan animate-pulse-soft" aria-hidden="true" />
                Transmission · 2046
              </span>
              <Coordinates />
            </div>
            <div className="min-h-56 space-y-3 p-5 font-mono text-sm leading-relaxed md:p-8 md:text-base" aria-live="polite">
              {TRANSMISSION.slice(0, lines).map((l, i) => (
                <p key={i} className={cn('animate-enter', i === 2 || i === 3 ? 'text-ink' : 'text-mist')}>
                  {l}
                </p>
              ))}
            </div>
            <div className="flex flex-col items-start gap-3 border-t border-cyan/20 p-5 md:flex-row md:items-center md:justify-between md:p-8">
              <p className="text-sm text-mist">Destination : 2046 · Durée estimée : 20 ans</p>
              <button
                type="button"
                onClick={next}
                disabled={lines < TRANSMISSION.length}
                className="group relative bg-cyan px-6 py-3 font-display text-sm font-bold uppercase tracking-[0.2em] text-void transition disabled:opacity-30"
              >
                Activer le portail
              </button>
            </div>
          </div>
        </section>
      )}

      {scene === 'warp' && (
        <section className="absolute inset-0 z-10 flex flex-col items-center justify-center">
          <p className="font-mono text-xs uppercase tracking-[0.4em] text-cyan">Traversée temporelle</p>
          <p className="font-display text-[22vw] font-bold leading-none tabular-nums md:text-[14rem]" aria-live="polite">
            {year}
          </p>
          <div className="mt-4 h-px w-64 bg-white/10">
            <div className="h-full bg-cyan transition-all" style={{ width: `${((year - 2026) / 20) * 100}%` }} />
          </div>
          {reduced && <NextButton onClick={next}>Arriver en 2046</NextButton>}
        </section>
      )}

      {scene === 'future' && (
        <section className="absolute inset-0 z-10">
          <Image
            src="/images/earth-2046.png"
            alt="La Terre en 2046 vue de l'orbite : un Sahara reverdi, des champs solaires et un anneau d'infrastructures lumineuses"
            fill
            priority
            className="object-cover [animation:chronos-enter_2.4s_ease-out_both]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-void via-void/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-5xl px-6 pb-16 md:pb-24">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-hope animate-enter">
              12.02.2046 · Orbite terrestre basse
            </p>
            <p className="mt-4 max-w-3xl font-display text-4xl font-bold leading-tight text-balance md:text-7xl animate-enter">
              Une planète qui a appris à <span className="text-hope">réparer</span>.
            </p>
            <p className="mt-4 max-w-xl text-mist animate-enter">
              Forêts restaurées, énergie partagée, eau accessible. Ce futur n&apos;est pas une prédiction — c&apos;est une
              possibilité.
            </p>
            {reduced && <NextButton onClick={next}>Continuer</NextButton>}
          </div>
        </section>
      )}

      {scene === 'anomaly' && (
        <section className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-anomaly/5" role="alert">
          <p className="font-mono text-sm uppercase tracking-[0.4em] text-anomaly">⚠ Anomalie temporelle</p>
          <p className={cn('font-display text-[22vw] font-bold leading-none tabular-nums text-anomaly md:text-[14rem]', !reduced && 'animate-glitch')}>
            {year}
          </p>
          <p className="max-w-md px-6 text-center text-mist">
            Rupture du flux détectée. Retour forcé vers 2026. Intégrité des mémoires : 0 %.
          </p>
          {reduced && <NextButton onClick={next}>Continuer</NextButton>}
        </section>
      )}

      {scene === 'mission' && (
        <section className="absolute inset-0 z-10 overflow-y-auto">
          <div className="mx-auto grid min-h-full max-w-6xl items-center gap-12 px-6 py-24 md:grid-cols-[1fr_1.1fr]">
            <div className="relative mx-auto w-full max-w-sm animate-enter">
              <Fragments />
            </div>
            <div className="animate-enter">
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-gold">2026 · Message de CHRONOS</p>
              <h2 className="mt-4 font-display text-4xl font-bold leading-[1.05] text-balance md:text-6xl">
                Les mémoires du futur se sont <span className="text-gold">fragmentées</span>.
              </h2>
              <p className="mt-6 max-w-lg leading-relaxed text-mist">
                L&apos;anomalie a dispersé 18 archives dans les salles du musée. Certaines racontent des réussites
                réelles de l&apos;humanité entre 2006 et 2026. D&apos;autres décrivent des futurs possibles, encore à
                construire.
              </p>
              <div className="mt-8 border-l-2 border-hope pl-5">
                <p className="font-mono text-[11px] uppercase tracking-widest text-hope">Votre mission</p>
                <p className="mt-2 font-display text-xl text-ink md:text-2xl">
                  Explorer. Restaurer. Comprendre. Puis choisir le futur que vous voulez construire.
                </p>
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link
                  href="/musee"
                  className="bg-gold px-7 py-4 font-display text-sm font-bold uppercase tracking-[0.2em] text-void hover:bg-ink"
                >
                  Entrer dans le musée
                </Link>
                <button
                  type="button"
                  onClick={() => setScene('awaken')}
                  className="font-mono text-xs uppercase tracking-widest text-mist underline-offset-4 hover:text-cyan hover:underline"
                >
                  Revoir l&apos;introduction
                </button>
              </div>
              <p className="mt-10 font-mono text-[11px] italic text-mist">
                « Le futur ne se prédit pas. Il se construit. »
              </p>
            </div>
          </div>
        </section>
      )}
    </main>
  )
}

function NextButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-6 border border-cyan px-5 py-3 font-mono text-xs uppercase tracking-widest text-cyan hover:bg-cyan hover:text-void"
    >
      {children}
    </button>
  )
}

function Coordinates() {
  const [t, setT] = useState(0)
  useEffect(() => {
    const iv = setInterval(() => setT((x) => x + 1), 120)
    return () => clearInterval(iv)
  }, [])
  const lat = (18.0735 + Math.sin(t / 9) * 0.0004).toFixed(4)
  const lon = (15.9582 + Math.cos(t / 7) * 0.0004).toFixed(4)
  return (
    <span className="text-mist tabular-nums" aria-label="Coordonnées temporelles">
      {lat}°N {lon}°O · T+{String(t).padStart(5, '0')}
    </span>
  )
}

function Fragments() {
  const shards = [
    'M200 40 L260 120 L200 150 Z',
    'M260 120 L340 160 L300 230 L200 150 Z',
    'M300 230 L320 320 L220 300 L200 150 Z',
    'M220 300 L140 340 L100 260 L200 150 Z',
    'M100 260 L60 170 L130 110 L200 150 Z',
    'M130 110 L200 40 L200 150 Z',
  ]
  const colors = ['#E9C77B', '#54E6E7', '#50C99A', '#E9C77B', '#54E6E7', '#50C99A']
  return (
    <svg viewBox="0 0 400 380" className="w-full" aria-hidden="true">
      {shards.map((d, i) => (
        <g
          key={i}
          style={{
            transform: `translate(${Math.cos(i) * 22}px, ${Math.sin(i * 1.7) * 22}px) rotate(${(i - 3) * 4}deg)`,
            transformOrigin: '200px 190px',
          }}
          className="animate-drift"
        >
          <path d={d} fill={colors[i]} fillOpacity="0.08" stroke={colors[i]} strokeOpacity="0.7" />
        </g>
      ))}
      <ChronosMarkInline />
    </svg>
  )
}

function ChronosMarkInline() {
  return (
    <foreignObject x="170" y="160" width="60" height="60">
      <ChronosMark className="h-full w-full text-ink/60" />
    </foreignObject>
  )
}
