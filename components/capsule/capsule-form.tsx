'use client'

import type { FormEvent, RefObject } from 'react'
import { Lock } from 'lucide-react'
import { ANONYMOUS, MAX_ANSWER, MAX_SIGNATURE, QUESTIONS, type AnswerKey, type Draft } from './capsule-text'
import { cn } from '@/lib/utils'

const fieldId = (key: string) => `capsule-${key}`

type Props = {
  draft: Draft
  errors: AnswerKey[]
  /** Code de la capsule actuelle si l'on en écrit une nouvelle (elle sera remplacée). */
  replacing: string | null
  headingRef: RefObject<HTMLHeadingElement | null>
  onChange(key: keyof Draft, value: string): void
  onSubmit(): void
  onCancel?: () => void
}

export function CapsuleForm({ draft, errors, replacing, headingRef, onChange, onSubmit, onCancel }: Props) {
  const submit = (e: FormEvent) => {
    e.preventDefault()
    onSubmit()
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-2xl" noValidate aria-labelledby="capsule-ecrire">
      <h2 id="capsule-ecrire" ref={headingRef} tabIndex={-1} className="font-mono text-xs uppercase tracking-[0.25em] text-gold outline-none">
        Écrire ma capsule
      </h2>

      <div className="mt-4 flex gap-3 border border-hope/40 bg-hope/5 p-4 text-sm leading-relaxed">
        <Lock className="mt-0.5 h-5 w-5 shrink-0 text-hope" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-ink">Rien ne quitte cet appareil.</strong>{' '}
          <span className="text-mist">
            Votre capsule est enregistrée uniquement dans le stockage local de ce navigateur. Aucun envoi, aucun compte : pour la garder ailleurs,
            exportez-la vous-même une fois scellée.
          </span>
        </p>
      </div>

      {replacing && (
        <p className="mt-4 border-l-2 border-gold pl-4 text-sm text-ink">
          Sceller une nouvelle capsule remplacera la capsule actuelle ({replacing}). Exportez-la d&apos;abord si vous voulez la conserver.
        </p>
      )}

      <div className="mt-10 space-y-10">
        {QUESTIONS.map((q, i) => {
          const id = fieldId(q.key)
          const value = draft[q.key]
          const invalid = errors.includes(q.key)
          return (
            <div key={q.key}>
              <label htmlFor={id} className="flex items-baseline gap-4">
                <span className="font-mono text-sm text-cyan" aria-hidden="true">
                  0{i + 1}
                </span>
                <span className="font-display text-2xl font-bold md:text-3xl">{q.label}</span>
              </label>
              <textarea
                id={id}
                name={q.key}
                rows={4}
                maxLength={MAX_ANSWER}
                required
                aria-invalid={invalid || undefined}
                aria-describedby={`${id}-aide${invalid ? ` ${id}-erreur` : ''}`}
                autoComplete="off"
                value={value}
                onChange={(e) => onChange(q.key, e.target.value)}
                className={cn(
                  'mt-4 min-h-28 w-full resize-y border bg-deep/60 px-4 py-3 text-lg leading-relaxed focus:border-cyan',
                  invalid ? 'border-anomaly' : 'border-mist/60',
                )}
              />
              <div className="mt-2 flex items-start justify-between gap-4 text-xs text-mist">
                <p id={`${id}-aide`}>
                  Obligatoire, {MAX_ANSWER} caractères au maximum. Exemple : {q.example}.
                </p>
                <p aria-hidden="true" className="shrink-0 font-mono tabular-nums">
                  {value.length}/{MAX_ANSWER}
                </p>
              </div>
              {invalid && (
                <p id={`${id}-erreur`} className="mt-2 border-l-2 border-anomaly pl-3 text-sm text-anomaly">
                  Erreur : cette réponse est obligatoire pour sceller la capsule.
                </p>
              )}
            </div>
          )
        })}

        <div>
          <label htmlFor={fieldId('signature')} className="font-mono text-xs uppercase tracking-widest text-mist">
            Signature (facultatif)
          </label>
          <input
            id={fieldId('signature')}
            name="signature"
            maxLength={MAX_SIGNATURE}
            autoComplete="off"
            aria-describedby={`${fieldId('signature')}-aide`}
            value={draft.signature}
            onChange={(e) => onChange('signature', e.target.value)}
            className="mt-2 min-h-11 w-full border border-mist/60 bg-deep/60 px-4 py-3 focus:border-cyan"
          />
          <p id={`${fieldId('signature')}-aide`} className="mt-2 text-xs text-mist">
            {MAX_SIGNATURE} caractères au maximum, par exemple un prénom et une ville. Sans signature : « {ANONYMOUS} ». La signature figure dans
            l&apos;export : n&apos;y mettez rien de sensible.
          </p>
        </div>
      </div>

      <div className="mt-12 flex flex-col gap-4 sm:flex-row">
        <button
          type="submit"
          className="min-h-12 flex-1 bg-cyan px-6 py-4 font-display text-sm font-bold uppercase tracking-[0.2em] text-void hover:bg-ink"
        >
          Sceller la capsule
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="min-h-12 border border-white/20 px-6 py-4 font-mono text-xs uppercase tracking-widest hover:border-cyan hover:text-cyan"
          >
            Annuler, garder ma capsule
          </button>
        )}
      </div>
    </form>
  )
}
