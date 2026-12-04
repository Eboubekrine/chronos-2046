import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Barre d'outils flottante des scènes 3D et du globe : boutons-icônes compacts (44 px), nom accessible porté par
 * `aria-label`, infobulle visible au survol et au focus clavier (décorative : le nom n'est pas annoncé deux fois).
 * Posée en bas au centre sur petit écran, en colonne à droite dès `md`.
 */
export function SceneToolbar({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div
      role="toolbar"
      aria-label={label}
      className={cn(
        'absolute bottom-2 left-1/2 z-10 flex max-w-[calc(100%-1rem)] -translate-x-1/2 flex-wrap justify-center gap-1 border border-white/15 bg-void/85 p-1 backdrop-blur-sm',
        'md:bottom-auto md:left-auto md:right-2 md:top-1/2 md:-translate-y-1/2 md:translate-x-0 md:flex-col',
        className,
      )}
      // Le geste de glisser de la scène ne doit pas démarrer depuis la barre.
      onPointerDown={(e) => e.stopPropagation()}
    >
      {children}
    </div>
  )
}

export function ToolbarSeparator() {
  return <span aria-hidden="true" className="mx-0.5 self-stretch border-l border-white/15 md:mx-0 md:my-0.5 md:border-l-0 md:border-t" />
}

export function ToolbarButton({
  label,
  onClick,
  pressed,
  disabled,
  children,
}: {
  label: string
  onClick: () => void
  /** État à bascule (aria-pressed) ; absent pour une action simple. */
  pressed?: boolean
  disabled?: boolean
  children: ReactNode
}) {
  return (
    <span className="group relative flex">
      <button
        type="button"
        aria-label={label}
        aria-pressed={pressed}
        disabled={disabled}
        onClick={onClick}
        className={cn(
          'flex h-11 w-11 items-center justify-center text-ink transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cyan',
          pressed && 'bg-cyan text-void hover:bg-cyan',
        )}
      >
        {children}
      </button>
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute z-20 whitespace-nowrap border border-white/20 bg-void px-2 py-1 text-xs text-ink opacity-0 transition-opacity',
          'bottom-full left-1/2 mb-2 -translate-x-1/2 group-hover:opacity-100 group-focus-within:opacity-100',
          'md:bottom-auto md:left-auto md:right-full md:top-1/2 md:mb-0 md:mr-2 md:-translate-y-1/2 md:translate-x-0',
        )}
      >
        {label}
      </span>
    </span>
  )
}
