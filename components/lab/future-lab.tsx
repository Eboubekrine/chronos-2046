'use client'

import { useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react'
import { Eyebrow } from '@/components/chronos/primitives'
import { WorldVisual } from '@/components/lab/world-visual'
import {
  ASSUMPTIONS, BUDGET, ENGINE_VERSION, LEVER_KEYS, LEVER_LABELS, PRESETS, ZERO_ALLOC, compare, simulate, validateAllocation,
  type Alloc, type Level, type LeverKey, type SimulationResult,
} from '@/lib/future-engine'
import { progressActions, useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'

const LEVER_COLORS: Record<LeverKey, string> = {
  sante: '#F4A28C',
  education: '#E9C77B',
  energie: '#F2D27A',
  eau: '#5EC8E8',
  tech: '#54E6E7',
  env: '#50C99A',
}
const LEVEL_COLOR: Record<Level, string> = { solide: '#50C99A', moyen: '#54E6E7', fragile: '#F87171' }
const LEVEL_TEXT: Record<Level, string> = { solide: 'Solide', moyen: 'Moyen', fragile: 'Fragile' }

const sumOf = (a: Alloc) => LEVER_KEYS.reduce((s, k) => s + a[k], 0)
const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan'

type Saved = { name: string; result: SimulationResult }

export function FutureLab() {
  const { missions } = useProgress()
  const labDone = missions.includes('lab')
  const [alloc, setAlloc] = useState<Alloc>({ ...ZERO_ALLOC })
  const [saved, setSaved] = useState<Saved[]>([])
  const [counter, setCounter] = useState(0)
  const [message, setMessage] = useState('')

  const used = sumOf(alloc)
  const remaining = BUDGET - used
  const validation = validateAllocation(alloc)
  const sim = useMemo(() => simulate(alloc), [alloc])
  const comparison = useMemo(() => (saved.length === 2 ? compare(saved[0].result, saved[1].result) : []), [saved])

  const changeAlloc = (next: Alloc) => {
    setAlloc(next)
    setMessage('')
  }
  const update = (k: LeverKey, raw: number) => {
    const value = Number.isFinite(raw) ? Math.round(raw) : 0
    const room = BUDGET - (used - alloc[k])
    changeAlloc({ ...alloc, [k]: Math.max(0, Math.min(value, room)) })
  }

  const save = () => {
    const v = validateAllocation(alloc)
    if (!v.ok) {
      setMessage(v.errors[0])
      return
    }
    const name = `Futur ${String.fromCharCode(65 + (counter % 26))}`
    setSaved((s) => [...s.slice(-1), { name, result: simulate(v.value) }])
    setCounter((c) => c + 1)
    progressActions.completeMission('lab') // seule validation de la mission : simulation valide enregistrée
    setMessage(`${name} enregistré. Mission du Laboratoire validée.`)
  }

  const hint = validation.ok
    ? 'Budget complet : vous pouvez enregistrer ce futur.'
    : remaining > 0
      ? `Répartissez encore ${remaining} ${remaining > 1 ? 'unités' : 'unité'} pour pouvoir enregistrer (budget exactement égal à ${BUDGET}).`
      : validation.errors[0]
  const status = message || (remaining === 0 ? `Budget de ${BUDGET} unités entièrement réparti.` : '')

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <section className="grid gap-6 pt-12 md:grid-cols-[1.4fr_1fr] md:items-end md:pt-16">
        <div className="min-w-0">
          <Eyebrow>Salle 06 · Laboratoire des futurs</Eyebrow>
          <h1 className="mt-4 font-display text-4xl font-bold leading-[0.95] tracking-tight sm:text-5xl md:text-8xl">
            Future <span className="text-hope">Lab</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-mist">
            Vous disposez de {BUDGET} unités de ressources à répartir entre six leviers pour façonner 2046. Chaque choix a des
            conséquences. Aucun futur n&apos;est parfait.
          </p>
        </div>
        <p role="note" className="flex gap-3 border border-gold/40 bg-gold/5 p-4 text-sm leading-relaxed text-gold">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Simulation fictive et pédagogique. Les formules sont volontairement simplifiées pour illustrer des arbitrages :
            ce n&apos;est pas une prédiction scientifique.
          </span>
        </p>
      </section>

      <section className="mt-12 grid gap-8 lg:grid-cols-[400px_1fr]" aria-labelledby="lab-resources">
        <div className="min-w-0 border border-white/10 bg-void/80 p-4 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="lab-resources" className="font-mono text-xs uppercase tracking-[0.25em] text-mist">
              Ressources
            </h2>
            <p className={cn('font-display text-3xl font-bold tabular-nums', remaining === 0 ? 'text-hope' : 'text-ink')}>
              {remaining}
              <span className="text-base text-mist"> / {BUDGET} restantes</span>
            </p>
          </div>
          <div className="mt-4 flex h-2 w-full overflow-hidden bg-white/10" aria-hidden="true">
            {LEVER_KEYS.map((k) => (
              <div key={k} style={{ width: `${alloc[k]}%`, background: LEVER_COLORS[k] }} className="transition-[width] motion-reduce:transition-none" />
            ))}
          </div>
          <div className="mt-6 space-y-4">
            {LEVER_KEYS.map((k) => (
              <div key={k}>
                <div className="flex items-baseline justify-between gap-2">
                  <label htmlFor={`r-${k}`} className="flex items-center gap-2 font-medium">
                    <span className="h-2.5 w-2.5 shrink-0" style={{ background: LEVER_COLORS[k] }} aria-hidden="true" />
                    {LEVER_LABELS[k]}
                  </label>
                  <span className="font-mono text-sm tabular-nums" aria-hidden="true">
                    {alloc[k]}
                  </span>
                </div>
                <input
                  id={`r-${k}`}
                  type="range"
                  min={0}
                  max={BUDGET}
                  step={1}
                  value={alloc[k]}
                  onChange={(e) => update(k, Number(e.target.value))}
                  aria-valuetext={`${alloc[k]} ${alloc[k] > 1 ? 'unités' : 'unité'} sur ${BUDGET}`}
                  className={cn('block h-11 w-full', focusRing)}
                  style={{ accentColor: LEVER_COLORS[k] }}
                />
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-mist">
            Chaque curseur va de 0 à {BUDGET}. Le budget total est partagé : quand il est épuisé, retirez des unités d&apos;un levier
            pour en ajouter à un autre.
          </p>

          <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Répartitions prédéfinies">
            {PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => changeAlloc({ ...p.alloc })}
                className={cn(
                  'min-h-11 border border-white/15 px-3 font-mono text-[11px] uppercase tracking-wider text-mist hover:border-cyan hover:text-cyan',
                  focusRing,
                )}
              >
                {p.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => changeAlloc({ ...ZERO_ALLOC })}
              className={cn(
                'inline-flex min-h-11 items-center gap-1.5 border border-transparent px-3 font-mono text-[11px] uppercase tracking-wider text-mist hover:text-ink',
                focusRing,
              )}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Réinitialiser
            </button>
          </div>

          <button
            type="button"
            onClick={save}
            aria-disabled={!validation.ok}
            aria-describedby="lab-save-hint"
            className={cn(
              'mt-6 min-h-11 w-full bg-hope px-5 py-3 font-mono text-xs font-medium uppercase tracking-widest text-void',
              validation.ok ? 'hover:bg-ink' : 'cursor-not-allowed opacity-50',
              focusRing,
            )}
          >
            Enregistrer ce futur
          </button>
          <p id="lab-save-hint" className="mt-2 text-sm leading-relaxed text-mist">
            {hint}
          </p>
          <p role="status" aria-live="polite" className="mt-2 min-h-5 text-sm text-hope">
            {status}
          </p>
          {labDone && (
            <p className="mt-2 flex items-center gap-2 text-sm text-hope">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" /> Mission du Laboratoire accomplie.
            </p>
          )}
        </div>

        <div className="flex min-w-0 flex-col items-center justify-center">
          <WorldVisual sim={sim} />
          <p className="mt-6 text-center font-mono text-[11px] uppercase tracking-[0.3em] text-mist">Projection fictive · 2046</p>
          {!sim.complete && (
            <p className="mt-2 border border-gold/40 px-3 py-1 text-center font-mono text-[11px] uppercase tracking-wider text-gold">
              Aperçu intermédiaire · budget non réparti en totalité
            </p>
          )}
          <p className="mt-3 max-w-xl text-center text-sm leading-relaxed text-mist">{sim.summary}</p>
        </div>
      </section>

      <section className="mt-12" aria-labelledby="lab-indicators">
        <h2 id="lab-indicators" className="font-display text-3xl font-bold md:text-4xl">
          Six indicateurs, six compromis
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mist">
          Aucun score global : un futur se lit indicateur par indicateur, car améliorer l&apos;un coûte souvent à un autre. Modèle
          pédagogique fictif, version {ENGINE_VERSION}.
        </p>
        <ul className="mt-6 grid list-none gap-4 p-0 md:grid-cols-2 xl:grid-cols-3">
          {sim.indicators.map((i) => (
            <li key={i.key} className="min-w-0 border border-white/10 bg-void/80 p-4 sm:p-5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-medium">{i.label}</h3>
                <p className="font-mono text-sm tabular-nums">
                  {i.value}
                  <span className="text-mist">/100 · {LEVEL_TEXT[i.level]}</span>
                </p>
              </div>
              <div className="mt-2 h-1.5 bg-white/10" aria-hidden="true">
                <div
                  className="h-full transition-[width] duration-700 motion-reduce:transition-none"
                  style={{ width: `${i.value}%`, background: LEVEL_COLOR[i.level] }}
                />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-mist">{i.tradeoff}</p>
            </li>
          ))}
        </ul>
        <div className="mt-6 border-l-2 border-gold pl-5">
          <h3 className="font-mono text-xs uppercase tracking-[0.25em] text-gold">Conséquences & arbitrages</h3>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed">
            {(used === 0 ? ['Répartissez vos ressources pour voir les conséquences apparaître.'] : sim.notes).map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
        <details className="mt-6 max-w-3xl text-sm text-mist">
          <summary className={cn('min-h-11 cursor-pointer py-2 font-mono text-xs uppercase tracking-wider', focusRing)}>
            Hypothèses et limites du modèle
          </summary>
          <ul className="mt-2 list-disc space-y-1 pl-5 leading-relaxed">
            {ASSUMPTIONS.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </details>
      </section>

      {saved.length > 0 && (
        <section aria-labelledby="compare" className="mt-16 border-t border-white/10 pt-12">
          <h2 id="compare" className="font-display text-3xl font-bold md:text-5xl">
            Futurs alternatifs <span className="text-mist">— 2046</span>
          </h2>
          <div className="mt-8 grid gap-px bg-white/10 md:grid-cols-2">
            {saved.map((s) => (
              <div key={s.name} className="min-w-0 bg-void p-4 sm:p-6 md:p-8">
                <h3 className="font-mono text-xs uppercase tracking-widest text-cyan">{s.name}</h3>
                <p className="mt-2 break-words font-mono text-[11px] leading-relaxed text-mist">
                  {LEVER_KEYS.map((k) => `${LEVER_LABELS[k]} ${s.result.alloc[k]}`).join(' · ')}
                </p>
                <dl className="mt-6 grid grid-cols-1 gap-y-3 sm:grid-cols-2 sm:gap-x-6">
                  {s.result.indicators.map((i) => (
                    <div key={i.key}>
                      <dt className="text-xs text-mist">{i.label}</dt>
                      <dd className="flex items-center gap-2">
                        <span className="h-1 flex-1 bg-white/10" aria-hidden="true">
                          <span className="block h-full" style={{ width: `${i.value}%`, background: LEVEL_COLOR[i.level] }} />
                        </span>
                        <span className="text-right font-mono text-xs tabular-nums">
                          {i.value} · {LEVEL_TEXT[i.level]}
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
          {saved.length === 2 ? (
            <div className="mt-6 max-w-3xl">
              <h3 className="font-mono text-xs uppercase tracking-[0.25em] text-gold">
                Comparaison : {saved[0].name} puis {saved[1].name}
              </h3>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed">
                {comparison.map((r) => (
                  <li key={r.key}>{r.text}</li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-mist">Chaque ligne se lit séparément : un gain sur un indicateur peut en coûter sur un autre.</p>
            </div>
          ) : (
            <p className="mt-4 text-sm text-mist">Modifiez vos choix et enregistrez un second futur pour les comparer.</p>
          )}
        </section>
      )}
    </div>
  )
}
