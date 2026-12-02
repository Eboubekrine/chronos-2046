'use client'

import { useId } from 'react'
import { presentationOrder, type InnovationAnswer, type InnovationChallenge } from '@/lib/challenges'
import { ItemStatus, type TypeProps } from './parts'

/**
 * Comment ça marche ? Chaque élément se lit comme le début d'une phrase ; on choisit sa suite (le rôle).
 * Un rôle ne relie qu'un seul élément : ceux déjà pris sont indiqués et désactivés dans les autres listes.
 */
export function InnovationUI({ challenge, answer, onChange, feedback, locked, accent, announce }: TypeProps<InnovationChallenge, InnovationAnswer>) {
  const base = useId()
  const order = presentationOrder(challenge)
  const roleText = (id: string) => challenge.roles.find((r) => r.id === id)?.text ?? ''
  const used = new Map(Object.entries(answer).map(([comp, role]) => [role, comp]))

  const choose = (compId: string, roleId: string) => {
    const next: InnovationAnswer = { ...answer }
    if (roleId) next[compId] = roleId
    else delete next[compId]
    onChange(next)
    announce(roleId ? `Élément relié à : ${roleText(roleId)}.` : 'Association retirée.')
  }

  return (
    <div>
      <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.24em] text-mist">Mécanisme désassemblé · reconnecte les fonctions</p>
      <ul className="space-y-3">
      {(order.components ?? []).map((cid, i) => {
        const comp = challenge.components.find((c) => c.id === cid)
        if (!comp) return null
        const fb = feedback[cid]
        const chosen = answer[cid] ?? ''
        const selectId = `${base}-${cid}`
        return (
          <li key={cid} className="bg-void/70 p-4 md:p-5">
            <p className="font-mono text-[11px] uppercase tracking-widest text-mist">Élément {i + 1} sur {challenge.components.length}</p>
            <div className="mt-2 grid items-center gap-3 md:grid-cols-[1fr_auto_1.4fr]">
              <label htmlFor={selectId} className="text-lg leading-snug">
                {comp.text}
                <span className="sr-only"> : choisis son rôle</span>
              </label>
              <span
                aria-hidden="true"
                className="hidden h-px w-10 transition-all duration-500 md:block"
                style={{ background: chosen ? accent : 'rgba(148,163,184,0.4)', boxShadow: chosen ? `0 0 10px ${accent}` : 'none' }}
              />
              <select
                id={selectId}
                value={chosen}
                disabled={locked}
                onChange={(e) => choose(cid, e.target.value)}
                className="min-h-12 w-full border bg-deep px-3 py-2 text-base text-ink"
                style={{ borderColor: chosen ? accent : 'rgba(148,163,184,0.5)' }}
              >
                <option value="">Choisir un rôle…</option>
                {(order.roles ?? []).map((rid) => {
                  const takenBy = used.get(rid)
                  const taken = takenBy !== undefined && takenBy !== cid
                  return (
                    <option key={rid} value={rid} disabled={taken}>
                      {roleText(rid)}
                      {taken ? ' (déjà relié)' : ''}
                    </option>
                  )
                })}
              </select>
            </div>
            {fb && <ItemStatus className="mt-3" ok={fb.ok} okText="Bien relié" koText="À revoir" />}
          </li>
        )
      })}
      </ul>
    </div>
  )
}
