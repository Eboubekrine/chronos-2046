'use client'

import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { Check, Lightbulb } from 'lucide-react'
import { LEVER_LABELS, type Alloc } from '@/lib/future-engine'
import { LAB_MISSIONS, bestLeverFor, evaluateMission, labMissionsStore, parseDone, type CriterionStatus, type LabMission } from '@/components/lab/lab-missions'
import { useReducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan'

/** Part de la cible atteinte pour l'ensemble des critères (0 à 1) : sert à la jauge globale de la mission. */
const progressOf = (criteria: readonly CriterionStatus[]) => criteria.reduce((s, c) => s + Math.min(1, c.value / c.min), 0) / Math.max(criteria.length, 1)

/** Jauge d'un critère : remplissage jusqu'à la valeur, repère à la cible. Le texte équivalent reste pour les lecteurs d'écran. */
function CriterionGauge({ c, reduced }: { c: CriterionStatus; reduced: boolean }) {
  return (
    <li className="min-w-0">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className={c.met ? 'text-ink' : 'text-mist'}>{c.label}</span>
        <span aria-hidden="true" className="flex h-4 w-4 items-center justify-center">
          {c.met && <Check className="h-4 w-4 text-hope" />}
        </span>
      </div>
      <div className="relative mt-1.5 h-1.5 bg-white/10" aria-hidden="true">
        <div
          className={cn('h-full', reduced ? '' : 'transition-[width] duration-500')}
          style={{ width: `${c.value}%`, background: c.met ? '#50C99A' : '#E9C77B' }}
        />
        <span className="absolute -bottom-1 -top-1 w-0.5 bg-ink" style={{ left: `${c.min}%` }} />
      </div>
      <span className="sr-only">
        {c.met ? 'Atteint' : 'Pas encore'} : {c.value} sur {c.min} attendus.
      </span>
    </li>
  )
}

/**
 * Missions du laboratoire : quatre défis calculés par le moteur à partir de la répartition courante, validés
 * automatiquement dès que le budget est entièrement réparti ET que tous les critères sont atteints (plus de bouton
 * « vérifier »). Distinctes de la mission globale du musée : leur réussite vit sous une clé locale dédiée et
 * n'alimente jamais la progression du musée. Les annonces passent par `onAnnounce` pour ne garder qu'une seule
 * région role="status" dans la page.
 */
export function LabMissionsPanel({ alloc, onAnnounce }: { alloc: Alloc; onAnnounce: (text: string) => void }) {
  const reduced = useReducedMotion()
  const raw = useSyncExternalStore(labMissionsStore.subscribe, labMissionsStore.getSnapshot, labMissionsStore.getServerSnapshot)
  const done = useMemo(() => parseDone(raw), [raw])
  const evaluations = useMemo(() => LAB_MISSIONS.map((m) => ({ m, ev: evaluateMission(m, alloc) })), [alloc])
  const announced = useRef(new Set<string>())

  // Validation automatique : écrit la réussite (clé dédiée) et l'annonce une seule fois par mission et par session.
  useEffect(() => {
    for (const { m, ev } of evaluations) {
      if (!ev.met) {
        announced.current.delete(m.id)
        continue
      }
      if (!done.includes(m.id)) labMissionsStore.markDone(m.id)
      if (!announced.current.has(m.id)) {
        announced.current.add(m.id)
        onAnnounce(`Mission « ${m.title} » réussie.`)
      }
    }
  }, [evaluations, done, onAnnounce])

  return (
    <section aria-labelledby="lab-missions" className="mt-16 border-t border-white/10 pt-12">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <h2 id="lab-missions" className="font-display text-3xl font-bold md:text-4xl">
            Missions du laboratoire
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-mist">Facultatives. Réglez vos leviers : une mission se valide toute seule.</p>
        </div>
        <p className="flex items-center gap-2" role="img" aria-label={`${done.length} missions réussies sur ${LAB_MISSIONS.length}`}>
          {LAB_MISSIONS.map((m) => (
            <span key={m.id} aria-hidden="true" className="h-3 w-3 rotate-45 border" style={{ borderColor: '#50C99A', background: done.includes(m.id) ? '#50C99A' : 'transparent' }} />
          ))}
        </p>
      </div>

      <ul className="mt-6 grid list-none gap-4 p-0 md:grid-cols-2">
        {evaluations.map(({ m, ev }) => (
          <MissionCard key={m.id} mission={m} ev={ev} isDone={done.includes(m.id)} reduced={reduced} />
        ))}
      </ul>
    </section>
  )
}

function MissionCard({ mission: m, ev, isDone, reduced }: { mission: LabMission; ev: ReturnType<typeof evaluateMission>; isDone: boolean; reduced: boolean }) {
  const pct = Math.round(progressOf(ev.criteria) * 100)
  const failing = ev.criteria.find((c) => !c.met)
  const lever = failing ? LEVER_LABELS[bestLeverFor(failing.indicator).lever] : null
  // Une seule ligne de retour, discrète : la piste la plus utile, ou la raison du blocage.
  const feedback = ev.met
    ? m.success
    : !ev.complete
      ? 'Répartissez tout le budget : la mission se valide à 100 unités placées.'
      : failing
        ? `Piste : ${failing.label} progresse surtout avec ${lever}.`
        : ''
  return (
    <li
      data-mission={m.id}
      data-state={ev.met ? 'met' : isDone ? 'done' : 'open'}
      className={cn('flex min-w-0 flex-col border bg-void/80 p-4 transition-colors sm:p-5', isDone || ev.met ? 'border-hope/50' : 'border-white/10')}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-xl font-bold">{m.title}</h3>
        {isDone && (
          <span className="font-semibold inline-flex shrink-0 items-center gap-1.5 border border-hope/50 px-2 py-0.5 text-xs uppercase tracking-wider text-hope">
            <Check className="h-3.5 w-3.5" aria-hidden="true" /> Réussie
          </span>
        )}
      </div>
      <p className="mt-2 text-sm leading-relaxed text-mist">{m.statement}</p>

      <div className="mt-4 h-1 bg-white/10" aria-hidden="true">
        <div className={cn('h-full bg-hope', reduced ? '' : 'transition-[width] duration-500')} style={{ width: `${ev.met ? 100 : pct}%` }} />
      </div>
      <ul className="mt-4 list-none space-y-3 p-0" aria-label={`Objectifs : ${m.title}`}>
        {ev.criteria.map((c) => (
          <CriterionGauge key={c.indicator} c={c} reduced={reduced} />
        ))}
      </ul>

      <details className="group mt-3">
        <summary className={cn('flex min-h-11 cursor-pointer items-center gap-2 py-2 text-xs text-mist hover:text-ink', focusRing)}>
          <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
          Indice
        </summary>
        <p className="pb-2 text-sm leading-relaxed text-mist">{m.hint}</p>
      </details>

      <p className={cn('mt-auto min-h-5 pt-2 text-sm leading-relaxed', ev.met ? 'text-hope' : 'text-mist')} data-feedback={m.id}>
        {feedback}
      </p>
    </li>
  )
}
