/**
 * Moteur de la mission « Construire Nouakchott 2046 » (Future Lab, docs/NOUAKCHOTT-MISSION.md).
 *
 * AVERTISSEMENT : FICTION PEDAGOGIQUE. Les coefficients, seuils et synergies ci-dessous sont des
 * hypotheses volontairement simplifiees pour illustrer des arbitrages d'amenagement urbain. Ils ne
 * proviennent d'aucune donnee scientifique, ne decrivent pas la ville reelle et ne constituent en
 * aucun cas une prevision.
 *
 * Proprietes garanties : module pur et deterministe (aucun alea, aucune horloge, aucun acces reseau
 * ni React), entree jamais modifiee, memes entrees => memes sorties, chaque dimension bornee a 0-100,
 * AUCUN score global : le plan se lit dimension par dimension. Un plan n'est valide que si chaque
 * allocation est un entier de 0 a 100 et que la somme vaut exactement 100.
 */

/** Version du modele. A incrementer a chaque changement de coefficient, de seuil ou de texte. */
export const NOUAKCHOTT_ENGINE_VERSION = '1.0.0'

/** Budget virtuel : la somme des allocations vaut exactement ce nombre pour etre valide. */
export const PLAN_BUDGET = 100

export const INVESTMENT_KEYS = ['solaire', 'transports', 'cotiere', 'eau', 'recyclage', 'numerique'] as const
export type InvestmentKey = (typeof INVESTMENT_KEYS)[number]
export type Plan = Record<InvestmentKey, number>

export const INVESTMENT_LABELS: Record<InvestmentKey, string> = {
  solaire: 'Énergie solaire',
  transports: 'Transports publics',
  cotiere: 'Protection côtière',
  eau: "Gestion de l'eau",
  recyclage: 'Recyclage',
  numerique: 'Éducation numérique',
}

/** Une phrase par investissement : ce que le point finance dans la fiction. */
export const INVESTMENT_HINTS: Record<InvestmentKey, string> = {
  solaire: 'Centrales et toits solaires pour une ville très ensoleillée.',
  transports: 'Bus rapides et lignes reliant les quartiers périphériques au centre.',
  cotiere: 'Cordon dunaire restauré, digues et drainage contre la mer.',
  eau: 'Réseau, stockage, dessalement et assainissement.',
  recyclage: 'Collecte, tri et valorisation des déchets.',
  numerique: 'Écoles connectées, formation des jeunes et des enseignants.',
}

export const DIMENSION_KEYS = ['durabilite', 'economie', 'qualite', 'inclusion', 'resilience'] as const
export type DimensionKey = (typeof DIMENSION_KEYS)[number]

export const DIMENSION_LABELS: Record<DimensionKey, string> = {
  durabilite: 'Durabilité',
  economie: 'Économie',
  qualite: 'Qualité de vie',
  inclusion: 'Inclusion sociale',
  resilience: 'Résilience climatique',
}

export type Result<T> = { ok: true; value: T } | { ok: false; errors: string[] }

export const EMPTY_PLAN: Readonly<Plan> = Object.freeze({ solaire: 0, transports: 0, cotiere: 0, eau: 0, recyclage: 0, numerique: 0 })

export const PLAN_PRESETS: readonly { id: string; name: string; description: string; plan: Readonly<Plan> }[] = [
  {
    id: 'digue',
    name: 'Tout pour la digue',
    description: 'Tout le budget contre la mer : la ville est protégée, mais rien d’autre ne progresse.',
    plan: { solaire: 0, transports: 0, cotiere: 100, eau: 0, recyclage: 0, numerique: 0 },
  },
  {
    id: 'equilibre',
    name: 'Plan équilibré',
    description: 'Une protection suffisante contre la mer et un peu de chaque investissement.',
    plan: { solaire: 15, transports: 15, cotiere: 25, eau: 20, recyclage: 10, numerique: 15 },
  },
  {
    id: 'connectee',
    name: 'Ville connectée',
    description: 'Transports et écoles d’abord, sans protection côtière.',
    plan: { solaire: 15, transports: 35, cotiere: 0, eau: 10, recyclage: 5, numerique: 35 },
  },
  {
    id: 'oasis',
    name: 'Oasis solaire',
    description: 'Le soleil alimente le dessalement ; la côte reste peu protégée.',
    plan: { solaire: 40, transports: 5, cotiere: 10, eau: 35, recyclage: 10, numerique: 0 },
  },
]

