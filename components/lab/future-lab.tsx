'use client'

import { useMemo, useState } from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'
import { Eyebrow } from '@/components/chronos/primitives'
import { progressActions } from '@/lib/progress'
import { cn } from '@/lib/utils'

const BUDGET = 100
const DOMAINS = [
  { key: 'sante', label: 'Santé', color: '#F4A28C' },
  { key: 'education', label: 'Éducation', color: '#E9C77B' },
  { key: 'energie', label: 'Énergie propre', color: '#F2D27A' },
  { key: 'eau', label: 'Eau & agriculture', color: '#5EC8E8' },
  { key: 'tech', label: 'Technologie', color: '#54E6E7' },
  { key: 'env', label: 'Environnement', color: '#50C99A' },
] as const

type Key = (typeof DOMAINS)[number]['key']
type Alloc = Record<Key, number>

const PRESETS: { name: string; alloc: Alloc }[] = [
  { name: 'Équilibre', alloc: { sante: 15, education: 20, energie: 20, eau: 15, tech: 10, env: 20 } },
  { name: 'Tout technologique', alloc: { sante: 10, education: 10, energie: 15, eau: 5, tech: 55, env: 5 } },
  { name: 'Sobriété verte', alloc: { sante: 15, education: 15, energie: 20, eau: 20, tech: 0, env: 30 } },
]

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)))

function simulate(a: Alloc) {
  const indicators = [
    { key: 'health', label: 'Santé publique', v: clamp(25 + a.sante * 1.5 + a.eau * 0.7 + a.env * 0.3 + a.tech * 0.3) },
    { key: 'water', label: "Accès à l'eau", v: clamp(20 + a.eau * 2 + a.energie * 0.5 + a.tech * 0.3) },
    { key: 'climate', label: 'Stabilité climatique', v: clamp(15 + a.energie * 1.6 + a.env * 1.2 + a.tech * 0.2 - Math.max(0, a.tech - 30) * 0.6) },
    { key: 'bio', label: 'Biodiversité', v: clamp(15 + a.env * 2 + a.eau * 0.4 - Math.max(0, a.tech - 20) * 0.4) },
    { key: 'social', label: 'Cohésion & savoir', v: clamp(20 + a.education * 1.8 + a.sante * 0.4 + a.tech * 0.2) },
    { key: 'innov', label: 'Innovation', v: clamp(10 + a.tech * 1.4 + a.education * 0.8 + a.energie * 0.3) },
  ]
  const hope = Math.round(indicators.reduce((s, i) => s + i.v, 0) / indicators.length - (Math.max(...indicators.map((i) => i.v)) - Math.min(...indicators.map((i) => i.v))) * 0.15)

  const notes: string[] = []
  if (a.tech > 30 && a.env < 15) notes.push('La forte numérisation augmente la demande en énergie et en métaux rares : la biodiversité en souffre.')
  if (a.education < 10) notes.push("Sans investissement éducatif, les innovations peinent à être adoptées : peu de personnes savent les utiliser ou les réparer.")
  if (a.eau < 10) notes.push("L'eau est négligée : sécheresses et crises agricoles fragilisent la santé et les autres progrès.")
  if (a.sante < 10) notes.push('Les systèmes de santé restent fragiles : une pandémie pourrait effacer des années de progrès.')
  if (a.energie < 10) notes.push('Sans énergie propre, le réchauffement s’accélère et pèse sur tous les autres domaines.')
  if (a.env >= 25 && a.tech < 5) notes.push("La nature se régénère, mais l'absence d'outils technologiques ralentit le suivi et la diffusion des solutions.")
  if (notes.length === 0) notes.push('Votre répartition est équilibrée : les domaines se renforcent mutuellement. C’est souvent la stratégie la plus résiliente.')

  const archetype =
    hope >= 60 ? 'Un 2046 régénéré' : hope >= 48 ? 'Un 2046 en transition' : hope >= 38 ? 'Un 2046 inégal' : 'Un 2046 fragile'
  return { indicators, hope, notes, archetype }
}

