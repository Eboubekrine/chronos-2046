'use client'

import { Component, useCallback, useEffect, useRef, useState, type ComponentRef, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdaptiveDpr, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { useReducedMotion } from '@/lib/motion'
import type { Scenario3D } from '@/lib/scenarios-3d'
import { cn } from '@/lib/utils'
import { AnimContext, COLORS, Marker, QualityContext, disposeKit } from './scene-kit'
import { SCENES } from './scenes'
import { ScenarioFallback } from './scenario-fallback'

type Controls = ComponentRef<typeof OrbitControls>
type Goal = { target: THREE.Vector3; pos?: THREE.Vector3; n: number }

const FOCUS_DISTANCE = 5.2

/** Déplace la caméra vers un repère (ou la vue d'ensemble) : interpolation courte, interrompue dès que le visiteur touche la scène. */
function Rig({ controls, goal, moving, reduced }: { controls: RefObject<Controls | null>; goal: Goal | null; moving: RefObject<boolean>; reduced: boolean }) {
  const { camera, invalidate } = useThree()
  const dest = useRef<THREE.Vector3 | null>(null)
  useEffect(() => {
    const c = controls.current
    if (!goal || !c) return
    const pos = goal.pos ?? goal.target.clone().add(camera.position.clone().sub(goal.target).normalize().multiplyScalar(FOCUS_DISTANCE))
    pos.y = Math.max(pos.y, 1.2)
    dest.current = pos
    if (reduced) {
      camera.position.copy(pos)
      c.target.copy(goal.target)
      c.update()
      invalidate()
      return
    }
    moving.current = true
    invalidate()
  }, [goal, camera, controls, invalidate, moving, reduced])
  useFrame((_, dt) => {
    const c = controls.current
    if (!moving.current || !goal || !c || !dest.current) return
    const k = 1 - Math.exp(-dt * 6)
    camera.position.lerp(dest.current, k)
    c.target.lerp(goal.target, k)
    c.update()
    if (camera.position.distanceTo(dest.current) < 0.03 && c.target.distanceTo(goal.target) < 0.03) moving.current = false
    else invalidate()
  })
  return null
}

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

const btn = 'btn btn-secondary min-h-11 px-3 py-2 text-sm'

/** `compact` : version intégrée à une carte de salle (scène plus basse, rotation lente tant que le visiteur n'y touche pas). */
export function ScenarioViewer({ scenario, compact = false }: { scenario: Scenario3D; compact?: boolean }) {
  const reduced = useReducedMotion()
  const [active, setActive] = useState<string | null>(null)
  const [autoRotate, setAutoRotate] = useState(compact)
  const [visible, setVisible] = useState(true)
  const [tabHidden, setTabHidden] = useState(false)
  const [failed, setFailed] = useState(false)
  const [goal, setGoal] = useState<Goal | null>(null)
  const [coarse, setCoarse] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const controls = useRef<Controls | null>(null)
  const moving = useRef(false)
  const n = useRef(0)

  // Scène animée seulement si elle est visible, l'onglet actif et le mouvement autorisé : sinon, rendu à la demande.
  const animated = !reduced && visible && !tabHidden

  useEffect(() => {
    setCoarse(window.matchMedia('(pointer: coarse)').matches)
    const onVis = () => setTabHidden(document.hidden)
    document.addEventListener('visibilitychange', onVis)
    const io = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 })
    if (box.current) io?.observe(box.current)
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      io?.disconnect()
      document.body.style.cursor = ''
      disposeKit()
    }
  }, [])

  const select = useCallback(
    (id: string) => {
      const h = scenario.hotspots.find((x) => x.id === id)
      if (!h) return
      setActive(id)
      setGoal({ target: new THREE.Vector3(...h.position).setY(Math.max(h.position[1] * 0.5, 0.6)), n: ++n.current })
    },
    [scenario],
  )

  const home = () => {
    setActive(null)
    setGoal({ target: new THREE.Vector3(...scenario.target), pos: new THREE.Vector3(...scenario.camera), n: ++n.current })
  }
  const turn = (delta: number) => {
    const c = controls.current
    if (!c) return
    moving.current = false
    c.setAzimuthalAngle(c.getAzimuthalAngle() + delta)
    c.update()
  }
  const zoom = (factor: number) => {
    const c = controls.current
    if (!c) return
    moving.current = false
    const v = c.object.position.clone().sub(c.target)
    v.setLength(THREE.MathUtils.clamp(v.length() * factor, c.minDistance, c.maxDistance))
    c.object.position.copy(c.target).add(v)
    c.update()
  }

  const Scene = SCENES[scenario.kind]
  const spot = scenario.hotspots.find((h) => h.id === active)
  const fallback = <ScenarioFallback scenario={scenario} reason="La scène 3D n’a pas pu démarrer sur cet appareil : voici sa version texte." />

  if (failed) return fallback

  return (
    <div data-testid="scenario3d-viewer">
      <div
        ref={box}
        role="img"
        aria-label={`Scène 3D, scénario fictif. ${scenario.description}`}
        className={cn(
          'relative overflow-hidden border border-hope/40 bg-void',
          compact ? 'h-[320px] sm:h-[380px] lg:h-[440px]' : 'h-[58dvh] max-h-[640px] min-h-[320px]',
        )}
      >
        <Boundary fallback={fallback}>
          <Canvas
            frameloop={animated ? 'always' : 'demand'}
            dpr={[1, coarse ? 1.25 : 1.75]}
            shadows="percentage"
            camera={{ position: [...scenario.camera], fov: 42, near: 0.1, far: 70 }}
            gl={{ antialias: !coarse, powerPreference: 'low-power', alpha: false }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener('webglcontextlost', (e) => {
                e.preventDefault()
                setFailed(true)
              })
            }}
          >
            <color attach="background" args={[scenario.sky]} />
            <AdaptiveDpr />
            <AnimContext.Provider value={animated}>
              <QualityContext.Provider value={{ coarse }}>
                <Scene />
              </QualityContext.Provider>
              {scenario.hotspots.map((h) => (
                <Marker key={h.id} spot={h} active={h.id === active} onSelect={select} color={COLORS.hope} />
              ))}
            </AnimContext.Provider>
            <OrbitControls
              ref={controls}
              makeDefault
              enablePan={false}
              enableDamping={animated}
              dampingFactor={0.08}
              minDistance={3.5}
              maxDistance={15}
              minPolarAngle={0.25}
              maxPolarAngle={Math.PI / 2 - 0.08}
              autoRotate={autoRotate && animated}
              autoRotateSpeed={0.9}
              target={[...scenario.target]}
              touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE }}
              onStart={() => {
                moving.current = false
                if (compact) setAutoRotate(false)
              }}
            />
            <Rig controls={controls} goal={goal} moving={moving} reduced={reduced} />
          </Canvas>
        </Boundary>
        <p className="font-semibold pointer-events-none absolute left-2 top-2 border border-hope/50 bg-void/90 px-2 py-1 text-xs uppercase tracking-wider text-hope">
          <span aria-hidden="true">◇ </span>
          {compact ? 'Scénario fictif · illustration' : 'Scénario fictif · illustration, pas une prévision'}
        </p>
        {!compact && (
          <p className="pointer-events-none absolute bottom-2 left-2 max-w-[80%] bg-void/80 px-2 py-1 text-xs text-mist">
            Glissez pour tourner, molette ou pincement pour zoomer, touchez un repère ◇.
          </p>
        )}
      </div>

      <div className={cn('flex flex-wrap gap-2', compact ? 'mt-2' : 'mt-3')} role="group" aria-label="Commandes de la scène 3D">
        <button type="button" className={btn} onClick={() => turn(-0.5)}>
          Tourner ←
        </button>
        <button type="button" className={btn} onClick={() => turn(0.5)}>
          Tourner →
        </button>
        <button type="button" className={btn} onClick={() => zoom(0.8)} aria-label="Zoom avant">
          Zoom +
        </button>
        <button type="button" className={btn} onClick={() => zoom(1.25)} aria-label="Zoom arrière">
          Zoom −
        </button>
        <button type="button" className={btn} onClick={home}>
          Vue d’ensemble
        </button>
        {!reduced && (
          <button type="button" className={btn} aria-pressed={autoRotate} onClick={() => setAutoRotate((v) => !v)}>
            Rotation lente
          </button>
        )}
      </div>

      <div className={cn('grid gap-4', compact ? 'mt-3' : 'mt-6 gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]')}>
        <ul className={compact ? 'flex flex-wrap gap-2' : 'space-y-2'} aria-label="Repères pédagogiques">
          {scenario.hotspots.map((h, i) => (
            <li key={h.id} className={compact ? 'min-w-0' : undefined}>
              <button
                type="button"
                aria-pressed={h.id === active}
                onClick={() => select(h.id)}
                className={cn(
                  'flex min-h-11 items-center gap-3 border text-left transition-colors hover:border-hope',
                  compact ? 'px-3 py-2 text-sm' : 'w-full px-4 py-3',
                  h.id === active ? 'border-hope bg-hope/10' : 'border-white/15',
                )}
              >
                <span className="font-mono text-sm text-hope" aria-hidden="true">
                  {i + 1}
                </span>
                {h.title}
              </button>
            </li>
          ))}
        </ul>
        <div role="status" aria-live="polite" className={cn('border-l-2 border-hope pl-5', compact ? 'min-h-24' : 'min-h-28')} data-testid="scenario3d-info">
          {spot ? (
            <>
              <h3 className="font-display text-2xl font-bold">{spot.title}</h3>
              <p className="mt-2 leading-relaxed text-ink/90">{spot.text}</p>
            </>
          ) : (
            <p className="leading-relaxed text-mist">Choisissez un repère dans la liste ou touchez un losange dans la scène : la caméra s’en approche et le mécanisme est expliqué ici.</p>
          )}
        </div>
      </div>
    </div>
  )
}