/* ------------------------------------------------------------------ */
/* Hypotheses (FICTION) : coefficients, rendements, seuils, synergies */
/* ------------------------------------------------------------------ */

/** Niveau de depart de chaque dimension (aucun point investi). */
export const BASE_LEVEL = 15

/**
 * Rendements decroissants : les 25 premiers points comptent pleinement, les 25 suivants a moitie,
 * au-dela de 50 au quart. effective(100) = 50 : doubler la mise ne double jamais l'effet.
 */
export const RETURN_STEPS = { full: 25, half: 50 } as const
export function effectivePoints(x: number): number {
  const a = Math.min(x, RETURN_STEPS.full)
  const b = Math.max(0, Math.min(x, RETURN_STEPS.half) - RETURN_STEPS.full)
  const c = Math.max(0, x - RETURN_STEPS.half)
  return a + b * 0.5 + c * 0.25
}

/** Points de dimension gagnes par point effectif investi. Hypotheses pedagogiques, pas des mesures. */
export const COEFFICIENTS: Readonly<Record<InvestmentKey, Readonly<Record<DimensionKey, number>>>> = {
  solaire: { durabilite: 1.0, economie: 0.6, qualite: 0.3, inclusion: 0.2, resilience: 0.3 },
  transports: { durabilite: 0.6, economie: 0.8, qualite: 0.8, inclusion: 0.8, resilience: 0.1 },
  cotiere: { durabilite: 0.2, economie: 0.1, qualite: 0.2, inclusion: 0.2, resilience: 1.6 },
  eau: { durabilite: 0.5, economie: 0.3, qualite: 0.8, inclusion: 0.6, resilience: 0.6 },
  recyclage: { durabilite: 0.9, economie: 0.4, qualite: 0.5, inclusion: 0.3, resilience: 0.2 },
  numerique: { durabilite: 0.2, economie: 0.9, qualite: 0.4, inclusion: 1.0, resilience: 0.1 },
}

/** Synergies : le bonus depend du plus petit des deux investissements, plafonne a `cap` points. */
export const SYNERGIES = [
  {
    id: 'solaire-eau',
    pair: ['solaire', 'eau'] as const,
    cap: 25,
    bonus: { qualite: 0.4, resilience: 0.3 } as Partial<Record<DimensionKey, number>>,
    text: "L'énergie solaire alimente le pompage et le dessalement : l'eau devient plus sûre et moins chère à produire.",
  },
  {
    id: 'transports-numerique',
    pair: ['transports', 'numerique'] as const,
    cap: 25,
    bonus: { inclusion: 0.5, economie: 0.4 } as Partial<Record<DimensionKey, number>>,
    text: 'Les bus relient les quartiers périphériques aux écoles connectées et aux emplois : se former mène plus facilement à travailler.',
  },
] as const

/** Seuils : en dessous, un risque plafonne une dimension et une note visible est produite. */
export const THRESHOLDS = {
  /** Protection cotiere minimale : en dessous, risque de submersion et resilience plafonnee. */
  coastalMin: 15,
  coastalCap: 35,
  /** Protection jugee suffisante dans la fiction. */
  coastalGood: 25,
  /** Gestion de l'eau minimale : en dessous, penuries et qualite de vie plafonnee. */
  waterMin: 10,
  waterCap: 50,
  /** Au-dela, la digue capte le budget sans rendement economique a court terme. */
  coastalHeavy: 50,
} as const

