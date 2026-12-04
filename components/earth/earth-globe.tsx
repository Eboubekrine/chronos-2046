'use client'

/**
 * Globe de « Terre 2046 » : Terre 3D réaliste (React Three Fiber), module LOURD chargé à part par `earth-explorer.tsx`
 * via `import()` : jamais dans le JavaScript initial de la route.
 *
 * Images : cartes NASA Visible Earth (domaine public), optimisées en WebP (public/textures/earth/) : jour 2048 px
 * (1024 px sur mobile ou économie de données), lumières nocturnes, reflet des océans et une couche de nuages
 * générée (sans droits). Aucune texture externe : tout est servi par le site (CSP inchangée).
 *
 * Coûts maîtrisés : rendu à la demande (jamais en continu), pause hors écran / onglet masqué / mouvement réduit,
 * résolution plafonnée sur tactile, repli statique sans WebGL ou en cas d'échec.
 */

import { Component, useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Home, Pause, Play, ZoomIn, ZoomOut } from 'lucide-react'
import { SceneToolbar, ToolbarButton, ToolbarSeparator } from '@/components/ui/scene-toolbar'
import { getArchive, getRoom } from '@/lib/museum-data'
import { useReducedMotion } from '@/lib/motion'
import { hasWebGL } from '@/components/scenario3d/webgl'
import { GlobeStatic } from './globe-static'
import type { Era, Marker } from './earth-logic'

const DEG = Math.PI / 180
const DIST_DEFAULT = 4.3
const DIST_MIN = 2.2
const DIST_MAX = 6
const SUN = new THREE.Vector3(0.45, 0.3, 1).normalize()
const clampLat = (y: number) => Math.max(-70, Math.min(70, y))
const clampDist = (d: number) => Math.max(DIST_MIN, Math.min(DIST_MAX, d))

type Rot = [number, number]
export type GlobeTarget = { rot: Rot; n: number }
/** Point central du globe (degrés) et distance de la caméra. */
type View = { lon: number; lat: number; dist: number }
type Tween = { from: View; toLon: number; toLat: number; dLon: number; start: number }

/** Convention d3 `rotate([λ, φ])` de la navigation par région -> centre du globe. */
const centerOf = (rot: Rot) => ({ lon: -rot[0], lat: -rot[1] })

/** Latitude/longitude -> position sur la sphère (même convention que les UV de SphereGeometry : lon 0 sur +x). */
function latLon(lat: number, lon: number, r = 1): THREE.Vector3 {
  const la = lat * DEG
  const lo = lon * DEG
  return new THREE.Vector3(Math.cos(la) * Math.cos(lo) * r, Math.sin(la) * r, -Math.cos(la) * Math.sin(lo) * r)
}

// ---------------------------------------------------------------------------
// Textures
// ---------------------------------------------------------------------------

type Textures = { day: THREE.Texture; night: THREE.Texture; spec: THREE.Texture; clouds: THREE.Texture }

function useEarthTextures(small: boolean): { textures: Textures | null; failed: boolean } {
  const [textures, setTextures] = useState<Textures | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const loader = new THREE.TextureLoader()
    let cancelled = false
    let loaded: THREE.Texture[] = []
    const base = '/textures/earth/'
    Promise.all([
      loader.loadAsync(`${base}${small ? 'day_1k' : 'day_2k'}.webp`),
      loader.loadAsync(`${base}night_1k.webp`),
      loader.loadAsync(`${base}spec_1k.webp`),
      loader.loadAsync(`${base}clouds_1k.webp`),
    ]).then(
      ([day, night, spec, clouds]) => {
        loaded = [day, night, spec, clouds]
        if (cancelled) {
          loaded.forEach((t) => t.dispose())
          return
        }
        for (const t of [day, night]) t.colorSpace = THREE.SRGBColorSpace
        for (const t of loaded) {
          t.anisotropy = 8
          t.wrapS = THREE.RepeatWrapping
        }
        setTextures({ day, night, spec, clouds })
      },
      () => !cancelled && setFailed(true),
    )
    return () => {
      cancelled = true
      loaded.forEach((t) => t.dispose())
    }
  }, [small])
  return { textures, failed }
}

// ---------------------------------------------------------------------------
// Matériaux : Terre (jour/nuit, reflet des océans, liseré d'atmosphère) et halo
// ---------------------------------------------------------------------------

