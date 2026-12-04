import type { ComponentProps, CSSProperties } from 'react'
import { cn } from '@/lib/utils'

/**
 * Contrôles de formulaire du système de design : de fines enveloppes sur les éléments natifs (clavier, lecteurs
 * d'écran et validation du navigateur inchangés) qui appliquent les classes `.field`, `.range`, `.check`, `.radio`
 * définies dans app/globals.css. Toujours associer un <label> (ou aria-label).
 */

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input className={cn('field', className)} {...props} />
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea className={cn('field', className)} {...props} />
}

export function Select({ className, ...props }: ComponentProps<'select'>) {
  return <select className={cn('field', className)} {...props} />
}

/** Curseur natif ; `color` change la pastille (ex. couleur d'un levier). */
export function Range({ className, color, style, ...props }: Omit<ComponentProps<'input'>, 'type'> & { color?: string }) {
  return <input type="range" className={cn('range', className)} style={color ? ({ ...style, '--range': color } as CSSProperties) : style} {...props} />
}

export function Checkbox({ className, ...props }: Omit<ComponentProps<'input'>, 'type'>) {
  return <input type="checkbox" className={cn('check', className)} {...props} />
}

export function Radio({ className, ...props }: Omit<ComponentProps<'input'>, 'type'>) {
  return <input type="radio" className={cn('radio', className)} {...props} />
}