/** Degats attendus des inondations (points retires) quand la protection cotiere est sous le seuil. */
export const FLOOD_DAMAGE: Readonly<Partial<Record<DimensionKey, number>>> = { economie: 8, qualite: 6 }

export const ASSUMPTIONS: readonly string[] = [
  'Simulation pédagogique fictive : les coefficients sont des hypothèses simplifiées, pas des données scientifiques ni une prévision.',
  `Chaque dimension part de ${BASE_LEVEL} et gagne des points selon les investissements, avec des rendements décroissants au-delà de 25 puis de 50 points.`,
  `Sous ${THRESHOLDS.coastalMin} points de protection côtière, la résilience est plafonnée à ${THRESHOLDS.coastalCap} : la ville reste exposée à la submersion.`,
  `Sous ${THRESHOLDS.waterMin} points de gestion de l'eau, la qualité de vie est plafonnée à ${THRESHOLDS.waterCap} : les pénuries pèsent sur le quotidien.`,
  `Sous ce même seuil, les inondations coûtent ${FLOOD_DAMAGE.economie} points d'économie et ${FLOOD_DAMAGE.qualite} points de qualité de vie (dégâts, routes coupées).`,
  'Deux synergies : solaire + eau (dessalement), transports + éducation numérique (accès aux écoles et aux emplois).',
  'Chaque dimension est bornée entre 0 et 100. Il n’existe volontairement aucun score global.',
  'Le climat, la démographie, les coûts réels, la gouvernance et les imprévus ne sont pas modélisés.',
]

/* ------------------------------------------------------------------ */
/* Validation a la frontiere du moteur                                 */
/* ------------------------------------------------------------------ */

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

function describeValue(v: unknown): string {
  if (typeof v === 'number') return Number.isNaN(v) ? 'NaN' : !Number.isFinite(v) ? (v > 0 ? 'Infinity' : '-Infinity') : String(v)
  if (typeof v === 'string') return `« ${v.slice(0, 20)} »`
  return v === null ? 'null' : typeof v
}

/** Somme des allocations connues et numeriques (aide a l'affichage du budget restant). */
export function planTotal(p: Readonly<Plan>): number {
  return INVESTMENT_KEYS.reduce((s, k) => s + (Number.isFinite(p[k]) ? p[k] : 0), 0)
}

/**
 * Valide un plan : les six cles exactement, entiers de 0 a 100, somme egale a 100.
 * Renvoie une copie figee ; l'argument n'est jamais modifie. Messages d'erreur en francais.
 */
export function validatePlan(input: unknown): Result<Plan> {
  if (!isRecord(input)) return { ok: false, errors: ['Le plan doit associer chaque investissement à un nombre de points.'] }
  const errors: string[] = []
  const known = INVESTMENT_KEYS as readonly string[]
  for (const k of Object.keys(input)) {
    if (!known.includes(k)) errors.push(`Investissement inconnu : « ${k.slice(0, 30)} ».`)
  }
  const out = {} as Plan
  let sum = 0
  let numeric = true
  for (const k of INVESTMENT_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(input, k)) {
      errors.push(`Investissement manquant : ${INVESTMENT_LABELS[k]}.`)
      numeric = false
      continue
    }
    const v = input[k]
    if (typeof v !== 'number' || !Number.isFinite(v)) {
      errors.push(`${INVESTMENT_LABELS[k]} : la valeur doit être un nombre fini (reçu : ${describeValue(v)}).`)
      numeric = false
    } else if (!Number.isInteger(v)) {
      errors.push(`${INVESTMENT_LABELS[k]} : la valeur doit être un nombre entier (reçu : ${v}).`)
      numeric = false
    } else if (v < 0 || v > PLAN_BUDGET) {
      errors.push(`${INVESTMENT_LABELS[k]} : la valeur doit être comprise entre 0 et ${PLAN_BUDGET} (reçu : ${v}).`)
      numeric = false
    } else {
      out[k] = v
      sum += v
    }
  }
  if (numeric && sum !== PLAN_BUDGET) {
    errors.push(
      sum < PLAN_BUDGET
        ? `Plan incomplet : il reste ${PLAN_BUDGET - sum} point${PLAN_BUDGET - sum > 1 ? 's' : ''} à répartir (total ${sum} sur ${PLAN_BUDGET}).`
        : `Budget dépassé : retirez ${sum - PLAN_BUDGET} point${sum - PLAN_BUDGET > 1 ? 's' : ''} (total ${sum} sur ${PLAN_BUDGET}).`,
    )
  }
  return errors.length > 0 ? { ok: false, errors } : { ok: true, value: Object.freeze(out) }
}

