'use client'

import { useId } from 'react'
import { presentationOrder, type DecisionAnswer, type DecisionChallenge } from '@/lib/challenges'
import { ItemStatus, RadioChoice, type TypeProps } from './parts'

/** Décision responsable : une option ET la valeur qui la justifie, deux groupes de choix nommés. */
export function DecisionUI({ challenge, answer, onChange, feedback, locked, accent }: TypeProps<DecisionChallenge, DecisionAnswer>) {
  const base = useId()
  const order = presentationOrder(challenge)
  const optionsLabel = `${base}-options`
  const criteriaLabel = `${base}-criteria`
  return (
    <div className="space-y-8">
      <p className="border-l-2 border-gold bg-void/70 px-4 py-3 text-sm leading-relaxed text-mist">
        Le Conseil examine un contexte, pas une vérité universelle. Les conséquences affichées expliquent pourquoi plusieurs réponses peuvent être défendables.
      </p>
      <div>
        <p id={optionsLabel} className="font-mono text-xs uppercase tracking-[0.2em]" style={{ color: accent }}>
          1 · Ton choix
        </p>
        <div role="radiogroup" aria-labelledby={optionsLabel} className="mt-3 space-y-2">
          {(order.options ?? []).map((id) => {
            const o = challenge.options.find((x) => x.id === id)
            if (!o) return null
            const fb = feedback[id]
            return (
              <div key={id}>
                <RadioChoice
                  name={`${base}-option`}
                  value={id}
                  checked={answer.optionId === id}
                  disabled={locked}
                  accent={accent}
                  onSelect={() => onChange({ ...answer, optionId: id })}
                >
                  <span className="text-base leading-snug">{o.text}</span>
                </RadioChoice>
                {fb && (
                  <div className="mt-2 pl-1">
                    <ItemStatus ok={fb.ok} okText="Choix justifié" koText="À reconsidérer" />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
      <div>
        <p id={criteriaLabel} className="font-mono text-xs uppercase tracking-[0.2em]" style={{ color: accent }}>
          2 · La valeur qui le justifie le mieux
        </p>
        <div role="radiogroup" aria-labelledby={criteriaLabel} className="mt-3 grid gap-2 md:grid-cols-3">
          {(order.criteria ?? []).map((id) => {
            const k = challenge.criteria.find((x) => x.id === id)
            if (!k) return null
            return (
              <RadioChoice
                key={id}
                name={`${base}-criterion`}
                value={id}
                checked={answer.criterionId === id}
                disabled={locked}
                accent={accent}
                onSelect={() => onChange({ ...answer, criterionId: id })}
              >
                <span className="text-base leading-snug">{k.text}</span>
              </RadioChoice>
            )
          })}
        </div>
      </div>
    </div>
  )
}
