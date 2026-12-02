'use client'

import { useEffect, useRef } from 'react'

/**
 * form : les particules s'assemblent en marque CHRONOS ; portal : anneaux temporels en orbite ;
 * warp : traversée (traînées + ondes) ; stars : dérive calme ; anomaly : glitch rouge.
 */
export type FieldMode = 'form' | 'portal' | 'stars' | 'warp' | 'anomaly'

type P = {
  x: number
  y: number
  tx: number
  ty: number
  z: number
  c: string
  s: number
  a: number
  ring: number
}

const RING_FRACTIONS = [0.2, 0.33, 0.47]

function markTargets(n: number, cx: number, cy: number, R: number) {
  const pts: { x: number; y: number; c: string }[] = []
  const arcN = Math.floor(n * 0.45)
  for (let i = 0; i < arcN; i++) {
    const a = (35 + (i / arcN) * 290) * (Math.PI / 180)
    const j = (Math.random() - 0.5) * R * 0.05
    pts.push({ x: cx + Math.cos(a) * (R + j), y: cy + Math.sin(a) * (R + j), c: '#F4F5F7' })
  }
  const ringN = Math.floor(n * 0.25)
  for (let i = 0; i < ringN; i++) {
    const a = (i / ringN) * Math.PI * 2
    pts.push({ x: cx + Math.cos(a) * R * 0.55, y: cy + Math.sin(a) * R * 0.55, c: '#54E6E7' })
  }
  while (pts.length < n) {
    const t = Math.random()
    const dir = Math.random() < 0.5 ? -1 : 1
    const halfWidth = R * 0.26 * t
    pts.push({ x: cx + (Math.random() * 2 - 1) * halfWidth, y: cy + dir * t * R * 0.36, c: '#E9C77B' })
  }
  return pts
}

type Props = {
  mode: FieldMode
  /** Mouvement réduit : une seule image fixe, aucune boucle d'animation. */
  reduced: boolean
  /** Gèle la boucle (pause du visiteur, scène entièrement couverte par une image). */
  paused?: boolean
  /** Intensité 0..1 de la scène en cours (accélération de la traversée). */
  intensity?: number
}

type Controller = { setRunning: (run: boolean) => void }