/* ------------------------------------------------------------------ */
/* Calcul des consequences                                             */
/* ------------------------------------------------------------------ */

export type Level = 'critique' | 'fragile' | 'correct' | 'solide'

export const LEVEL_TEXT: Record<Level, string> = { critique: 'Critique', fragile: 'Fragile', correct: 'Correct', solide: 'Solide' }

export function levelFor(value: number): Level {
  return value >= 65 ? 'solide' : value >= 45 ? 'correct' : value >= 25 ? 'fragile' : 'critique'
}

export type Contribution = { key: InvestmentKey; label: string; points: number }

export type DimensionResult = {
  key: DimensionKey
  label: string
  /** Valeur bornee 0-100. */
  value: number
  level: Level
  levelText: string
  /** Contributions des investissements (hors synergies), de la plus forte a la plus faible. */
  contributions: Contribution[]
  /** Bonus de synergie (points). */
  synergy: number
  /** Vrai si un seuil a plafonne la dimension. */
  capped: boolean
  /** « Pourquoi ? » : explication en francais, generee par le moteur. */
  explanation: string
}

export type PlanOutcome = {
  engineVersion: string
  plan: Plan
  /** Exactement cinq dimensions dans l'ordre de DIMENSION_KEYS. Aucun score global. */
  dimensions: DimensionResult[]
  /** Risque de submersion visible (protection cotiere sous le seuil). */
  floodRisk: boolean
  /** Synergies actives (identifiants). */
  synergies: string[]
  /** Deux ou trois notes de compromis, en francais. */
  notes: string[]
}

