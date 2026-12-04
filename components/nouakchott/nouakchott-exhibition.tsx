import Link from 'next/link'
import { Eyebrow, StatusBadge } from '@/components/chronos/primitives'
import {
  FUTURE_LABEL,
  FUTURE_SUBTITLE,
  NK_CONSULTED,
  NK_THEMES,
  type NkFact,
  type NkFuture,
  type NkSource,
  type NkTheme,
} from '@/lib/nouakchott-data'
import { cn } from '@/lib/utils'
import { FutureChoiceProvider, GlobalFutureControl, ThemeFutures } from './future-choice'
import { CoastSection } from './coast-section'

/**
 * Exposition « Les villes de demain » (étude de cas : Nouakchott) : composant SERVEUR. Faits, fictions et leviers sont tous
 * dans le HTML initial ; seules les commandes de choix du futur demandent JavaScript.
 */

const dateFr = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

const FUTURE_STYLE = {
  preoccupant: { glyph: '▼', text: 'text-anomaly', bar: 'bg-anomaly' },
  resilient: { glyph: '▲', text: 'text-hope', bar: 'bg-hope' },
} as const

function SourceItem({ source }: { source: NkSource }) {
  return (
    <li className="flex min-h-11 flex-col justify-center py-1">
      <a
        href={source.url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm leading-snug text-cyan underline underline-offset-4 hover:text-ink"
      >
        {source.label}
        <span className="sr-only"> (s’ouvre dans un nouvel onglet)</span>
      </a>
      <span className="font-mono text-xs text-mist">
        Consultée le {dateFr(source.consultedOn)}
        {source.verification === 'extrait' ? ' · vérifiée par extrait seulement' : ' · page lue'}
      </span>
    </li>
  )
}

function FactItem({ fact }: { fact: NkFact }) {
  return (
    <li data-nk="fait" className="border-l-2 border-gold/70 pl-5">
      <p className="text-base leading-relaxed text-ink md:text-lg">{fact.text}</p>
      <p className="font-semibold mt-3 text-xs uppercase tracking-[0.12em] text-mist">{fact.sources.length > 1 ? 'Sources' : 'Source'}</p>
      <ul>
        {fact.sources.map((s) => (
          <SourceItem key={s.url} source={s} />
        ))}
      </ul>
    </li>
  )
}

function FutureVignette({ future }: { future: NkFuture }) {
  const style = FUTURE_STYLE[future.kind]
  const titleId = `nk-${future.id}`
  return (
    <article aria-labelledby={titleId} data-nk="fiction" data-future={future.kind} className="relative h-full border border-dashed border-white/25 p-6 md:p-8">
      <span aria-hidden="true" className={cn('absolute inset-x-0 top-0 h-0.5', style.bar)} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className={cn('font-semibold text-xs uppercase tracking-[0.12em]', style.text)}>
          <span aria-hidden="true">{style.glyph} </span>
          {FUTURE_LABEL[future.kind]}
        </p>
        <StatusBadge status="fiction" className="border-white/25 text-ink/90" />
      </div>
      <p className="font-semibold mt-6 text-xs uppercase tracking-[0.12em] text-mist">2046 · {FUTURE_SUBTITLE[future.kind]}</p>
      <h4 id={titleId} className="mt-2 font-display text-2xl font-semibold leading-tight md:text-3xl">
        {future.title}
      </h4>
      <p className="mt-4 text-base leading-relaxed text-ink/90 md:text-lg">{future.text}</p>
      <p className="font-semibold mt-6 border-t border-white/10 pt-3 text-xs uppercase tracking-[0.1em] text-mist">
        Futur possible — fiction prospective
      </p>
    </article>
  )
}

function ThemeSection({ theme }: { theme: NkTheme }) {
  const headingId = `theme-${theme.id}-titre`
  return (
    <section id={`theme-${theme.id}`} aria-labelledby={headingId} data-nk-theme={theme.id} className="scroll-mt-24 border-t border-white/10 py-16 md:py-24">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
        <header className="self-start lg:sticky lg:top-24">
          <p aria-hidden="true" className="font-display text-6xl font-light leading-none text-gold md:text-8xl">
            {theme.number}
          </p>
          <h2 id={headingId} className="mt-4 font-display text-3xl font-bold leading-tight md:text-4xl">
            <span className="sr-only">Thème {theme.number} : </span>
            {theme.title}
          </h2>
          <p className="mt-4 max-w-sm text-lg leading-relaxed text-mist">{theme.question}</p>
        </header>

        <div className="min-w-0">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/10 pb-3">
              <h3 className="font-display text-xl font-semibold">Constat 2026</h3>
              <p className="font-semibold text-xs uppercase tracking-[0.12em] text-gold">
                <span aria-hidden="true">◆ </span>Faits sourcés
              </p>
            </div>
            <ul className="mt-6 space-y-8">
              {theme.facts.map((f) => (
                <FactItem key={f.id} fact={f} />
              ))}
            </ul>
          </div>

          <div className="mt-14">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/10 pb-3">
              <h3 className="font-display text-xl font-semibold">Deux futurs pour 2046</h3>
              <p className="font-semibold text-xs uppercase tracking-[0.12em] text-mist">
                <span aria-hidden="true">◇ </span>Scénarios fictifs
              </p>
            </div>
            <div className="mt-6">
              <ThemeFutures
                themeId={theme.id}
                themeTitle={theme.title}
                preoccupant={<FutureVignette future={theme.futures.preoccupant} />}
                resilient={<FutureVignette future={theme.futures.resilient} />}
              />
            </div>
          </div>

          <div className="mt-14 grid gap-4 md:grid-cols-[minmax(0,3fr)_minmax(0,7fr)] md:gap-8">
            <div>
              <h3 className="font-display text-xl font-semibold">Leviers</h3>
              <p className="mt-1 text-sm text-mist">Décisions qui mènent vers le futur résilient. Pistes d’action, pas des prévisions.</p>
            </div>
            <ol className="space-y-3">
              {theme.levers.map((l) => (
                <li key={l} className="flex gap-3 text-base leading-relaxed md:text-lg">
                  <span aria-hidden="true" className="mt-1 font-mono text-sm text-hope">
                  </span>
                  <span>{l}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}

const KEY = [
  { glyph: '◆', label: 'Constat 2026 — fait sourcé', text: 'Une donnée publiée par une institution ou une revue, avec son lien et sa date de consultation.', className: 'text-gold' },
  { glyph: '▼', label: FUTURE_LABEL.preoccupant, text: 'Ce que la ville pourrait devenir si les tendances actuelles se prolongent sans décision.', className: 'text-anomaly' },
  { glyph: '▲', label: FUTURE_LABEL.resilient, text: 'Ce que la ville pourrait devenir si les leviers décrits sont actionnés à temps.', className: 'text-hope' },
]

const NEXT = [
  { href: '/labo', label: 'Construire Nouakchott 2046 dans le Future Lab', note: 'Simulation · vos décisions, vos indicateurs' },
  { href: '/exposition/hydrogene-nouakchott', label: 'Le port d’hydrogène vert de Nouakchott', note: 'Archive · scénario fictif' },
  { href: '/exposition/grande-muraille-verte', label: 'La Grande Muraille Verte', note: 'Archive · fait historique' },
  { href: '/terre', label: 'Les autres régions dans Terre 2046', note: 'Globe · faits sourcés et scénarios' },
  { href: '/batisseurs', label: 'Partager votre vision de la ville de demain', note: 'Participer · contribution modérée' },
]

export function NouakchottExhibition() {
  return (
    <FutureChoiceProvider>
      <div className="mx-auto max-w-[1440px] px-4 md:px-8">
        {/* Ouverture */}
        <section aria-labelledby="nk-titre" className="grid grid-cols-[minmax(0,1fr)] gap-12 pt-12 pb-16 md:pt-20 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-16 lg:pb-24">
          <div>
            <Eyebrow>Exposition · Villes durables et résilientes · 2026 → 2046</Eyebrow>
            <h1 id="nk-titre" className="mt-6 font-display text-5xl font-bold leading-[0.9] tracking-tight min-[360px]:text-6xl sm:text-7xl md:text-8xl lg:text-9xl">
              Les villes de <span className="text-gold">demain</span>
            </h1>
            <p className="mt-8 max-w-2xl font-display text-2xl leading-snug text-ink md:text-3xl">
              Comment une ville peut-elle rester vivable face à la chaleur, à la montée des eaux et à une croissance rapide ?
            </p>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink/80">
              Partout, des villes cherchent des réponses : protéger leur littoral, économiser l’eau, produire une énergie propre, mieux se déplacer, réduire
              leurs déchets. Cette exposition les explore à travers un cas concret : Nouakchott, capitale de la Mauritanie, née d’une bourgade il y a moins d’un
              siècle et aujourd’hui face à l’océan, au sable et à la chaleur. Huit thèmes partent de constats documentés en 2026, puis imaginent deux villes de
              2046 : l’une où rien ne change, l’autre où des décisions ont été prises à temps.
            </p>
          </div>
          <CoastSection />
        </section>

        {/* Mode de lecture et méthode */}
        <section aria-labelledby="nk-lecture" className="border-t border-white/10 py-14 md:py-20">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
            <div>
              <h2 id="nk-lecture" className="font-display text-3xl font-bold md:text-4xl">
                Comment lire cette exposition
              </h2>
              <p className="mt-4 max-w-sm text-lg leading-relaxed text-mist">Les faits et la fiction ne se mélangent jamais : chacun porte son étiquette.</p>
            </div>
            <div className="min-w-0">
              <dl className="grid gap-8 md:grid-cols-3">
                {KEY.map((k) => (
                  <div key={k.label} className="border-t border-white/15 pt-4">
                    <dt className={cn('font-semibold text-xs uppercase tracking-[0.12em]', k.className)}>
                      <span aria-hidden="true">{k.glyph} </span>
                      {k.label}
                    </dt>
                    <dd className="mt-3 text-base leading-relaxed text-ink/85">{k.text}</dd>
                  </div>
                ))}
              </dl>
              <aside aria-labelledby="nk-methode" className="mt-12 border border-white/15 bg-deep p-6 md:p-8">
                <h3 id="nk-methode" className="font-semibold text-xs uppercase tracking-[0.12em] text-cyan">
                  Note méthodologique
                </h3>
                <div className="mt-4 space-y-3 text-base leading-relaxed text-ink/85">
                  <p>
                    <strong className="font-semibold text-ink">Faits.</strong> Chaque constat 2026 renvoie à au moins une source publiée (institutions
                    internationales, organismes publics mauritaniens, revues). Les sources ont été consultées le {dateFr(NK_CONSULTED)} ; chaque chiffre figure
                    dans la page ou le document cité. Les années indiquées sont celles des données, souvent antérieures à 2026.
                  </p>
                  <p>
                    <strong className="font-semibold text-ink">Fiction.</strong> Les vignettes 2046 sont imaginées. Elles ne sont ni des prévisions ni des
                    témoignages, et ne contiennent volontairement aucun chiffre. Les leviers sont des pistes de réflexion, pas des recommandations officielles.
                  </p>
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* Sommaire et choix global */}
        <section aria-labelledby="nk-parcours" className="border-t border-white/10 py-14 md:py-20">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
            <div>
              <h2 id="nk-parcours" className="font-display text-3xl font-bold md:text-4xl">
                Huit thèmes, deux futurs pour Nouakchott
              </h2>
              <div className="mt-8">
                <GlobalFutureControl />
              </div>
            </div>
            <nav aria-label="Thèmes de l’exposition">
              <ol className="grid border-t border-white/10 sm:grid-cols-2 sm:gap-x-8">
                {NK_THEMES.map((t) => (
                  <li key={t.id} className="border-b border-white/10">
                    <a
                      href={`#theme-${t.id}`}
                      className="group flex min-h-14 items-baseline gap-4 py-3 text-lg text-ink hover:text-gold"
                    >
                      <span className="font-mono text-sm text-gold">{t.number}</span>
                      <span className="underline-offset-4 group-hover:underline">{t.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </section>

        {NK_THEMES.map((t) => (
          <ThemeSection key={t.id} theme={t} />
        ))}

        {/* Suite de la visite */}
        <section aria-labelledby="nk-suite" className="border-t border-white/10 py-16 md:py-24">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
            <div>
              <h2 id="nk-suite" className="font-display text-3xl font-bold md:text-4xl">
                Poursuivre la visite
              </h2>
              <p className="mt-4 max-w-sm text-lg leading-relaxed text-mist">
                Le futur résilient ne se décrète pas : il se construit. Essayez vos propres arbitrages.
              </p>
            </div>
            <ul className="border-t border-white/10">
              {NEXT.map((n) => (
                <li key={n.href} className="border-b border-white/10">
                  <Link href={n.href} className="group flex min-h-16 items-center justify-between gap-4 py-4">
                    <span>
                      <span className="block font-display text-xl font-semibold text-ink group-hover:text-gold md:text-2xl">{n.label}</span>
                      <span className="font-semibold mt-1 block text-xs uppercase tracking-[0.1em] text-mist">{n.note}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </FutureChoiceProvider>
  )
}