export function ParticleField({ mode, reduced, paused = false, intensity = 0 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const modeRef = useRef(mode)
  const intensityRef = useRef(intensity)
  const controllerRef = useRef<Controller | null>(null)
  const pausedRef = useRef(paused)

  useEffect(() => {
    modeRef.current = mode
    intensityRef.current = intensity
  }, [mode, intensity])

  useEffect(() => {
    pausedRef.current = paused
    controllerRef.current?.setRunning(!paused && !reduced)
  }, [paused, reduced])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const small = window.innerWidth < 640
    const count = small ? 380 : 760
    const dprCap = small ? 1.5 : 2
    let w = 0
    let h = 0
    let raf = 0
    let last = 0
    let phase = 0
    let running = false

    const particles: P[] = Array.from({ length: count }, (_, i) => ({
      x: 0,
      y: 0,
      tx: 0,
      ty: 0,
      z: Math.random(),
      c: '#F4F5F7',
      s: Math.random() * 1.4 + 0.4,
      a: Math.random() * Math.PI * 2,
      ring: i % RING_FRACTIONS.length,
    }))
    let placed = false

    const layout = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap)
      const nw = canvas.clientWidth
      const nh = canvas.clientHeight
      if (nw === 0 || nh === 0) return
      w = nw
      h = nh
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const R = Math.min(w, h) * 0.18
      const targets = markTargets(count, w / 2, h / 2 - R * 0.25, R)
      particles.forEach((p, i) => {
        p.tx = targets[i].x
        p.ty = targets[i].y
        p.c = targets[i].c
        if (!placed) {
          p.x = reduced ? p.tx : Math.random() * w
          p.y = reduced ? p.ty : Math.random() * h
        }
      })
      placed = true
      ctx.fillStyle = '#080D16'
      ctx.fillRect(0, 0, w, h)
      if (reduced || !running) draw(16)
    }

    const draw = (dt: number) => {
      const m = modeRef.current
      const k = intensityRef.current
      phase += dt
      ctx.fillStyle = m === 'warp' ? 'rgba(8,13,22,0.3)' : 'rgba(8,13,22,0.35)'
      ctx.fillRect(0, 0, w, h)
      const cx = w / 2
      const cy = h / 2
      const base = Math.min(w, h)

      if (m === 'portal') {
        ctx.lineWidth = 1
        RING_FRACTIONS.forEach((f, i) => {
          const pulse = 1 + Math.sin(phase / 500 + i) * 0.015
          ctx.strokeStyle = '#54E6E7'
          ctx.globalAlpha = 0.1 + 0.05 * Math.sin(phase / 400 + i * 2)
          ctx.beginPath()
          ctx.arc(cx, cy, base * f * pulse, 0, Math.PI * 2)
          ctx.stroke()
        })
        ctx.globalAlpha = 1
      } else if (m === 'warp') {
        ctx.lineWidth = 1.5
        ctx.strokeStyle = '#54E6E7'
        const reach = Math.hypot(w, h) / 2
        for (let i = 0; i < 4; i++) {
          const t = (phase / 900 + i / 4) % 1
          ctx.globalAlpha = (1 - t) * (0.12 + k * 0.28)
          ctx.beginPath()
          ctx.arc(cx, cy, t * t * reach, 0, Math.PI * 2)
          ctx.stroke()
        }
        ctx.globalAlpha = 1
      }

      for (const p of particles) {
        if (m === 'form') {
          p.x += (p.tx - p.x) * 0.035
          p.y += (p.ty - p.y) * 0.035
        } else if (m === 'portal') {
          const dir = p.ring % 2 ? -1 : 1
          p.a += dir * (0.0035 + p.ring * 0.0014)
          const rr = base * RING_FRACTIONS[p.ring] * (1 + (p.z - 0.5) * 0.04)
          p.x += (cx + Math.cos(p.a) * rr - p.x) * 0.05
          p.y += (cy + Math.sin(p.a) * rr - p.y) * 0.05
        } else if (m === 'stars' || m === 'anomaly') {
          const jitter = m === 'anomaly' ? 3 : 0.15
          p.x += (p.tx - p.x) * 0.002 + (Math.random() - 0.5) * jitter
          p.y += (p.ty - p.y) * 0.002 + (Math.random() - 0.5) * jitter - 0.05 * p.z
          if (p.y < 0) p.y = h
        } else {
          const dx = p.x - cx
          const dy = p.y - cy
          const d = Math.hypot(dx, dy) || 1
          const v = (2 + p.z * 14) * (0.45 + k * 1.6)
          const px = p.x
          const py = p.y
          p.x += (dx / d) * v
          p.y += (dy / d) * v
          ctx.strokeStyle = p.c
          ctx.globalAlpha = 0.16 + k * 0.3
          ctx.lineWidth = p.s * 0.8
          ctx.beginPath()
          ctx.moveTo(px, py)
          ctx.lineTo(p.x, p.y)
          ctx.stroke()
          if (p.x < 0 || p.x > w || p.y < 0 || p.y > h) {
            p.x = cx + (Math.random() - 0.5) * 40
            p.y = cy + (Math.random() - 0.5) * 40
          }
          continue
        }
        ctx.globalAlpha = 0.5 + p.z * 0.5
        ctx.fillStyle = m === 'anomaly' && Math.random() < 0.3 ? '#F87171' : p.c
        ctx.fillRect(p.x, p.y, p.s, p.s)
      }
      ctx.globalAlpha = 1
    }

    const loop = (now: number) => {
      if (!running) return
      const dt = Math.min(now - last, 50)
      last = now
      draw(dt)
      raf = requestAnimationFrame(loop)
    }

    const setRunning = (run: boolean) => {
      if (run === running) return
      running = run
      cancelAnimationFrame(raf)
      if (run) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      }
    }

    layout()
    if (reduced) {
      // Image fixe : les particules sont placées sur la marque, on laisse converger quelques images.
      for (let i = 0; i < 3; i++) draw(16)
    } else {
      controllerRef.current = { setRunning }
      setRunning(!pausedRef.current)
    }

    const ro = new ResizeObserver(layout)
    ro.observe(canvas)
    return () => {
      controllerRef.current = null
      running = false
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [reduced])

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
}
