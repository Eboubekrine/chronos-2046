'use client'

import Link from 'next/link'
import { useMemo, useRef, useState } from 'react'
import { AlertTriangle, ArrowRight, CheckCircle2, Minus, Plus, RotateCcw } from 'lucide-react'
import { Eyebrow } from '@/components/chronos/primitives'
import {
  ASSUMPTIONS, EMPTY_PLAN, INVESTMENT_HINTS, INVESTMENT_KEYS, INVESTMENT_LABELS, NOUAKCHOTT_ENGINE_VERSION, PLAN_BUDGET, PLAN_PRESETS,
  planTotal, simulatePlan, validatePlan,
  type InvestmentKey, type Level, type Plan, type PlanOutcome,
} from '@/lib/nouakchott-engine'
import { useReducedMotion } from '@/lib/motion'
import { progressActions, useDemoMode, useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'

const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan'
const pts = (n: number) => `${n} point${Math.abs(n) > 1 ? 's' : ''}`
const signature = (p: Plan) => INVESTMENT_KEYS.map((k) => p[k]).join('-')

/** Couleur d'appoint du niveau ; le niveau est toujours écrit en toutes lettres à côté. */
const LEVEL_BAR: Record<Level, string> = { critique: 'bg-anomaly', fragile: 'bg-gold', correct: 'bg-cyan', solide: 'bg-hope' }

function budgetSentence(total: number) {
  const left = PLAN_BUDGET - total
  if (left === 0) return `Budget complet : ${PLAN_BUDGET} points répartis. Vous pouvez valider votre plan.`
  if (left > 0) return `Reste ${pts(left)} à répartir sur ${PLAN_BUDGET}.`
  return `Budget dépassé de ${pts(-left)} : retirez-en pour revenir à ${PLAN_BUDGET}.`
}

/**
 * Mission « Construire Nouakchott 2046 » : répartir 100 points entre six investissements puis lire les
 * conséquences sur cinq dimensions, sans score global (moteur pur lib/nouakchott-engine.ts).
 * La mission du musée n'est accomplie qu'après la validation d'un plan valide (somme = 100), et jamais
 * en mode démonstration (CHR-17 : la démonstration n'écrit pas dans la progression réelle).
 */
export function NouakchottMission() {
  const { missions } = useProgress()
  const demo = useDemoMode()
  const demoActive = demo.restoredCount > 0
  const reduced = useReducedMotion()
  const done = missions.includes('nouakchott')

  const [plan, setPlan] = useState<Plan>({ ...EMPTY_PLAN })
  const [outcome, setOutcome] = useState<PlanOutcome | null>(null)
  const [message, setMessage] = useState('')
  const resultsHeading = useRef<HTMLHeadingElement>(null)

  const total = planTotal(plan)
  const left = PLAN_BUDGET - total
  const validation = useMemo(() => validatePlan(plan), [plan])
  const stale = outcome !== null && signature(outcome.plan) !== signature(plan)

  const change = (next: Plan) => {
    setPlan(next)
    setMessage('')
  }
  const set = (k: InvestmentKey, raw: number) => {
    const v = Number.isFinite(raw) ? Math.max(0, Math.min(PLAN_BUDGET, Math.round(raw))) : 0
    change({ ...plan, [k]: v })
  }

  const validate = () => {
    const r = simulatePlan(plan)
    if (!r.ok) {
      setMessage(`Plan non valide : ${r.errors[0]}`)
      return
    }
    setOutcome(r.value)
    if (demoActive) {
      setMessage('Plan validé. Mode démonstration : votre progression réelle n’est pas modifiée.')
    } else {
      progressActions.completeMission('nouakchott') // seule validation : un plan valide (somme = 100) validé
      setMessage('Plan validé. Mission « Construire Nouakchott 2046 » accomplie : les conséquences s’affichent plus bas.')
    }
    requestAnimationFrame(() => resultsHeading.current?.focus({ preventScroll: reduced }))
    if (!reduced) requestAnimationFrame(() => resultsHeading.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <section id="nouakchott" aria-labelledby="nouakchott-title" className="scroll-mt-20 border-t border-white/10 pt-12 md:pt-16">
        <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div className="min-w-0">
            <Eyebrow>Mission · Laboratoire des futurs</Eyebrow>
            <h2 id="nouakchott-title" className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:text-6xl">
              Mission : Construire <span className="text-gold">Nouakchott 2046</span>
            </h2>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink/90 md:text-lg">
              Nouakchott, capitale de la Mauritanie, est une ville côtière bâtie entre l&apos;océan Atlantique et le désert : une partie de ses
              quartiers est basse, exposée à la mer, et l&apos;eau douce y est précieuse. Vous disposez d&apos;un budget virtuel de {PLAN_BUDGET}{' '}
              points à répartir entre six investissements. Chaque choix renforce certaines dimensions de la ville et en laisse d&apos;autres de
              côté : aucun plan ne gagne partout.
            </p>
          </div>
          <div className="min-w-0 space-y-4">
            <p role="note" className="flex gap-3 border-l-2 border-gold pl-4 text-base leading-relaxed text-gold">
              <AlertTriangle className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                <strong className="font-semibold">Simulation pédagogique — pas une prévision.</strong>{' '}
                <span className="text-gold/90">Coefficients simplifiés et fictifs, sans valeur scientifique ; la ville réelle est bien plus complexe.</span>
              </span>
            </p>
            <Link
              href="/nouakchott-2046"
              className={cn('inline-flex min-h-11 items-center gap-2 py-2 text-cyan underline underline-offset-4 hover:text-ink', focusRing)}
            >
              Découvrir l&apos;exposition Nouakchott 2046 <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            {done && (
              <p className="flex items-center gap-2 text-hope">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" /> Mission accomplie : elle figure dans votre passeport.
              </p>
            )}
          </div>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
          <fieldset className="min-w-0">
            <legend className="font-semibold text-xs uppercase tracking-[0.14em] text-mist">Répartir {PLAN_BUDGET} points entre six investissements</legend>
            {/* Mobile : le total reste visible pendant le réglage (l'annonce vocale passe par la région polie du bloc Budget). */}
            <p
              aria-hidden="true"
              className="sticky top-16 z-10 mt-3 flex justify-between gap-3 border-b border-white/10 bg-void py-2 font-mono text-sm tabular-nums lg:hidden"
            >
              <span className={left === 0 ? 'text-hope' : left < 0 ? 'text-anomaly' : 'text-ink'}>
                {total} / {PLAN_BUDGET} points
              </span>
              <span className="text-mist">{left === 0 ? 'budget complet' : left > 0 ? `reste ${left}` : `${-left} en trop`}</span>
            </p>
            <ul className="mt-4 list-none divide-y divide-white/10 border-y border-white/10 p-0">
              {INVESTMENT_KEYS.map((k) => {
                const v = plan[k]
                return (
                  <li key={k} className="py-4" data-investment={k}>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <label htmlFor={`nk-${k}`} className="font-display text-lg font-bold">
                        {INVESTMENT_LABELS[k]}
                      </label>
                      <span className="font-mono text-sm tabular-nums text-ink" aria-hidden="true">
                        {pts(v)}
                      </span>
                    </div>
                    <p id={`nk-${k}-hint`} className="mt-1 text-sm leading-relaxed text-mist">
                      {INVESTMENT_HINTS[k]}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => set(k, v - 1)}
                        disabled={v <= 0}
                        aria-label={`Retirer 1 point : ${INVESTMENT_LABELS[k]}`}
                        className={cn(
                          'inline-flex h-11 w-11 shrink-0 items-center justify-center border border-white/15 text-ink hover:border-cyan hover:text-cyan disabled:cursor-not-allowed disabled:opacity-40',
                          focusRing,
                        )}
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <input
                        id={`nk-${k}`}
                        type="range"
                        min={0}
                        max={PLAN_BUDGET}
                        step={1}
                        value={v}
                        onChange={(e) => set(k, Number(e.target.value))}
                        aria-valuetext={`${pts(v)} sur ${PLAN_BUDGET}`}
                        aria-describedby={`nk-${k}-hint`}
                        className={cn('block h-11 min-w-0 flex-1 accent-gold', focusRing)}
                      />
                      <button
                        type="button"
                        onClick={() => set(k, v + 1)}
                        disabled={v >= PLAN_BUDGET}
                        aria-label={`Ajouter 1 point : ${INVESTMENT_LABELS[k]}`}
                        className={cn(
                          'inline-flex h-11 w-11 shrink-0 items-center justify-center border border-white/15 text-ink hover:border-cyan hover:text-cyan disabled:cursor-not-allowed disabled:opacity-40',
                          focusRing,
                        )}
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          </fieldset>

          <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <div className="border-t-2 border-gold pt-4">
              <h3 className="font-semibold text-xs uppercase tracking-[0.14em] text-mist">Budget</h3>
              <p className="mt-2 font-display text-5xl font-bold tabular-nums" aria-hidden="true">
                <span className={left === 0 ? 'text-hope' : left < 0 ? 'text-anomaly' : 'text-ink'}>{total}</span>
                <span className="text-2xl text-mist"> / {PLAN_BUDGET} points répartis</span>
              </p>
              <div className="mt-3 h-2 w-full bg-white/10" aria-hidden="true">
                <div
                  className={cn('h-full', left < 0 ? 'bg-anomaly' : left === 0 ? 'bg-hope' : 'bg-gold', !reduced && 'transition-[width] duration-300')}
                  style={{ width: `${Math.min(100, total)}%` }}
                />
              </div>
              <p aria-live="polite" id="nk-live" className="mt-3 min-h-12 text-base leading-relaxed text-ink" data-testid="nk-live">
                {message || budgetSentence(total)}
              </p>
            </div>

            <button
              type="button"
              onClick={validate}
              aria-disabled={!validation.ok}
              aria-describedby="nk-validity"
              className={cn(
                'mt-4 min-h-12 w-full bg-gold px-5 py-3 text-sm font-medium uppercase tracking-[0.12em] text-void',
                validation.ok ? 'hover:bg-ink' : 'cursor-not-allowed opacity-60',
                focusRing,
              )}
            >
              Valider mon plan
            </button>
            <p id="nk-validity" className={cn('mt-3 flex gap-2 text-sm leading-relaxed', validation.ok ? 'text-hope' : 'text-anomaly')}>
              {validation.ok ? (
                <>
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Plan valide : exactement {PLAN_BUDGET} points.</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Plan non valide : {validation.errors[0]}</span>
                </>
              )}
            </p>

            <div className="mt-10">
              <h3 className="font-semibold text-xs uppercase tracking-[0.14em] text-mist">Plans d&apos;exemple</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">Chargez un exemple, puis ajustez-le : chacun illustre un compromis.</p>
              <ul className="mt-4 list-none divide-y divide-white/10 border-y border-white/10 p-0">
                {PLAN_PRESETS.map((p) => (
                  <li key={p.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:gap-4">
                    <button
                      type="button"
                      onClick={() => change({ ...p.plan })}
                      aria-describedby={`nk-preset-${p.id}`}
                      className={cn(
                        'font-semibold min-h-11 shrink-0 border border-white/20 px-3 text-left text-xs uppercase tracking-[0.1em] text-ink hover:border-cyan hover:text-cyan sm:w-48',
                        focusRing,
                      )}
                    >
                      {p.name}
                    </button>
                    <p id={`nk-preset-${p.id}`} className="text-sm leading-relaxed text-mist">
                      {p.description}
                    </p>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => change({ ...EMPTY_PLAN })}
                className={cn(
                  'font-semibold mt-3 inline-flex min-h-11 items-center gap-2 px-1 text-xs uppercase tracking-[0.1em] text-mist hover:text-ink',
                  focusRing,
                )}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Remettre à zéro
              </button>
            </div>
          </div>
        </div>

        <div className="mt-16">
          <h3 id="nk-results" ref={resultsHeading} tabIndex={-1} className="scroll-mt-24 font-display text-2xl font-bold outline-none md:text-4xl">
            Conséquences pour Nouakchott en 2046
          </h3>
          {outcome === null ? (
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-mist">
              Répartissez exactement {PLAN_BUDGET} points puis validez votre plan : les conséquences sur cinq dimensions s&apos;afficheront ici, chacune
              avec son explication.
            </p>
          ) : (
            <>
              <p className="mt-3 max-w-3xl font-mono text-xs leading-relaxed text-mist">
                Plan validé : {INVESTMENT_KEYS.map((k) => `${INVESTMENT_LABELS[k]} ${outcome.plan[k]}`).join(' · ')}
              </p>
              {stale && (
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-gold">
                  Vous avez modifié la répartition depuis : ces conséquences sont celles du plan validé. Validez à nouveau pour les mettre à jour.
                </p>
              )}
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-mist">
                Cinq dimensions, aucun score global : chacune se lit séparément, avec son niveau en toutes lettres et son explication.
              </p>
              <ol className="mt-8 list-none border-b border-white/10 p-0" aria-label="Conséquences par dimension">
                {outcome.dimensions.map((d) => (
                  <li
                    key={d.key}
                    data-dimension={d.key}
                    className="grid gap-x-10 gap-y-3 border-t border-white/10 py-6 md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]"
                  >
                    <div className="min-w-0">
                      <h4 className="font-display text-xl font-bold">{d.label}</h4>
                      <p className="mt-1 font-mono text-sm tabular-nums">
                        {d.value}
                        <span className="text-mist">/100 · </span>
                        <span className="text-ink">{d.levelText}</span>
                        {d.capped && <span className="text-anomaly"> · plafonnée</span>}
                      </p>
                      <div className="relative mt-3 h-2 bg-white/10" aria-hidden="true">
                        <div className={cn('h-full', LEVEL_BAR[d.level])} style={{ width: `${d.value}%` }} />
                        <span className="absolute -top-1 bottom-[-4px] w-px bg-ink/50" style={{ left: '45%' }} />
                        <span className="absolute -top-1 bottom-[-4px] w-px bg-ink/50" style={{ left: '65%' }} />
                      </div>
                      <p className="mt-1 font-mono text-xs text-mist">Correct dès 45 · solide dès 65</p>
                    </div>
                    <p className="min-w-0 max-w-3xl text-base leading-relaxed text-ink/90">
                      <strong className="font-semibold text-gold">Pourquoi ? </strong>
                      {d.explanation}
                    </p>
                  </li>
                ))}
              </ol>

              <div className="mt-10 max-w-3xl border-l-2 border-gold pl-5">
                <h4 className="font-semibold text-xs uppercase tracking-[0.14em] text-gold">Compromis de votre plan</h4>
                <ul className="mt-4 list-none space-y-3 p-0 text-base leading-relaxed" data-testid="nk-notes">
                  {outcome.notes.map((n) => (
                    <li key={n} className={cn(n.startsWith('Risque de submersion') && 'text-anomaly')}>
                      {n}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          <details className="mt-8 max-w-3xl text-sm text-mist">
            <summary className={cn('font-semibold min-h-11 cursor-pointer py-3 text-xs uppercase tracking-[0.1em] hover:text-ink', focusRing)}>
              Hypothèses et limites du modèle Nouakchott
            </summary>
            <ul className="mt-2 list-disc space-y-1 pl-5 leading-relaxed">
              {ASSUMPTIONS.map((a) => (
                <li key={a}>{a}</li>
              ))}
              <li>Version du modèle : {NOUAKCHOTT_ENGINE_VERSION}.</li>
            </ul>
          </details>
        </div>
      </section>
    </div>
  )
}
