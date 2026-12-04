'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { Play } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Vidéo de présentation (défi TELEVORA) : MP4 Full HD d'origine (1920 × 1080, H.264 + AAC, 30 s, 12 Mo), non réencodé.
 * Affiche légère (WebP 1280 × 720, 18 Ko) tirée de la vidéo. Aucun octet de la vidéo n'est chargé avant le clic.
 */
export const PROMO_VIDEO = {
  src: '/videos/chronos-2046-televora.mp4',
  poster: '/videos/chronos-2046-televora-poster.webp',
  title: 'CHRONOS 2046 en 30 secondes',
  credit: 'Défi TELEVORA — Nuit de l’Info 2026',
} as const

/** Mention discrète du défi, sous le lecteur. */
export function PromoVideoCredit({ className }: { className?: string }) {
  return <p className={cn('label text-mist', className)}>{PROMO_VIDEO.credit}</p>
}

/**
 * Lecteur réutilisable : d'abord l'affiche et un bouton « Lire », puis la balise <video> native (lecture, pause,
 * avancement, son et plein écran accessibles au clavier). Pas d'autoplay : la lecture suit toujours une action.
 * `startOnMount` : le lecteur est ouvert par un clic (dialogue), la vidéo démarre donc directement.
 */
export function PromoVideoPlayer({ startOnMount = false, className }: { startOnMount?: boolean; className?: string }) {
  const [started, setStarted] = useState(startOnMount)
  const video = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (!started) return
    const v = video.current
    if (!v) return
    v.focus({ preventScroll: true })
    // Si le navigateur refuse la lecture, les commandes restent disponibles.
    v.play().catch(() => {})
  }, [started])

  return (
    <div className={cn('relative aspect-video w-full overflow-hidden border border-white/15 bg-void', className)}>
      {started ? (
        <video
          ref={video}
          src={PROMO_VIDEO.src}
          poster={PROMO_VIDEO.poster}
          controls
          playsInline
          preload="auto"
          aria-label={`${PROMO_VIDEO.title}, vidéo avec son`}
          className="h-full w-full bg-void object-contain"
        >
          <a href={PROMO_VIDEO.src} className="text-cyan underline">
            Télécharger la vidéo (MP4, 12 Mo)
          </a>
        </video>
      ) : (
        <button
          type="button"
          onClick={() => setStarted(true)}
          aria-label={`Lire la vidéo ${PROMO_VIDEO.title} (30 secondes, avec son)`}
          className="group absolute inset-0 flex h-full w-full items-center justify-center"
        >
          <Image
            src={PROMO_VIDEO.poster}
            alt=""
            fill
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-cover opacity-80 transition-opacity group-hover:opacity-100"
          />
          <span className="relative flex flex-col items-center gap-3">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gold text-void transition-colors group-hover:bg-ink md:h-20 md:w-20">
              <Play className="ml-1 h-7 w-7 md:h-8 md:w-8" fill="currentColor" aria-hidden="true" />
            </span>
            <span className="bg-void/80 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-ink">
              Lire · 30 s · son
            </span>
          </span>
        </button>
      )}
    </div>
  )
}

/** Le dialogue (et donc le lecteur) n'est chargé qu'au survol, au focus ou au clic du bouton. */
const loadDialog = () => import('./promo-video-dialog').then((m) => m.PromoVideoDialog)
const PromoVideoDialog = dynamic(loadDialog, { ssr: false })

/** Bouton « Découvrir le musée en vidéo » : ouvre le lecteur dans un dialogue modal. */
export function PromoVideoButton({ className = 'btn btn-secondary' }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setMounted(true)
          setOpen(true)
        }}
        onPointerEnter={() => void loadDialog()}
        onFocus={() => void loadDialog()}
        className={className}
      >
        <Play className="h-4 w-4" aria-hidden="true" /> Découvrir le musée en vidéo
      </button>
      {mounted && <PromoVideoDialog open={open} onClose={() => setOpen(false)} />}
    </>
  )
}