const clamp100 = (n: number) => Math.max(0, Math.min(100, Math.round(n)))
const round1 = (n: number) => Math.round(n * 10) / 10
const listFr = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} et ${xs[xs.length - 1]}`)
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

/** Libelle precede de son article, pour des phrases correctes (« au détriment de l'économie »). */
const WITH_ARTICLE: Record<DimensionKey, string> = {
  durabilite: 'la durabilité',
  economie: "l'économie",
  qualite: 'la qualité de vie',
  inclusion: "l'inclusion sociale",
  resilience: 'la résilience climatique',
}

/** Investissement avec article (« l'énergie solaire ») et avec « à » contracté (« aux transports publics »). */
const INVESTMENT_THE: Record<InvestmentKey, string> = {
  solaire: "l'énergie solaire",
  transports: 'les transports publics',
  cotiere: 'la protection côtière',
  eau: "la gestion de l'eau",
  recyclage: 'le recyclage',
  numerique: "l'éducation numérique",
}
const INVESTMENT_TO: Record<InvestmentKey, string> = {
  solaire: "à l'énergie solaire",
  transports: 'aux transports publics',
  cotiere: 'à la protection côtière',
  eau: "à la gestion de l'eau",
  recyclage: 'au recyclage',
  numerique: "à l'éducation numérique",
}

const ROLE: Record<DimensionKey, string> = {
  durabilite: 'La durabilité mesure ce que la ville prélève et rejette : énergie, déchets, déplacements.',
  economie: "L'économie suit l'activité et l'emploi que les investissements créent à court terme.",
  qualite: 'La qualité de vie dépend de l’eau, des déplacements quotidiens et d’un environnement sain.',
  inclusion: 'L’inclusion sociale mesure si les quartiers éloignés et les jeunes profitent eux aussi du plan.',
  resilience: 'La résilience climatique mesure la capacité de la ville à encaisser la montée de la mer, les tempêtes et la chaleur.',
}

function computeDimension(key: DimensionKey, p: Plan): DimensionResult {
  const contributions: Contribution[] = INVESTMENT_KEYS.map((k) => ({
    key: k,
    label: INVESTMENT_LABELS[k],
    points: round1(effectivePoints(p[k]) * COEFFICIENTS[k][key]),
  }))
    .filter((c) => c.points > 0)
    .sort((a, b) => b.points - a.points || INVESTMENT_KEYS.indexOf(a.key) - INVESTMENT_KEYS.indexOf(b.key))

  let synergy = 0
  const activeSyn: string[] = []
  for (const s of SYNERGIES) {
    const rate = s.bonus[key]
    if (!rate) continue
    const m = Math.min(p[s.pair[0]], p[s.pair[1]], s.cap)
    if (m > 0) {
      synergy += m * rate
      activeSyn.push(s.text)
    }
  }

  let raw = BASE_LEVEL + contributions.reduce((s, c) => s + c.points, 0) + synergy
  let capped = false
  const parts: string[] = [ROLE[key]]

  const damage = p.cotiere < THRESHOLDS.coastalMin ? (FLOOD_DAMAGE[key] ?? 0) : 0
  raw -= damage

  if (key === 'resilience' && p.cotiere < THRESHOLDS.coastalMin && raw > THRESHOLDS.coastalCap) {
    raw = THRESHOLDS.coastalCap
    capped = true
  }
  if (key === 'qualite' && p.eau < THRESHOLDS.waterMin && raw > THRESHOLDS.waterCap) {
    raw = THRESHOLDS.waterCap
    capped = true
  }
  const value = clamp100(raw)

  const top = contributions.slice(0, 2)
  if (top.length === 0) parts.push('Aucun investissement de ce plan ne la fait progresser : elle reste à son niveau de départ.')
  else parts.push(`Dans ce plan, elle progresse surtout grâce ${listFr(top.map((c) => INVESTMENT_TO[c.key]))}.`)

  if (key === 'resilience') {
    if (p.cotiere < THRESHOLDS.coastalMin)
      parts.push(
        `Avec moins de ${THRESHOLDS.coastalMin} points pour la protection côtière, les quartiers bas restent exposés à la submersion : la résilience ne peut pas dépasser ${THRESHOLDS.coastalCap}, quels que soient les autres choix.`,
      )
    else if (p.cotiere < THRESHOLDS.coastalGood)
      parts.push('La protection côtière existe mais reste partielle : une forte tempête pourrait encore inonder les zones basses.')
    else parts.push('La protection côtière est suffisante pour contenir les tempêtes ordinaires dans ce modèle.')
  }
  if (damage > 0)
    parts.push(`Sans protection côtière suffisante, les inondations régulières coûtent ${damage} points : dégâts, routes coupées, activité interrompue.`)
  if (key === 'qualite' && p.eau < THRESHOLDS.waterMin)
    parts.push(
      `Avec moins de ${THRESHOLDS.waterMin} points pour l'eau, les coupures et les pénuries pèsent sur chaque foyer : la qualité de vie ne peut pas dépasser ${THRESHOLDS.waterCap}.`,
    )
  if (key === 'economie' && p.cotiere >= THRESHOLDS.coastalHeavy)
    parts.push('La digue protège l’avenir mais crée peu d’activité aujourd’hui : chaque point qui y va manque aux secteurs qui créent des emplois.')
  for (const t of activeSyn) parts.push(`Synergie : ${lower(t)}`)
  const saturated = contributions.find((c) => p[c.key] > RETURN_STEPS.half)
  if (saturated)
    parts.push(`Au-delà de ${RETURN_STEPS.half} points, ${INVESTMENT_THE[saturated.key]} rapporte de moins en moins : les rendements sont décroissants.`)

  const level = levelFor(value)
  return {
    key,
    label: DIMENSION_LABELS[key],
    value,
    level,
    levelText: LEVEL_TEXT[level],
    contributions,
    synergy: round1(synergy),
    capped,
    explanation: parts.join(' '),
  }
}

