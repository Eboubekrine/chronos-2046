'use client'

import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { useReducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

/**
 * Choix du futur affiché (global et par thème).
 * Sans JavaScript, les deux futurs restent affichés côte à côte : les commandes n'apparaissent
 * qu'après l'hydratation, car elles n'auraient aucun effet sans script.
 */

export type FutureView = 'both' | 'preoccupant' | 'resilient'

const OPTIONS: { value: FutureView; label: string; glyph: string }[] = [
  { value: 'both', label: 'Comparer les deux', glyph: '◇◇' },
  { value: 'preoccupant', label: 'Futur préoccupant', glyph: '▼' },
  { value: 'resilient', label: 'Futur résilient', glyph: '▲' },
]

const GLOBAL_MESSAGE: Record<FutureView, string> = {
  both: 'Les deux futurs sont affichés côte à côte pour les huit thèmes.',
  preoccupant: 'Futur préoccupant affiché pour les huit thèmes. Fiction prospective.',
  resilient: 'Futur résilient affiché pour les huit thèmes. Fiction prospective.',
}

type Ctx = {
  global: FutureView
  setGlobal: (v: FutureView) => void
  viewFor: (themeId: string) => FutureView
  setTheme: (themeId: string, v: FutureView) => void
}

const FutureContext = createContext<Ctx | null>(null)

const noop = () => () => {}
/** Vrai une fois le composant hydraté côté client (faux dans le HTML serveur). */
function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  )
}

export function FutureChoiceProvider({ children }: { children: ReactNode }) {
  const [global, setGlobalState] = useState<FutureView>('both')
  const [overrides, setOverrides] = useState<Record<string, FutureView>>({})
  const setGlobal = useCallback((v: FutureView) => {
    setGlobalState(v)
    setOverrides({})
  }, [])
  const setTheme = useCallback((themeId: string, v: FutureView) => setOverrides((o) => ({ ...o, [themeId]: v })), [])
  const value = useMemo<Ctx>(
    () => ({ global, setGlobal, viewFor: (id) => overrides[id] ?? global, setTheme }),
    [global, overrides, setGlobal, setTheme],
  )
  return <FutureContext.Provider value={value}>{children}</FutureContext.Provider>
}

function useFutureChoice(): Ctx {
  const ctx = useContext(FutureContext)
  if (!ctx) throw new Error('FutureChoiceProvider manquant')
  return ctx
}

function ViewRadios({ legend, value, onChange, size = 'md' }: { legend: string; value: FutureView; onChange: (v: FutureView) => void; size?: 'md' | 'lg' }) {
  const name = useId()
  return (
    <fieldset className="min-w-0">
      <legend className={cn('font-semibold text-xs uppercase tracking-[0.12em] text-mist', size === 'lg' && 'text-ink')}>{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {OPTIONS.map((o) => {
          const checked = value === o.value
          return (
            <label
              key={o.value}
              className={cn(
                'relative inline-flex min-h-11 cursor-pointer items-center gap-2 border px-4 text-sm transition-colors motion-reduce:transition-none',
                'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cyan',
                checked ? 'border-ink bg-ink text-void' : 'border-white/25 text-ink hover:border-white/60',
              )}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={checked}
                onChange={() => onChange(o.value)}
                className="sr-only"
              />
              <span aria-hidden="true" className="font-mono text-xs">
                {o.glyph}
              </span>
              {o.label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

/** Commande globale : applique un futur à tous les thèmes (et réinitialise les choix par thème). */
export function GlobalFutureControl() {
  const hydrated = useHydrated()
  const { global, setGlobal } = useFutureChoice()
  const [message, setMessage] = useState('')
  return (
    <div data-future-global>
      {hydrated ? (
        <ViewRadios
          legend="Afficher pour toute l’exposition"
          value={global}
          size="lg"
          onChange={(v) => {
            setGlobal(v)
            setMessage(GLOBAL_MESSAGE[v])
          }}
        />
      ) : (
        <p className="text-base text-mist">Les deux futurs de chaque thème sont affichés côte à côte.</p>
      )}
      <p aria-live="polite" className="sr-only">
        {message}
      </p>
    </div>
  )
}

/** Deux vignettes d'un thème : présentes dans le HTML serveur, l'affichage dépend du choix. */
export function ThemeFutures({
  themeId,
  themeTitle,
  preoccupant,
  resilient,
}: {
  themeId: string
  themeTitle: string
  preoccupant: ReactNode
  resilient: ReactNode
}) {
  const hydrated = useHydrated()
  const reduced = useReducedMotion()
  const { viewFor, setTheme } = useFutureChoice()
  const view = hydrated ? viewFor(themeId) : 'both'
  const gridRef = useRef<HTMLDivElement>(null)
  const previous = useRef(view)

  useEffect(() => {
    if (previous.current === view) return
    previous.current = view
    const el = gridRef.current
    if (!el || reduced || typeof el.animate !== 'function') return
    el.animate([{ opacity: 0.35, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'ease-out' })
  }, [view, reduced])

  return (
    <div data-theme-futures={themeId} data-view={view}>
      {hydrated && <ViewRadios legend={`Futur affiché · ${themeTitle}`} value={view} onChange={(v) => setTheme(themeId, v)} />}
      <div ref={gridRef} className={cn('mt-6 grid gap-6', view === 'both' && 'md:grid-cols-2 md:gap-8')}>
        <div className={cn(view === 'resilient' && 'hidden')}>{preoccupant}</div>
        <div className={cn(view === 'preoccupant' && 'hidden')}>{resilient}</div>
      </div>
      {view !== 'both' && (
        <p className="mt-3 text-sm text-mist">
          L’autre futur est masqué. Choisir « Comparer les deux » pour revoir les deux scénarios.
        </p>
      )}
    </div>
  )
}
