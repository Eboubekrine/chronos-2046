// Utilitaires purs de la capsule temporelle (sans React ni stockage) : limites, code, dates, export texte.
// Tout reste local : aucun appel réseau dans ce module.

import type { Capsule } from '@/lib/progress'

/** Longueur maximale d'une réponse (alignée sur la borne de sanitizeCapsule : 500 caractères). */
export const MAX_ANSWER = 500
export const MAX_SIGNATURE = 60
export const ANONYMOUS = 'Explorateur·rice anonyme'
export const OPENING_YEAR = 2046

export const QUESTIONS = [
  {
    key: 'problem',
    label: 'Quel problème voulez-vous résoudre ?',
    example: "l'accès à l'eau potable dans les villages du Sahel",
  },
  {
    key: 'innovation',
    label: 'Quelle innovation imaginez-vous ?',
    example: "des tours qui récoltent l'humidité de l'air la nuit",
  },
  {
    key: 'action',
    label: "Quelle action pouvez-vous mener dès aujourd'hui ?",
    example: 'créer un club scientifique dans mon lycée',
  },
] as const

export type AnswerKey = (typeof QUESTIONS)[number]['key']
export type Draft = Record<AnswerKey | 'signature', string>
export const EMPTY_DRAFT: Draft = { problem: '', innovation: '', action: '', signature: '' }

/** Réponses obligatoires vides (espaces seuls compris) : clés des champs en erreur, dans l'ordre de la page. */
export function missingAnswers(draft: Draft): AnswerKey[] {
  return QUESTIONS.filter((q) => draft[q.key].trim() === '').map((q) => q.key)
}

// Alphabet sans caractères ambigus (0/O, 1/I).
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

/** Code de capsule `CHR-XXXX-2046` (aléa du navigateur ; purement décoratif, jamais un secret). */
export function generateCapsuleCode(): string {
  const bytes = new Uint8Array(4)
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes)
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256)
  }
  const id = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('')
  return `CHR-${id}-${OPENING_YEAR}`
}

export function buildCapsule(draft: Draft, nowIso = new Date().toISOString()): Capsule {
  return {
    code: generateCapsuleCode(),
    problem: draft.problem.trim().slice(0, MAX_ANSWER),
    innovation: draft.innovation.trim().slice(0, MAX_ANSWER),
    action: draft.action.trim().slice(0, MAX_ANSWER),
    signature: draft.signature.trim().slice(0, MAX_SIGNATURE) || ANONYMOUS,
    sealedAt: nowIso,
  }
}

const fmt = new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' })

/** Date lisible en français ; une valeur stockée altérée donne « date inconnue » au lieu de « Invalid Date ». */
export function formatDate(iso: string): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? 'date inconnue' : fmt.format(d)
}

/** Ouverture symbolique : même jour, en 2046. */
export function openingDate(sealedAt: string): string {
  const d = new Date(sealedAt)
  if (Number.isNaN(d.getTime())) return String(OPENING_YEAR)
  d.setUTCFullYear(OPENING_YEAR)
  return fmt.format(d)
}

export const SECTIONS = (c: Capsule) =>
  [
    ['Le problème à résoudre', c.problem],
    ["L'innovation imaginée", c.innovation],
    ["L'action d'aujourd'hui", c.action],
  ] as const

/** Texte brut de l'export (presse-papiers et fichier .txt). */
export function formatCapsuleText(c: Capsule): string {
  const lines = [
    'CAPSULE TEMPORELLE · CHRONOS 2046',
    `Code : ${c.code}`,
    `Scellée le ${formatDate(c.sealedAt)} · à rouvrir symboliquement le ${openingDate(c.sealedAt)}`,
    `Signée : ${c.signature}`,
    '',
  ]
  for (const [title, text] of SECTIONS(c)) lines.push(title.toUpperCase(), text, '')
  lines.push(
    'Cette capsule a été écrite et enregistrée uniquement sur votre appareil. Le musée ne l’a transmise à personne : ce fichier est votre exemplaire.',
  )
  return lines.join('\n')
}

/** Nom de fichier sûr, même si le code stocké a été altéré. */
export function exportFileName(c: Capsule): string {
  const safe = c.code.replace(/[^A-Za-z0-9-]/g, '').slice(0, 24) || 'capsule'
  return `capsule-${safe}.txt`
}
