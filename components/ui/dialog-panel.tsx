import type { ReactNode, RefObject } from 'react'
import { cn } from '@/lib/utils'

/**
 * Cadre commun des boîtes de dialogue (à placer dans <Dialog>, qui gère focus, Échap et inertie) : fond deep,
 * filet de couleur, largeur bornée, centré sur la hauteur de l'écran (ancré en bas sur mobile si `sheet`).
 */
export function DialogPanel({
  children,
  tone = 'neutral',
  size = 'md',
  sheet = false,
  onBackdrop,
}: {
  children: ReactNode
  tone?: 'neutral' | 'cyan'
  size?: 'md' | 'lg'
  sheet?: boolean
  onBackdrop?: () => void
}) {
  return (
    <div
      className={cn('flex min-h-dvh justify-center p-4', sheet ? 'items-end md:items-center' : 'items-center')}
      onClick={onBackdrop ? (e) => e.target === e.currentTarget && onBackdrop() : undefined}
    >
      <div className={cn('w-full border bg-deep p-6 sm:p-8', size === 'md' ? 'max-w-md' : 'max-w-lg', tone === 'cyan' ? 'border-cyan/30' : 'border-white/15')}>{children}</div>
    </div>
  )
}

/** Contenu d'une confirmation : titre, explication, « Annuler » (focus initial) et action destructive. */
export function ConfirmContent({
  titleId,
  title,
  description,
  cancelLabel = 'Annuler',
  confirmLabel,
  cancelRef,
  onCancel,
  onConfirm,
}: {
  titleId: string
  title: string
  description: ReactNode
  cancelLabel?: string
  confirmLabel: string
  cancelRef?: RefObject<HTMLButtonElement | null>
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    <>
      <h2 id={titleId} className="font-display text-2xl font-bold">
        {title}
      </h2>
      <p className="mt-4 text-mist">{description}</p>
      <div className="mt-8 flex flex-wrap justify-end gap-3">
        <button ref={cancelRef} type="button" onClick={onCancel} className="btn btn-secondary">
          {cancelLabel}
        </button>
        <button type="button" onClick={onConfirm} className="btn btn-danger">
          {confirmLabel}
        </button>
      </div>
    </>
  )
}
