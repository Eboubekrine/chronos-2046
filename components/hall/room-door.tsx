import Image from 'next/image'
import Link from 'next/link'
import { blurProps } from '@/lib/image-placeholders'
import type { Room } from '@/lib/museum-data'
import { Motif } from '@/components/chronos/primitives'
import { cn } from '@/lib/utils'
import { withAlpha } from './living-states'

/**
 * Entrée d'une salle : porte voûtée sur grand écran (colonnade autour du portail), ligne compacte sur mobile.
 * La couleur vient de `room.accent` ; le texte repose toujours sur une plaque opaque (contraste docs/04).
 */
export function RoomDoor({
  room,
  lit,
  total,
  segments,
  visited,
  light,
  className,
}: {
  room: Room
  lit: number
  total: number
  /** Une valeur par archive de la salle : restaurée ou non. */
  segments: boolean[]
  visited: boolean
  /**
   * Séquence de restauration (visuel seulement, les compteurs restent exacts) : `dim` = porte encore éteinte,
   * `flash` = porte qui vient de s'allumer. Absent : rendu normal, proportionnel à la restauration de la salle.
   */
  light?: 'dim' | 'flash'
  className?: string
}) {
  const real = total > 0 ? lit / total : 0
  const frac = light === 'dim' ? 0 : real
  return (
    <Link
      href={`/salles/${room.slug}`}
      data-testid={`door-${room.slug}`}
      data-lit={lit}
      data-total={total}
      data-light={light}
      className={cn(
        'group relative flex min-h-[4.5rem] items-center gap-4 overflow-hidden border bg-void p-3 transition-[transform,box-shadow,border-color] duration-700',
        'motion-safe:hover:-translate-y-1',
        light === 'flash' && 'motion-safe:-translate-y-1.5',
        'xl:flex-col xl:items-stretch xl:gap-0 xl:rounded-t-full xl:p-0',
        className,
      )}
      style={{
        borderColor: withAlpha(room.accent, 0.3 + 0.55 * frac),
        boxShadow:
          light === 'flash'
            ? `0 0 72px -4px ${room.accent}, 0 0 0 1px ${withAlpha(room.accent, 0.7)}`
            : frac > 0
              ? `0 0 ${Math.round(8 + frac * 40)}px -10px ${room.accent}`
              : undefined,
      }}
    >
      {/* Vitrail : lumière montante proportionnelle à la restauration de la salle (fondu d'opacité, donc animable). */}
      <span
        aria-hidden="true"
        className="relative block h-14 w-11 shrink-0 overflow-hidden rounded-t-full bg-void xl:h-auto xl:w-auto xl:flex-1 xl:shrink xl:rounded-none"
        style={{
          outline: `1px solid ${withAlpha(room.accent, 0.25)}`,
          outlineOffset: '-1px',
        }}
      >
        {/* Illustration de la salle (grand écran seulement) : en noir et blanc éteint, en couleur à mesure que la salle est restaurée. */}
        <Image
          src={room.image}
          alt=""
          fill
          quality={65}
          {...blurProps(room.image)}
          sizes="(min-width: 1280px) 18vw, 0px"
          className="hidden object-cover transition-[opacity,filter] duration-1000 xl:block"
          style={{ opacity: 0.18 + 0.5 * frac, filter: `grayscale(${1 - frac}) brightness(0.8)` }}
        />
        <span
          className="absolute inset-0 block transition-opacity duration-1000"
          style={{
            opacity: (0.1 + 0.5 * frac) / 0.6,
            background: `linear-gradient(to top, ${withAlpha(room.accent, 0.6)}, ${withAlpha(room.accent, 0.13)} 65%, transparent)`,
          }}
        />
        <span className="absolute inset-0 block transition-opacity duration-1000" style={{ opacity: 0.15 + 0.75 * frac }}>
          <Motif motif={room.motif} color={room.accent} className="h-full w-full" />
        </span>
      </span>

      <span className="min-w-0 flex-1 xl:flex-none xl:bg-void xl:px-3 xl:pb-4 xl:pt-3">
        <span className="flex items-start justify-between gap-2">
          <span
            className={cn('block font-display text-lg font-bold leading-tight text-balance 2xl:text-xl', frac === 0 && 'text-ink')}
            style={frac > 0 ? { color: room.accent } : undefined}
          >
            {room.name}
          </span>
        </span>
        <span className="mt-0.5 block font-mono text-[11px] tracking-[0.16em] text-mist">{room.codename}</span>
        <span className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span className="flex min-w-16 flex-1 gap-1" aria-hidden="true">
            {segments.map((on, i) => (
              <span
                key={i}
                className="h-1.5 min-w-0 flex-1 transition-colors duration-700"
                style={{ background: on && light !== 'dim' ? room.accent : 'rgba(255,255,255,0.14)' }}
              />
            ))}
          </span>
          <span className="font-mono text-xs tabular-nums text-mist">
            <span aria-hidden="true">
              {lit}/{total}
            </span>
            <span className="sr-only">
              {lit} archives restaurées sur {total},
            </span>{' '}
            <span className="text-xs uppercase tracking-wider xl:hidden 2xl:inline" aria-hidden="true">
              {visited ? '· visitée' : '· inexplorée'}
            </span>
            <span className="sr-only">{visited ? 'salle visitée' : 'salle inexplorée'}</span>
          </span>
        </span>
      </span>
    </Link>
  )
}
