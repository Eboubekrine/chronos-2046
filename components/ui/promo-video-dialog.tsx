'use client'

import { X } from 'lucide-react'
import { Dialog } from '@/components/chronos/dialog'
import { PROMO_VIDEO, PromoVideoCredit, PromoVideoPlayer } from './promo-video'

/**
 * Lecteur en dialogue modal (Dialog commun : piège du focus, Échap, restitution du focus).
 * Le lecteur n'est monté que dialogue ouvert : la fermeture arrête la vidéo.
 */
export function PromoVideoDialog({ open, onClose }: { open: boolean; onClose(): void }) {
  return (
    <Dialog open={open} onClose={onClose} labelledBy="promo-video-title">
      <div
        className="flex min-h-dvh items-center justify-center p-4"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <div className="w-full max-w-5xl border border-white/15 bg-deep p-4 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 id="promo-video-title" className="font-display text-2xl font-bold md:text-3xl">
              {PROMO_VIDEO.title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer la vidéo"
              className="-m-2 flex h-11 w-11 shrink-0 items-center justify-center text-mist hover:text-ink"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          {open && <PromoVideoPlayer startOnMount />}
          <PromoVideoCredit className="mt-3" />
        </div>
      </div>
    </Dialog>
  )
}
