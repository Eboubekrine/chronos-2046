'use client'

import { useEffect, useRef } from 'react'

export type FieldMode = 'form' | 'stars' | 'warp' | 'anomaly'

type P = { x: number; y: number; tx: number; ty: number; z: number; c: string; s: number }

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
    pts.push({
      x: cx + (Math.random() * 2 - 1) * halfWidth,
      y: cy + dir * t * R * 0.36,
      c: '#E9C77B',
    })
  }
  return pts
}

export function ParticleField({ mode, reduced }: { mode: FieldMode; reduced: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const modeRef = useRef(mode)
  modeRef.current = mode

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let w = 0
    let h = 0
    let particles: P[] = []
    let raf = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const count = window.innerWidth < 640 ? 520 : 900

    const setup = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const R = Math.min(w, h) * 0.18
      const targets = markTargets(count, w / 2, h / 2 - R * 0.25, R)
      particles = targets.map((t) => ({
        x: reduced ? t.x : Math.random() * w,
        y: reduced ? t.y : Math.random() * h,
        tx: t.x,
        ty: t.y,
        z: Math.random(),
        c: t.c,
        s: Math.random() * 1.4 + 0.4,
      }))
    }
    setup()
    window.addEventListener('resize', setup)

    const draw = () => {
      const m = modeRef.current
      ctx.fillStyle = m === 'warp' ? 'rgba(8,13,22,0.25)' : 'rgba(8,13,22,0.35)'
      ctx.fillRect(0, 0, w, h)
      const cx = w / 2
      const cy = h / 2
      for (const p of particles) {
        if (m === 'form') {
          p.x += (p.tx - p.x) * 0.035
          p.y += (p.ty - p.y) * 0.035
        } else if (m === 'stars' || m === 'anomaly') {
          p.x += (p.tx - p.x) * 0.002 + (Math.random() - 0.5) * (m === 'anomaly' ? 3 : 0.15)
          p.y += (p.ty - p.y) * 0.002 + (Math.random() - 0.5) * (m === 'anomaly' ? 3 : 0.15) - 0.05 * p.z
          if (p.y < 0) p.y = h
        } else if (m === 'warp') {
          const dx = p.x - cx
          const dy = p.y - cy
          const d = Math.hypot(dx, dy) || 1
          const v = 2 + p.z * 14
          const px = p.x
          const py = p.y
          p.x += (dx / d) * v
          p.y += (dy / d) * v
          ctx.strokeStyle = p.c
          ctx.globalAlpha = 0.6
          ctx.lineWidth = p.s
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
      if (!reduced) raf = requestAnimationFrame(draw)
    }
    if (reduced) {
      ctx.fillStyle = '#080D16'
      ctx.fillRect(0, 0, w, h)
      draw()
    } else {
      raf = requestAnimationFrame(draw)
    }
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', setup)
    }
  }, [reduced])

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
}