function buildNotes(p: Plan, dims: DimensionResult[], synergies: string[]): string[] {
  const notes: string[] = []
  if (p.cotiere < THRESHOLDS.coastalMin)
    notes.push(
      `Risque de submersion : avec ${p.cotiere} point${p.cotiere > 1 ? 's' : ''} pour la protection côtière, la mer peut envahir les quartiers bas lors des tempêtes. Les autres progrès restent fragiles tant que la côte n'est pas protégée.`,
    )
  if (p.cotiere >= THRESHOLDS.coastalHeavy)
    notes.push(
      'Une digue très coûteuse : la ville est à l’abri de la mer, mais l’économie, l’inclusion et la qualité de vie progressent peu. Protéger ne suffit pas à faire vivre une ville.',
    )
  if (p.eau < THRESHOLDS.waterMin)
    notes.push("Eau négligée : dans une ville entourée de désert, le manque d'eau limite la qualité de vie, quoi qu'on investisse ailleurs.")
  if (p.solaire >= 20 && p.eau < 10)
    notes.push("Synergie manquée : l'énergie solaire pourrait alimenter le dessalement, mais le réseau d'eau n'est pas financé.")
  if (p.transports >= 20 && p.numerique < 10)
    notes.push('Synergie manquée : les bus desservent les quartiers, mais peu d’écoles connectées pour former les jeunes qui les empruntent.')
  if (p.numerique >= 20 && p.transports < 10)
    notes.push('Synergie manquée : les jeunes se forment en ligne, mais sans transports publics les emplois restent hors de portée.')
  if (synergies.length === 2 && p.cotiere >= THRESHOLDS.coastalGood)
    notes.push('Plan diversifié : les deux synergies jouent et la côte est protégée, au prix de rendements plus modestes sur chaque dimension prise seule.')

  const sorted = [...dims].sort((a, b) => b.value - a.value || DIMENSION_KEYS.indexOf(a.key) - DIMENSION_KEYS.indexOf(b.key))
  const best = sorted[0]
  const worst = sorted[sorted.length - 1]
  if (best.value - worst.value >= 15)
    notes.push(
      `Compromis principal : votre plan privilégie ${WITH_ARTICLE[best.key]} (${best.value}/100, ${lower(best.levelText)}) ; ${WITH_ARTICLE[worst.key]} progresse le moins (${worst.value}/100, ${lower(worst.levelText)}).`,
    )
  else notes.push('Aucune dimension ne domine : le plan avance partout, sans excellence nulle part. Un autre plan pourrait faire mieux sur l’une, jamais sur toutes.')

  return notes.slice(0, 3)
}

/**
 * Calcule les consequences d'un plan. Valide d'abord l'entree (somme = 100, entiers 0-100) :
 * un plan invalide ne produit aucun resultat. L'entree n'est jamais modifiee.
 */
export function simulatePlan(input: unknown): Result<PlanOutcome> {
  const v = validatePlan(input)
  if (!v.ok) return v
  const p: Plan = { ...v.value }
  const synergies = SYNERGIES.filter((s) => Math.min(p[s.pair[0]], p[s.pair[1]]) > 0).map((s) => s.id)
  const dimensions = DIMENSION_KEYS.map((k) => computeDimension(k, p))
  return {
    ok: true,
    value: {
      engineVersion: NOUAKCHOTT_ENGINE_VERSION,
      plan: p,
      dimensions,
      floodRisk: p.cotiere < THRESHOLDS.coastalMin,
      synergies,
      notes: buildNotes(p, dimensions, synergies),
    },
  }
}