const EARTH_VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vN;
varying vec3 vW;
void main() {
  vUv = uv;
  vN = normalize(mat3(modelMatrix) * normal);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`

const EARTH_FRAG = /* glsl */ `
uniform sampler2D dayMap;
uniform sampler2D nightMap;
uniform sampler2D specMap;
uniform vec3 sunDir;
uniform vec3 atmo;
uniform float era;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vW;
void main() {
  vec3 n = normalize(vN);
  vec3 v = normalize(cameraPosition - vW);
  float ndl = dot(n, sunDir);
  float day = smoothstep(-0.2, 0.3, ndl);
  vec3 d = texture2D(dayMap, vUv).rgb;
  vec3 nl = texture2D(nightMap, vUv).rgb;
  float sp = texture2D(specMap, vUv).r;
  vec3 lit = d * (0.07 + day * (0.5 + 0.5 * max(ndl, 0.0)));
  vec3 city = mix(nl, nl * vec3(0.75, 1.25, 1.05), era) * (1.0 - day) * (1.15 + era * 1.4);
  vec3 h = normalize(sunDir + v);
  float glint = pow(max(dot(n, h), 0.0), 70.0) * sp * day * 0.6;
  float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  vec3 rim = atmo * fres * (0.25 + 0.95 * day);
  vec3 col = lit + city + vec3(glint) + rim;
  col = mix(col, col * vec3(0.93, 1.06, 1.0), era);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`

const GLOW_VERT = /* glsl */ `
varying vec3 vNormal;
void main() {
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

const GLOW_FRAG = /* glsl */ `
uniform vec3 atmo;
varying vec3 vNormal;
void main() {
  float i = pow(max(0.72 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 3.0);
  gl_FragColor = vec4(atmo, 1.0) * i * 1.7;
  #include <colorspace_fragment>
}`

const ATMO_REAL = new THREE.Color('#5AA9FF')
const ATMO_FUTURE = new THREE.Color('#5FE3B4')

/** Graticule (repères de latitude/longitude) : signature visuelle du futur imaginé. */
function graticuleGeometry() {
  const pts: number[] = []
  const seg = 5
  const push = (a: THREE.Vector3) => pts.push(a.x, a.y, a.z)
  for (let lat = -60; lat <= 60; lat += 20) {
    for (let lon = -180; lon < 180; lon += seg) {
      push(latLon(lat, lon, 1.003))
      push(latLon(lat, lon + seg, 1.003))
    }
  }
  for (let lon = -180; lon < 180; lon += 20) {
    for (let lat = -80; lat < 80; lat += seg) {
      push(latLon(lat, lon, 1.003))
      push(latLon(lat + seg, lon, 1.003))
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  return g
}

function starsGeometry() {
  const g = new THREE.BufferGeometry()
  const n = 420
  const a = new Float32Array(n * 3)
  let s = 46
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < n; i++) {
    const th = rnd() * Math.PI * 2
    const ph = Math.acos(2 * rnd() - 1)
    a.set([Math.sin(ph) * Math.cos(th) * 24, Math.cos(ph) * 24, Math.sin(ph) * Math.sin(th) * 24 - 6], i * 3)
  }
  g.setAttribute('position', new THREE.BufferAttribute(a, 3))
  return g
}

// ---------------------------------------------------------------------------
// Marqueurs : fait historique = losange plein, scénario fictif = losange creux
// ---------------------------------------------------------------------------

function Pin({ marker, selected, dim, onSelect, view }: { marker: Marker; selected: boolean; dim: boolean; onSelect: (id: string) => void; view: RefObject<View> }) {
  const archive = getArchive(marker.id)
  const room = archive ? getRoom(archive.room) : undefined
  const pos = useMemo(() => latLon(marker.lat, marker.lon, 1.007), [marker.lat, marker.lon])
  const quat = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), pos.clone().normalize()), [pos])
  const inner = useRef<THREE.Group>(null)
  const [hover, setHover] = useState(false)
  useFrame(() => {
    // Taille constante à l'écran quel que soit le zoom.
    inner.current?.scale.setScalar(view.current.dist / DIST_DEFAULT)
  })
  if (!room) return null
  const big = selected || hover
  const color = selected ? '#FFFFFF' : room.accent
  const opacity = dim && !selected ? 0.38 : 1
  const historic = marker.status === 'historique'
  return (
    <group position={pos} quaternion={quat}>
      <group ref={inner}>
        <mesh
          onClick={(e) => {
            e.stopPropagation()
            if (e.delta > 5) return
            onSelect(marker.id)
          }}
          onPointerOver={(e) => {
            e.stopPropagation()
            setHover(true)
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            setHover(false)
            document.body.style.cursor = ''
          }}
        >
          <circleGeometry args={[0.055, 10]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        <mesh scale={big ? 1.45 : 1} renderOrder={5}>
          {historic ? <circleGeometry args={[0.018, 4]} /> : <ringGeometry args={[0.012, 0.02, 4]} />}
          <meshBasicMaterial color={color} transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh scale={big ? 1.6 : 1} renderOrder={4}>
          <ringGeometry args={[0.031, 0.035, 24]} />
          <meshBasicMaterial color={room.accent} transparent opacity={0.6 * opacity} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>
    </group>
  )
}

// ---------------------------------------------------------------------------
// Scène
// ---------------------------------------------------------------------------

/** Expose le point central courant (suivi des tests et des outils d'accessibilité), sans re-rendu React. */
function publishCenter(el: HTMLElement | null, v: View) {
  if (el) el.dataset.center = `${v.lon.toFixed(1)},${v.lat.toFixed(1)},${v.dist.toFixed(2)}`
}

/** Avance l'interpolation vers une région (600 ms, sortie en cubique) ; vrai tant qu'elle est en cours. */
function advanceTween(v: View, tween: { current: Tween | null }): boolean {
  const tw = tween.current
  if (!tw) return false
  const t = Math.min(1, (performance.now() - tw.start) / 600)
  const e = 1 - Math.pow(1 - t, 3)
  v.lon = tw.from.lon + tw.dLon * e
  v.lat = tw.from.lat + (tw.toLat - tw.from.lat) * e
  if (t >= 1) tween.current = null
  return t < 1
}

/** Rotation lente (5°/s) ; renvoie vrai pour demander l'image suivante. */
function advanceSpin(v: View, dt: number): boolean {
  v.lon += dt * 5
  return true
}

type SceneProps = {
  view: RefObject<View>
  tween: RefObject<Tween | null>
  textures: Textures
  era: Era
  markers: readonly Marker[]
  selectedId: string | null
  onSelect: (id: string) => void
  reduced: boolean
  segments: number
  invalidateRef: RefObject<(() => void) | null>
  frame: RefObject<HTMLDivElement | null>
  /** Rotation lente du globe (vrai = en cours) ; pilotée par le bouton lecture/pause. */
  spin: RefObject<boolean>
}

function Scene({ view, tween, textures, era, markers, selectedId, onSelect, reduced, segments, invalidateRef, frame, spin }: SceneProps) {
  const invalidate = useThree((s) => s.invalidate)
  const yaw = useRef<THREE.Group>(null)
  const pitch = useRef<THREE.Group>(null)
  const clouds = useRef<THREE.Mesh>(null)
  const grat = useRef<THREE.LineSegments>(null)
  const earthMat = useRef<THREE.ShaderMaterial>(null)
  const glowMat = useRef<THREE.ShaderMaterial>(null)
  const eraMix = useRef(era === '2046' ? 1 : 0)
  const eraGoal = useRef(era === '2046' ? 1 : 0)

  const [earthUniforms] = useState(() => ({
    dayMap: { value: textures.day },
    nightMap: { value: textures.night },
    specMap: { value: textures.spec },
    sunDir: { value: SUN.clone() },
    atmo: { value: ATMO_REAL.clone() },
    era: { value: era === '2046' ? 1 : 0 },
  }))
  const [glowUniforms] = useState(() => ({ atmo: { value: ATMO_REAL.clone() } }))
  const gratGeo = useMemo(() => graticuleGeometry(), [])
  const starGeo = useMemo(() => starsGeometry(), [])
  useEffect(
    () => () => {
      gratGeo.dispose()
      starGeo.dispose()
      document.body.style.cursor = ''
    },
    [gratGeo, starGeo],
  )

  useEffect(() => {
    invalidateRef.current = invalidate
    invalidate()
  }, [invalidate, invalidateRef])

  useEffect(() => {
    eraGoal.current = era === '2046' ? 1 : 0
    invalidate()
  }, [era, invalidate])

  useFrame((state, dt) => {
    const v = view.current
    let busy = advanceTween(v, tween)
    if (spin.current && !tween.current) busy = advanceSpin(v, dt)
    if (yaw.current) yaw.current.rotation.y = -Math.PI / 2 - v.lon * DEG
    if (pitch.current) pitch.current.rotation.x = v.lat * DEG
    state.camera.position.z = v.dist

    const goal = eraGoal.current
    if (eraMix.current !== goal) {
      eraMix.current = reduced ? goal : eraMix.current + Math.sign(goal - eraMix.current) * Math.min(Math.abs(goal - eraMix.current), dt * 2.4)
      busy = busy || eraMix.current !== goal
    }
    const m = eraMix.current
    if (earthMat.current) {
      earthMat.current.uniforms.era.value = m
      earthMat.current.uniforms.atmo.value.lerpColors(ATMO_REAL, ATMO_FUTURE, m)
    }
    glowMat.current?.uniforms.atmo.value.lerpColors(ATMO_REAL, ATMO_FUTURE, m)
    if (grat.current) {
      grat.current.visible = m > 0.01
      ;(grat.current.material as THREE.LineBasicMaterial).opacity = 0.3 * m
    }
    // Nuages : dérive très lente, figée en mouvement réduit.
    if (clouds.current) clouds.current.rotation.y = reduced ? 0 : state.clock.elapsedTime * 0.006
    publishCenter(frame.current, v)
    if (busy) state.invalidate()
  })

  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[SUN.x * 10, SUN.y * 10, SUN.z * 10]} intensity={2.6} />
      <points geometry={starGeo}>
        <pointsMaterial color="#C4D6FF" size={1.3} sizeAttenuation={false} transparent opacity={0.6} depthWrite={false} />
      </points>
      <group ref={pitch}>
        <group ref={yaw}>
          <mesh
            onClick={(e) => e.stopPropagation()}
            onPointerOver={(e) => e.stopPropagation()}
          >
            <sphereGeometry args={[1, segments, Math.round(segments * 0.66)]} />
            <shaderMaterial ref={earthMat} vertexShader={EARTH_VERT} fragmentShader={EARTH_FRAG} uniforms={earthUniforms} />
          </mesh>
          <mesh ref={clouds} raycast={() => null}>
            <sphereGeometry args={[1.012, segments, Math.round(segments * 0.66)]} />
            <meshLambertMaterial color="#FFFFFF" alphaMap={textures.clouds} transparent opacity={0.72} depthWrite={false} />
          </mesh>
          <lineSegments ref={grat} geometry={gratGeo} visible={false} raycast={() => null}>
            <lineBasicMaterial color="#6FF0C0" transparent opacity={0} depthWrite={false} />
          </lineSegments>
          {markers.map((m) => (
            <Pin key={m.id} marker={m} selected={selectedId === m.id} dim={era === '2026' ? m.status === 'fiction' : m.status === 'historique'} onSelect={onSelect} view={view} />
          ))}
        </group>
      </group>
      <mesh scale={1.17} raycast={() => null}>
        <sphereGeometry args={[1, 48, 32]} />
        <shaderMaterial
          ref={glowMat}
          vertexShader={GLOW_VERT}
          fragmentShader={GLOW_FRAG}
          uniforms={glowUniforms}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          transparent
          depthWrite={false}
        />
      </mesh>
    </>
  )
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

// ---------------------------------------------------------------------------
// Composant exporté
// ---------------------------------------------------------------------------

const NUDGES = [
  { label: 'à gauche', dx: 10, dy: 0, Icon: ArrowLeft },
  { label: 'à droite', dx: -10, dy: 0, Icon: ArrowRight },
  { label: 'vers le haut', dx: 0, dy: -10, Icon: ArrowUp },
  { label: 'vers le bas', dx: 0, dy: 10, Icon: ArrowDown },
]

export type EarthGlobeProps = {
  /** Demande de pivot (n change à chaque demande) ; à l'insertion, le globe démarre directement sur `target.rot`. */
  target: GlobeTarget
  /** Époque affichée : 2026 (monde réel) ou 2046 (futur imaginé). */
  era: Era
  markers: readonly Marker[]
  selectedId: string | null
  onSelect: (id: string) => void
  description: string
}

export default function EarthGlobe({ target, era, markers, selectedId, onSelect, description }: EarthGlobeProps) {
  const reduced = useReducedMotion()
  const [webgl] = useState(() => hasWebGL())
  const [lost, setLost] = useState(false)
  const [coarse] = useState(() => window.matchMedia('(pointer: coarse)').matches)
  const [small] = useState(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    return window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 768 || Boolean(conn?.saveData)
  })
  const { textures, failed } = useEarthTextures(small)
  const [visible, setVisible] = useState(true)
  const [tabHidden, setTabHidden] = useState(false)

  const frame = useRef<HTMLDivElement>(null)
  const view = useRef<View>({ ...centerOf(target.rot), dist: DIST_DEFAULT })
  const tween = useRef<Tween | null>(null)
  const invalidateRef = useRef<(() => void) | null>(null)
  const spin = useRef(false)
  const [spinning, setSpinning] = useState(false)
  const lastN = useRef(target.n)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef<{ x: number; y: number; lon: number; lat: number; spread: number; dist: number; moved: boolean } | null>(null)

  const redraw = useCallback(() => invalidateRef.current?.(), [])

  // Pivot vers une région : instantané en mouvement réduit, interpolé (0,6 s) sinon. Jamais de rotation automatique.
  useEffect(() => {
    if (lastN.current === target.n) return
    lastN.current = target.n
    const c = centerOf(target.rot)
    const v = view.current
    if (reduced) {
      tween.current = null
      v.lon = c.lon
      v.lat = c.lat
    } else {
      const dLon = ((((c.lon - v.lon) % 360) + 540) % 360) - 180
      tween.current = { from: { ...v }, toLon: c.lon, toLat: c.lat, dLon, start: performance.now() }
    }
    redraw()
  }, [target, reduced, redraw])

  // Pause : hors écran ou onglet masqué, plus aucun rendu ; sinon la dérive des nuages redessine ~12 fois par seconde.
  useEffect(() => {
    const el = frame.current
    const io = typeof IntersectionObserver === 'undefined' || !el ? null : new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 })
    if (el) io?.observe(el)
    const onVis = () => setTabHidden(document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      io?.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])
  const animated = !reduced && visible && !tabHidden
  // La rotation lente s'arrête hors écran, onglet masqué ou en mouvement réduit.
  useEffect(() => {
    spin.current = spinning && animated
    redraw()
  }, [spinning, animated, redraw])
  useEffect(() => {
    if (!animated) return
    const id = window.setInterval(redraw, 90)
    return () => window.clearInterval(id)
  }, [animated, redraw])

  // Glisser pour tourner, pincer pour zoomer (suivi sur window : le geste continue hors du cadre).
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const p = pointers.current.get(e.pointerId)
      const g = gesture.current
      if (!p || !g) return
      p.x = e.clientX
      p.y = e.clientY
      const v = view.current
      if (pointers.current.size >= 2) {
        const [a, b] = [...pointers.current.values()]
        const spread = Math.hypot(a.x - b.x, a.y - b.y)
        if (g.spread > 0 && spread > 0) v.dist = clampDist((g.dist * g.spread) / spread)
        g.moved = true
        redraw()
        return
      }
      const dx = e.clientX - g.x
      const dy = e.clientY - g.y
      if (!g.moved && Math.hypot(dx, dy) < 5) return
      g.moved = true
      const k = 0.26 * (v.dist / DIST_DEFAULT)
      v.lon = g.lon - dx * k
      v.lat = clampLat(g.lat + dy * k)
      redraw()
    }
    const onUp = (e: PointerEvent) => {
      pointers.current.delete(e.pointerId)
      if (pointers.current.size === 0) gesture.current = null
      else if (pointers.current.size === 1) {
        const [rest] = [...pointers.current.values()]
        gesture.current = { x: rest.x, y: rest.y, lon: view.current.lon, lat: view.current.lat, spread: 0, dist: view.current.dist, moved: true }
      }
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [redraw])

  // Ctrl + molette (ou pincement du pavé tactile) : zoom sans piéger le défilement de la page.
  useEffect(() => {
    const el = frame.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      view.current.dist = clampDist(view.current.dist * Math.exp(e.deltaY * 0.004))
      redraw()
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  })

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    tween.current = null
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const v = view.current
    const pts = [...pointers.current.values()]
    const spread = pts.length >= 2 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0
    gesture.current = { x: e.clientX, y: e.clientY, lon: v.lon, lat: v.lat, spread, dist: v.dist, moved: false }
  }

  const nudge = (dx: number, dy: number) => {
    tween.current = null
    const v = view.current
    v.lon -= dx
    v.lat = clampLat(v.lat - dy)
    redraw()
  }
  const zoom = (f: number) => {
    view.current.dist = clampDist(view.current.dist * f)
    redraw()
  }
  /** Retour à la région courante, à la distance par défaut. */
  const reset = () => {
    const c = centerOf(target.rot)
    const v = view.current
    v.dist = DIST_DEFAULT
    if (reduced) {
      tween.current = null
      v.lon = c.lon
      v.lat = c.lat
    } else {
      const dLon = ((((c.lon - v.lon) % 360) + 540) % 360) - 180
      tween.current = { from: { ...v }, toLon: c.lon, toLat: c.lat, dLon, start: performance.now() }
    }
    redraw()
  }

  const c0 = centerOf(target.rot)
  if (!webgl || failed || lost) {
    return <GlobeStatic description={description} state={webgl ? 'failed' : 'fallback'} lon={c0.lon} lat={c0.lat} />
  }
  const fallback = <GlobeStatic description={description} state="failed" lon={c0.lon} lat={c0.lat} />
  const future = era === '2046'

  return (
    <>
      <div
        ref={frame}
        data-globe="ready"
        data-era={era}
        role="img"
        aria-label={description}
        onPointerDown={onPointerDown}
        className={
          'relative mx-auto mt-6 aspect-square w-full max-w-[640px] cursor-grab select-none overflow-hidden border active:cursor-grabbing ' +
          (future ? 'border-dashed border-hope/50' : 'border-gold/25')
        }
        style={{ contain: 'layout paint style', touchAction: 'pan-y', background: 'radial-gradient(circle at 50% 46%, #0c1d33 0%, #060b14 62%, #04070d 100%)' }}
      >
        {textures ? (
          <Boundary fallback={fallback}>
            <Canvas
              flat
              frameloop="demand"
              dpr={[1, coarse ? 1.5 : 2]}
              camera={{ position: [0, 0, DIST_DEFAULT], fov: 32, near: 0.1, far: 60 }}
              gl={{ antialias: !coarse, alpha: true, powerPreference: 'default' }}
              onCreated={({ gl }) => {
                gl.domElement.addEventListener('webglcontextlost', (e) => {
                  e.preventDefault()
                  setLost(true)
                })
              }}
            >
              <Scene
                view={view}
                tween={tween}
                textures={textures}
                era={era}
                markers={markers}
                selectedId={selectedId}
                onSelect={onSelect}
                reduced={reduced}
                segments={coarse ? 56 : 96}
                invalidateRef={invalidateRef}
                frame={frame}
                spin={spin}
              />
            </Canvas>
          </Boundary>
        ) : (
          <p className="font-semibold absolute inset-0 flex items-center justify-center text-xs uppercase tracking-widest text-mist">Textures du globe en chargement…</p>
        )}
        <span
          className={
            'font-semibold pointer-events-none absolute left-2 top-2 bg-void/90 px-2 py-1 text-xs uppercase tracking-widest ' + (future ? 'text-hope' : 'text-gold')
          }
        >
          {future ? '◇ 2046 · futur imaginé · scénarios fictifs' : '◆ 2026 · monde réel · faits sourcés'}
        </span>
        <span className="pointer-events-none absolute left-2 top-11 hidden bg-void/70 px-1.5 py-0.5 text-[10px] text-mist sm:block">Glissez · zoomez · touchez un repère</span>
        <span className="pointer-events-none absolute right-2 top-2 hidden bg-void/70 px-1.5 py-0.5 text-[10px] text-mist md:block">NASA Visible Earth · domaine public</span>
        <SceneToolbar label="Commandes du globe">
          {NUDGES.map(({ label, dx, dy, Icon }) => (
            <ToolbarButton key={label} label={`Pivoter ${label}`} onClick={() => nudge(dx, dy)}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </ToolbarButton>
          ))}
          <ToolbarSeparator />
          <ToolbarButton label="Zoom avant" onClick={() => zoom(0.8)}>
            <ZoomIn className="h-5 w-5" aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton label="Zoom arrière" onClick={() => zoom(1.25)}>
            <ZoomOut className="h-5 w-5" aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton label="Revenir à la région" onClick={reset}>
            <Home className="h-5 w-5" aria-hidden="true" />
          </ToolbarButton>
          {!reduced && (
            <ToolbarButton label={spinning ? 'Mettre la rotation en pause' : 'Lancer la rotation lente'} onClick={() => setSpinning((v) => !v)}>
              {spinning ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="h-5 w-5" aria-hidden="true" />}
            </ToolbarButton>
          )}
        </SceneToolbar>
      </div>
    </>
  )
}