export function FutureLab() {
  const [alloc, setAlloc] = useState<Alloc>({ sante: 0, education: 0, energie: 0, eau: 0, tech: 0, env: 0 })
  const [saved, setSaved] = useState<{ name: string; alloc: Alloc }[]>([])
  const used = Object.values(alloc).reduce((s, n) => s + n, 0)
  const remaining = BUDGET - used
  const sim = useMemo(() => simulate(alloc), [alloc])

  const update = (k: Key, value: number) => {
    progressActions.completeMission('lab')
    setAlloc((a) => {
      const others = BUDGET - (Object.values(a).reduce((s, n) => s + n, 0) - a[k])
      return { ...a, [k]: Math.min(value, others) }
    })
  }

  const save = () => {
    progressActions.completeMission('lab')
    setSaved((s) => [...s.slice(-1), { name: `Futur ${String.fromCharCode(65 + ((s.length) % 26))}`, alloc }])
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <section className="grid gap-6 pt-12 md:grid-cols-[1.4fr_1fr] md:items-end md:pt-16">
        <div>
          <Eyebrow>Salle 06 · Laboratoire des futurs</Eyebrow>
          <h1 className="mt-4 font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-8xl">
            Future <span className="text-hope">Lab</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-mist">
            Vous disposez de {BUDGET} unités de ressources pour façonner 2046. Chaque choix a des conséquences. Aucun futur
            n&apos;est parfait.
          </p>
        </div>
        <p role="note" className="flex gap-3 border border-gold/40 bg-gold/5 p-4 text-sm leading-relaxed text-gold">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Simulation fictive et pédagogique. Les formules sont volontairement simplifiées pour illustrer des arbitrages :
          ce n&apos;est pas une prédiction scientifique.
        </p>
      </section>

      <section className="mt-12 grid gap-8 lg:grid-cols-[380px_1fr_340px]">
        <div className="border border-white/10 bg-void/80 p-6">
          <div className="flex items-baseline justify-between">
            <h2 className="font-mono text-xs uppercase tracking-[0.25em] text-mist">Ressources</h2>
            <p className={cn('font-display text-3xl font-bold tabular-nums', remaining === 0 ? 'text-hope' : 'text-ink')} aria-live="polite">
              {remaining}
              <span className="text-base text-mist"> / {BUDGET} restantes</span>
            </p>
          </div>
          <div className="mt-4 flex h-2 w-full overflow-hidden bg-white/10" aria-hidden="true">
            {DOMAINS.map((d) => (
              <div key={d.key} style={{ width: `${alloc[d.key]}%`, background: d.color }} className="transition-all" />
            ))}
          </div>
          <div className="mt-8 space-y-6">
            {DOMAINS.map((d) => (
              <div key={d.key}>
                <div className="flex items-baseline justify-between">
                  <label htmlFor={`r-${d.key}`} className="flex items-center gap-2 font-medium">
                    <span className="h-2.5 w-2.5" style={{ background: d.color }} aria-hidden="true" />
                    {d.label}
                  </label>
                  <span className="font-mono text-sm tabular-nums">{alloc[d.key]}</span>
                </div>
                <input
                  id={`r-${d.key}`}
                  type="range"
                  min={0}
                  max={60}
                  step={5}
                  value={alloc[d.key]}
                  onChange={(e) => update(d.key, Number(e.target.value))}
                  className="mt-2 w-full"
                  style={{ accentColor: d.color }}
                />
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => {
                  progressActions.completeMission('lab')
                  setAlloc(p.alloc)
                }}
                className="border border-white/15 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-mist hover:border-cyan hover:text-cyan"
              >
                {p.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setAlloc({ sante: 0, education: 0, energie: 0, eau: 0, tech: 0, env: 0 })}
              className="flex items-center gap-1 px-2 py-1.5 font-mono text-[11px] uppercase tracking-wider text-mist hover:text-ink"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" /> Réinitialiser
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center">
          <WorldVisual alloc={alloc} sim={sim} />
          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.3em] text-mist">Projection fictive · 2046</p>
          <p className="mt-2 text-center font-display text-3xl font-bold md:text-4xl" aria-live="polite">
            {used === 0 ? 'Le futur attend vos choix' : sim.archetype}
          </p>
          <p className="mt-1 font-mono text-sm text-hope">Indice d&apos;espérance : {used === 0 ? '—' : sim.hope}/100</p>
        </div>

        <div className="space-y-6">
          <div className="border border-white/10 bg-void/80 p-6">
            <h2 className="font-mono text-xs uppercase tracking-[0.25em] text-mist">Indicateurs simulés</h2>
            <dl className="mt-5 space-y-4">
              {sim.indicators.map((i) => (
                <div key={i.key}>
                  <div className="flex justify-between text-sm">
                    <dt>{i.label}</dt>
                    <dd className="font-mono tabular-nums">{i.v}</dd>
                  </div>
                  <div className="mt-1.5 h-1 bg-white/10">
                    <div
                      className="h-full transition-all duration-700"
                      style={{ width: `${i.v}%`, background: i.v >= 60 ? '#50C99A' : i.v >= 35 ? '#54E6E7' : '#F87171' }}
                    />
                  </div>
                </div>
              ))}
            </dl>
          </div>
          <div className="border-l-2 border-gold pl-5">
            <h2 className="font-mono text-xs uppercase tracking-[0.25em] text-gold">Conséquences & arbitrages</h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed">
              {(used === 0 ? ['Répartissez vos ressources pour voir les conséquences apparaître.'] : sim.notes).map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={save}
            disabled={used === 0}
            className="w-full bg-hope px-5 py-3 font-mono text-xs font-medium uppercase tracking-widest text-void hover:bg-ink disabled:opacity-40"
          >
            Enregistrer ce futur pour comparer
          </button>
        </div>
      </section>

      {saved.length > 0 && (
        <section aria-labelledby="compare" className="mt-16 border-t border-white/10 pt-12">
          <h2 id="compare" className="font-display text-3xl font-bold md:text-5xl">
            Futurs alternatifs <span className="text-mist">— 2046</span>
          </h2>
          <div className="mt-8 grid gap-px bg-white/10 md:grid-cols-2">
            {saved.map((s, idx) => {
              const r = simulate(s.alloc)
              return (
                <div key={idx} className="bg-void p-6 md:p-8">
                  <div className="flex items-baseline justify-between">
                    <p className="font-mono text-xs uppercase tracking-widest text-cyan">{s.name}</p>
                    <p className="font-mono text-sm text-hope">Espérance {r.hope}</p>
                  </div>
                  <p className="mt-2 font-display text-2xl font-bold">{r.archetype}</p>
                  <p className="mt-1 font-mono text-[11px] text-mist">
                    {DOMAINS.map((d) => `${d.label} ${s.alloc[d.key]}`).join(' · ')}
                  </p>
                  <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3">
                    {r.indicators.map((i) => (
                      <div key={i.key}>
                        <dt className="text-xs text-mist">{i.label}</dt>
                        <dd className="flex items-center gap-2">
                          <span className="h-1 flex-1 bg-white/10">
                            <span className="block h-full bg-cyan" style={{ width: `${i.v}%` }} />
                          </span>
                          <span className="w-7 text-right font-mono text-xs">{i.v}</span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )
            })}
          </div>
          {saved.length === 1 && <p className="mt-4 text-sm text-mist">Modifiez vos choix et enregistrez un second futur pour les comparer.</p>}
        </section>
      )}
    </div>
  )
}

function WorldVisual({ alloc, sim }: { alloc: Alloc; sim: ReturnType<typeof simulate> }) {
  const get = (k: string) => sim.indicators.find((i) => i.key === k)!.v / 100
  const green = get('bio')
  const water = get('water')
  const climate = get('climate')
  const innov = get('innov')
  const social = get('social')
  const lerp = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`
  const land = lerp([120, 96, 70], [60, 170, 120], green)
  const ocean = lerp([30, 50, 70], [30, 120, 160], water)
  const lights = Math.round(innov * 40)

  return (
    <svg viewBox="0 0 400 400" className="w-full max-w-md" role="img" aria-label={`Représentation simulée de la Terre en 2046 : biodiversité ${Math.round(green * 100)}, eau ${Math.round(water * 100)}, climat ${Math.round(climate * 100)}.`}>
      <defs>
        <radialGradient id="lab-glow">
          <stop offset="60%" stopColor="#50C99A" stopOpacity={0.25 * climate} />
          <stop offset="100%" stopColor="#50C99A" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lab-shade" cx="35%" cy="35%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.55" />
        </radialGradient>
        <clipPath id="lab-clip">
          <circle cx="200" cy="200" r="140" />
        </clipPath>
      </defs>
      <circle cx="200" cy="200" r="195" fill="url(#lab-glow)" />
      <ellipse cx="200" cy="200" rx="180" ry="46" fill="none" stroke="#54E6E7" strokeOpacity={0.15 + innov * 0.6} strokeDasharray="2 6" transform="rotate(-18 200 200)" />
      <g clipPath="url(#lab-clip)">
        <rect x="0" y="0" width="400" height="400" fill={ocean} style={{ transition: 'fill 0.8s' }} />
        <g fill={land} style={{ transition: 'fill 0.8s' }}>
          <path d="M120 110 C 160 80, 220 90, 230 130 C 240 170, 200 180, 210 220 C 220 270, 180 320, 150 300 C 120 280, 140 230, 110 200 C 80 170, 90 130, 120 110 Z" />
          <path d="M250 150 C 290 130, 330 160, 320 200 C 310 240, 270 230, 260 260 C 250 290, 230 270, 240 230 C 245 200, 230 170, 250 150 Z" />
          <path d="M260 300 C 290 290, 320 305, 310 330 C 300 350, 260 345, 260 300 Z" />
        </g>
        {Array.from({ length: 18 }).map((_, i) => (
          <circle key={i} cx={130 + ((i * 37) % 160)} cy={130 + ((i * 53) % 170)} r={3 + green * 4} fill="#50C99A" opacity={green * 0.7} />
        ))}
        {Array.from({ length: lights }).map((_, i) => (
          <circle key={`l${i}`} cx={110 + ((i * 71) % 210)} cy={110 + ((i * 43) % 200)} r="1.4" fill="#E9C77B" opacity={0.9} />
        ))}
        <rect x="0" y="0" width="400" height="400" fill="#8B6F5A" opacity={(1 - climate) * 0.45} style={{ transition: 'opacity 0.8s' }} />
        <circle cx="200" cy="200" r="140" fill="url(#lab-shade)" />
      </g>
      <circle cx="200" cy="200" r="140" fill="none" stroke="#F4F5F7" strokeOpacity="0.2" />
      {Array.from({ length: Math.round(social * 8) }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2
        return <circle key={`s${i}`} cx={200 + Math.cos(a) * 165} cy={200 + Math.sin(a) * 165} r="3" fill="#E9C77B" />
      })}
      {alloc.tech > 0 &&
        Array.from({ length: Math.min(6, Math.ceil(alloc.tech / 10)) }).map((_, i) => (
          <rect key={`t${i}`} x={30 + i * 60} y={30 + ((i * 37) % 30)} width="5" height="5" fill="#54E6E7" opacity="0.8" />
        ))}
    </svg>
  )
}
