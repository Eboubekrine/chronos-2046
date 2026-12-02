'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Eyebrow } from '@/components/chronos/primitives'
import { progressActions, useProgress, type Capsule } from '@/lib/progress'
import { useReducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

type Phase = 'write' | 'seal' | 'transmit' | 'done'

const QUESTIONS = [
  { key: 'problem', label: 'Quel problème voulez-vous résoudre ?', placeholder: "Ex. : l'accès à l'eau potable dans les villages du Sahel" },
  { key: 'innovation', label: 'Quelle innovation imaginez-vous ?', placeholder: "Ex. : des tours qui récoltent l'humidité de l'air la nuit" },
  { key: 'action', label: "Quelle action pouvez-vous mener dès aujourd'hui ?", placeholder: 'Ex. : créer un club scientifique dans mon lycée' },
] as const

export function TimeCapsule() {
  const { capsule } = useProgress()
  const reduced = useReducedMotion()
  const [phase, setPhase] = useState<Phase>('write')
  const [form, setForm] = useState({ problem: '', innovation: '', action: '', signature: '' })
  const [error, setError] = useState('')
  const [composing, setComposing] = useState(false)
  const shown: Capsule | null = phase === 'done' || (phase === 'write' && !composing) ? capsule : null

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.problem.trim() || !form.innovation.trim() || !form.action.trim()) {
      setError('Merci de répondre aux trois questions avant de sceller votre capsule.')
      return
    }
    setError('')
    const c: Capsule = {
      code: `CHR-${Math.random().toString(36).slice(2, 6).toUpperCase()}-2046`,
      problem: form.problem.trim().slice(0, 280),
      innovation: form.innovation.trim().slice(0, 280),
      action: form.action.trim().slice(0, 280),
      signature: form.signature.trim().slice(0, 60) || 'Explorateur·rice anonyme',
      sealedAt: new Date().toISOString(),
    }
    setPhase('seal')
    setTimeout(() => setPhase('transmit'), reduced ? 0 : 1600)
    setTimeout(() => {
      progressActions.sealCapsule(c)
      setComposing(false)
      setPhase('done')
    }, reduced ? 0 : 4200)
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-24 md:px-8">
      <section className="pt-12 text-center md:pt-16">
        <Eyebrow className="justify-center">Salle 09 · Capsule temporelle</Eyebrow>
        <h1 className="mx-auto mt-4 max-w-4xl font-display text-5xl font-bold leading-[0.95] tracking-tight text-balance md:text-8xl">
          Écrivez à <span className="text-cyan">2046</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-mist">
          Votre message sera scellé et transmis à travers le flux temporel. Dans vingt ans, quelqu&apos;un le lira.
        </p>
      </section>

      <div className="relative mt-14">
        {shown ? (
          <Confirmation capsule={shown} onNew={() => {
              setForm({ problem: '', innovation: '', action: '', signature: '' })
              setComposing(true)
              setPhase('write')
            }}
          />
        ) : phase === 'write' ? (
          <form onSubmit={submit} className="mx-auto max-w-2xl space-y-10" noValidate>
            {QUESTIONS.map((q, i) => (
              <div key={q.key}>
                <label htmlFor={q.key} className="flex items-baseline gap-4">
                  <span className="font-mono text-sm text-cyan">0{i + 1}</span>
                  <span className="font-display text-2xl font-bold md:text-3xl">{q.label}</span>
                </label>
                <textarea
                  id={q.key}
                  required
                  rows={3}
                  maxLength={280}
                  value={form[q.key]}
                  onChange={(e) => setForm({ ...form, [q.key]: e.target.value })}
                  placeholder={q.placeholder}
                  className="mt-4 w-full resize-none border-0 border-b border-white/20 bg-transparent py-3 text-lg leading-relaxed placeholder:text-mist/60 focus:border-cyan focus:outline-none"
                />
                <p className="text-right font-mono text-[10px] text-mist">{form[q.key].length}/280</p>
              </div>
            ))}
            <div>
              <label htmlFor="signature" className="font-mono text-xs uppercase tracking-widest text-mist">
                Signature (facultatif)
              </label>
              <input
                id="signature"
                maxLength={60}
                value={form.signature}
                onChange={(e) => setForm({ ...form, signature: e.target.value })}
                placeholder="Prénom, ville"
                className="mt-2 w-full border border-white/15 bg-deep px-4 py-3 focus:border-cyan focus:outline-none"
              />
            </div>
            {error && (
              <p role="alert" className="border-l-2 border-anomaly pl-4 text-sm text-anomaly">
                {error}
              </p>
            )}
            <button type="submit" className="w-full bg-cyan px-6 py-4 font-display text-sm font-bold uppercase tracking-[0.2em] text-void hover:bg-ink">
              Sceller la capsule
            </button>
            <p className="text-center text-xs text-mist">Votre message reste sur cet appareil. Aucun compte n&apos;est nécessaire.</p>
          </form>
        ) : (
          <Transmission phase={phase} />
        )}
      </div>
    </div>
  )
}

function Transmission({ phase }: { phase: Phase }) {
  const sealing = phase === 'seal'
  return (
    <div className="flex flex-col items-center py-10" role="status" aria-live="polite">
      <svg viewBox="0 0 300 400" className="h-[50dvh] max-h-[460px] w-auto" aria-hidden="true">
        <defs>
          <linearGradient id="beam" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#54E6E7" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#54E6E7" stopOpacity="0" />
          </linearGradient>
        </defs>
        {!sealing && <rect x="135" y="0" width="30" height="300" fill="url(#beam)" className="animate-pulse-soft" />}
        <g
          style={{
            transform: sealing ? 'translateY(0)' : 'translateY(-260px) scale(0.3)',
            transformOrigin: '150px 300px',
            transition: 'transform 2.4s cubic-bezier(.6,0,.4,1) 0.2s',
            opacity: sealing ? 1 : 0.2,
          }}
        >
          <rect x="105" y="220" width="90" height="140" rx="45" fill="#101B2B" stroke="#E9C77B" strokeWidth="2" />
          <line x1="105" y1="290" x2="195" y2="290" stroke="#E9C77B" strokeDasharray={sealing ? '0' : '90'} />
          <circle cx="150" cy="290" r="10" fill={sealing ? '#E9C77B' : '#54E6E7'} style={{ transition: 'fill 0.6s' }} />
        </g>
        {[0, 1, 2].map((i) => (
          <ellipse key={i} cx="150" cy="300" rx={60 + i * 30} ry={12 + i * 5} fill="none" stroke="#54E6E7" strokeOpacity={0.5 - i * 0.12} className="animate-pulse-soft" />
        ))}
      </svg>
      <p className="mt-6 font-mono text-sm uppercase tracking-[0.3em] text-cyan">
        {sealing ? 'Scellement de la capsule…' : 'Transmission vers 2046…'}
      </p>
    </div>
  )
}

function Confirmation({ capsule, onNew }: { capsule: Capsule; onNew: () => void }) {
  const date = new Date(capsule.sealedAt)
  const open = new Date(date)
  open.setFullYear(2046)
  const fmt = (d: Date) => d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })
  return (
    <div className="mx-auto max-w-3xl animate-enter">
      <div className="relative overflow-hidden border border-gold/40 bg-deep p-8 md:p-12">
        <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full border border-gold/20" aria-hidden="true" />
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-hope">✓ Capsule transmise</p>
          <p className="font-mono text-xs text-mist">{capsule.code}</p>
        </div>
        <h2 className="mt-6 font-display text-4xl font-bold leading-tight md:text-5xl">
          Message reçu par <span className="text-gold">l&apos;humanité de 2046</span>.
        </h2>
        <dl className="mt-10 space-y-8">
          {[
            ['Le problème à résoudre', capsule.problem],
            ["L'innovation imaginée", capsule.innovation],
            ["L'action d'aujourd'hui", capsule.action],
          ].map(([k, v]) => (
            <div key={k} className="border-l border-gold/40 pl-5">
              <dt className="font-mono text-[11px] uppercase tracking-widest text-gold">{k}</dt>
              <dd className="mt-2 text-lg leading-relaxed">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-10 flex flex-wrap justify-between gap-4 border-t border-white/10 pt-6 font-mono text-xs text-mist">
          <span>Signé : {capsule.signature}</span>
          <span>
            Scellée le {fmt(date)} · Ouverture le {fmt(open)}
          </span>
        </div>
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link href="/passeport" className="bg-gold px-6 py-3 font-mono text-xs uppercase tracking-widest text-void hover:bg-ink">
          Voir mon passeport
        </Link>
        <button type="button" onClick={onNew} className={cn('border border-white/20 px-6 py-3 font-mono text-xs uppercase tracking-widest hover:border-cyan hover:text-cyan')}>
          Écrire une nouvelle capsule
        </button>
      </div>
    </div>
  )
}
