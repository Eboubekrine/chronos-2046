'use client'

import { createContext, useContext, useLayoutEffect, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { ScenarioHotspot, Vec3 } from '@/lib/scenarios-3d'

/**
 * Boîte à outils des scènes low-poly : matériaux partagés (flat shading, sans texture ni modèle externe), ciel, terrain,
 * ombres, repères cliquables et éléments animés. Les animations sont désactivées (contexte `animated` faux) quand le
 * visiteur demande moins de mouvement ou quand la scène est hors écran.
 */
export const AnimContext = createContext(false)
export const useAnimated = () => useContext(AnimContext)
/** Appareil tactile : cartes d'ombre plus petites. */
export const QualityContext = createContext({ coarse: false })

export const COLORS = {
  sand: '#C9A66B',
  sandDark: '#A8844F',
  sandLight: '#E0C690',
  green: '#3E9B6B',
  greenDark: '#2B7A55',
  sea: '#1F5F8B',
  seaLight: '#2F86B8',
  white: '#E8EDF2',
  grey: '#6B7A8F',
  dark: '#1B2536',
  cyan: '#54E6E7',
  gold: '#E9C77B',
  hope: '#50C99A',
  red: '#E0654F',
  paper: '#F1E7D0',
  wood: '#8A5E3B',
  adobe: '#D9B98A',
} as const

const standard = new Map<string, THREE.MeshStandardMaterial>()
/** Matériau opaque à facettes, partagé par couleur. */
export function flat(color: string, emissive?: string, intensity = 0.6): THREE.MeshStandardMaterial {
  const key = `${color}|${emissive ?? ''}|${intensity}`
  let m = standard.get(key)
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.95, metalness: 0 })
    if (emissive) {
      m.emissive = new THREE.Color(emissive)
      m.emissiveIntensity = intensity
    }
    standard.set(key, m)
  }
  return m
}

const basic = new Map<string, THREE.MeshBasicMaterial>()
/** Matériau lumineux (non éclairé) pour les signaux, vitres allumées et halos. */
export function glow(color: string, opacity = 1): THREE.MeshBasicMaterial {
  const key = `${color}|${opacity}`
  let m = basic.get(key)
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1, side: THREE.DoubleSide })
    basic.set(key, m)
  }
  return m
}

/** Libère les matériaux partagés quand le visualiseur se ferme. */
export function disposeKit() {
  for (const m of standard.values()) m.dispose()
  for (const m of basic.values()) m.dispose()
  standard.clear()
  basic.clear()
}

// ---------------------------------------------------------------------------
// Lumières, ciel, terrain
// ---------------------------------------------------------------------------

export type LightSetup = { sky: string; ground: string; sun: string; hemi?: number; sunI?: number; pos?: Vec3 }

/** Lumière d'ambiance + soleil avec ombres douces (cartes 1024, ou 512 sur tactile). */
export function Lights({ sky, ground, sun, hemi = 1, sunI = 2.4, pos = [6, 10, 7] }: LightSetup) {
  const { coarse } = useContext(QualityContext)
  const size = coarse ? 512 : 1024
  return (
    <>
      <hemisphereLight args={[sky, ground, hemi]} />
      <directionalLight
        position={pos as [number, number, number]}
        intensity={sunI}
        color={sun}
        castShadow
        shadow-mapSize={[size, size]}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
        shadow-camera-near={1}
        shadow-camera-far={42}
        shadow-bias={-0.0004}
        shadow-normalBias={0.05}
      />
    </>
  )
}

/** Active ombres portées et reçues sur tous les maillages éclairés du groupe (une seule fois, au montage). */
export function ShadowGroup({ children }: { children: ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  useLayoutEffect(() => {
    ref.current?.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.isMesh && (m.material as THREE.Material).type === 'MeshStandardMaterial') {
        m.castShadow = true
        m.receiveShadow = true
      }
    })
  }, [])
  return <group ref={ref}>{children}</group>
}

/** Dôme de ciel dégradé, soleil ou lune, étoiles optionnelles. */
export function SkyDome({ top, horizon, sun, stars = false }: { top: string; horizon: string; sun?: { position: Vec3; size: number; color: string }; stars?: boolean }) {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(50, 18, 12)
    const p = g.attributes.position
    const a = new THREE.Color(horizon)
    const b = new THREE.Color(top)
    const c = new THREE.Color()
    const colors = new Float32Array(p.count * 3)
    for (let i = 0; i < p.count; i++) {
      const t = THREE.MathUtils.clamp(p.getY(i) / 50, 0, 1)
      c.copy(a).lerp(b, Math.pow(t, 0.55))
      colors.set([c.r, c.g, c.b], i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return g
  }, [top, horizon])
  useEffect(() => () => geo.dispose(), [geo])
  const starGeo = useMemo(() => {
    if (!stars) return null
    const g = new THREE.BufferGeometry()
    const pts = new Float32Array(120 * 3)
    let s = 7
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < 120; i++) {
      const th = rnd() * Math.PI * 2
      const ph = 0.15 + rnd() * 1.1
      pts.set([Math.cos(th) * Math.cos(ph) * 46, Math.sin(ph) * 46, Math.sin(th) * Math.cos(ph) * 46], i * 3)
    }
    g.setAttribute('position', new THREE.BufferAttribute(pts, 3))
    return g
  }, [stars])
  useEffect(() => () => starGeo?.dispose(), [starGeo])
  return (
    <>
      <mesh geometry={geo} renderOrder={-2}>
        <meshBasicMaterial vertexColors side={THREE.BackSide} fog={false} depthWrite={false} />
      </mesh>
      {starGeo && (
        <points geometry={starGeo} renderOrder={-1}>
          <pointsMaterial color="#DDE8FF" size={1.8} sizeAttenuation={false} fog={false} depthWrite={false} />
        </points>
      )}
      {sun && (
        <mesh position={sun.position as [number, number, number]} renderOrder={-1}>
          <sphereGeometry args={[sun.size, 12, 8]} />
          <meshBasicMaterial color={sun.color} fog={false} depthWrite={false} />
        </mesh>
      )}
    </>
  )
}

/** Hauteur du terrain en (x, z) : plat au centre (là où sont posées les constructions), vallonné vers l'horizon. */
export function terrainY(x: number, z: number, amp = 1.2, flatR = 9) {
  const t = THREE.MathUtils.smoothstep(Math.hypot(x, z), flatR, flatR + 10)
  return t * amp * (1 + 0.5 * (Math.sin(x * 0.31 + 1) + Math.cos(z * 0.27) + 0.7 * Math.sin((x - z) * 0.17)))
}

/** Sol à facettes : plat au centre, collines douces vers l'horizon (le brouillard le fond dans le ciel). */
export function Terrain({ color, amp = 1.2, flatR = 9 }: { color: string; amp?: number; flatR?: number }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(100, 100, 46, 46)
    g.rotateX(-Math.PI / 2)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setY(i, terrainY(p.getX(i), p.getZ(i), amp, flatR))
    return g
  }, [amp, flatR])
  useEffect(() => () => geo.dispose(), [geo])
  return <mesh geometry={geo} material={flat(color)} receiveShadow />
}

/** Mer à facettes dont la surface ondule doucement (immobile si l'animation est coupée). */
export function Sea({ color, y = -0.25 }: { color: string; y?: number }) {
  const animated = useAnimated()
  const mesh = useRef<THREE.Mesh>(null)
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(100, 100, 32, 32)
    g.rotateX(-Math.PI / 2)
    return g
  }, [])
  useEffect(() => () => geo.dispose(), [geo])
  useFrame(({ clock }) => {
    const p = mesh.current?.geometry.attributes.position
    if (!animated || !p) return
    const t = clock.elapsedTime
    for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 0.45 + t * 0.9) * 0.07 + Math.cos(p.getZ(i) * 0.4 + t * 1.1) * 0.07)
    p.needsUpdate = true
  })
  return (
    <mesh ref={mesh} geometry={geo} position={[0, y, 0]} receiveShadow>
      <meshStandardMaterial color={color} flatShading roughness={0.45} metalness={0.15} />
    </mesh>
  )
}

/** Petite série pseudo-aléatoire reproductible pour semer rochers, buissons et dunes autour de la scène. */
export function scatter(n: number, seed: number, r0: number, r1: number) {
  let a = seed
  const rnd = () => (a = (a * 16807) % 2147483647) / 2147483647
  return Array.from({ length: n }, () => {
    const th = rnd() * Math.PI * 2
    const r = r0 + rnd() * (r1 - r0)
    return { x: Math.cos(th) * r, z: Math.sin(th) * r, s: 0.6 + rnd() * 0.9, r: rnd() * Math.PI * 2 }
  })
}

type Ring = { n: number; seed: number; r0: number; r1: number; amp?: number; flatR?: number }

export function Rocks({ n, seed, r0, r1, amp, flatR, color = '#9A8F80' }: Ring & { color?: string }) {
  return (
    <>
      {scatter(n, seed, r0, r1).map((it, i) => (
        <mesh key={i} position={[it.x, terrainY(it.x, it.z, amp, flatR) + 0.1 * it.s, it.z]} rotation={[it.r, it.r * 2, 0]} scale={[it.s, it.s * 0.7, it.s * 0.9]} material={flat(color)}>
          <dodecahedronGeometry args={[0.45, 0]} />
        </mesh>
      ))}
    </>
  )
}

export function Shrubs({ n, seed, r0, r1, amp, flatR, color = '#7C9A3F' }: Ring & { color?: string }) {
  return (
    <>
      {scatter(n, seed, r0, r1).map((it, i) => (
        <group key={i} position={[it.x, terrainY(it.x, it.z, amp, flatR), it.z]} scale={it.s}>
          <mesh position={[0, 0.2, 0]} material={flat(color)}>
            <icosahedronGeometry args={[0.32, 0]} />
          </mesh>
          <mesh position={[0.25, 0.14, 0.1]} material={flat(i % 2 ? color : '#5F7F35')}>
            <icosahedronGeometry args={[0.2, 0]} />
          </mesh>
        </group>
      ))}
    </>
  )
}

export function Dunes({ n, seed, r0, r1, amp, flatR, color = COLORS.sandLight }: Ring & { color?: string }) {
  return (
    <>
      {scatter(n, seed, r0, r1).map((it, i) => (
        <mesh
          key={i}
          position={[it.x, terrainY(it.x, it.z, amp, flatR) - 0.15, it.z]}
          rotation={[0, it.r, 0]}
          scale={[it.s * 2.2, it.s * 1.1, it.s * 1.6]}
          material={flat(i % 3 ? color : COLORS.sand)}
          receiveShadow
        >
          <coneGeometry args={[1.8, 1.4, 7]} />
        </mesh>
      ))}
    </>
  )
}

/** Nuage low-poly qui dérive lentement (fixe si l'animation est coupée). */
export function Cloud({ position, scale = 1, speed = 0.18, color = '#FFFFFF', opacity = 0.9 }: { position: Vec3; scale?: number; speed?: number; color?: string; opacity?: number }) {
  const ref = useRef<THREE.Group>(null)
  const animated = useAnimated()
  useFrame(({ clock }) => {
    if (animated && ref.current) ref.current.position.x = ((position[0] + clock.elapsedTime * speed + 34) % 68) - 34
  })
  return (
    <group ref={ref} position={position as [number, number, number]} scale={scale}>
      {(
        [
          [0, 0, 0, 1.3],
          [1.2, -0.15, 0.2, 0.95],
          [-1.2, -0.2, -0.1, 0.9],
          [0.4, 0.45, 0, 0.85],
        ] as const
      ).map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} scale={[1.3, 0.7, 1]} material={glow(color, opacity)}>
          <icosahedronGeometry args={[r, 1]} />
        </mesh>
      ))}
    </group>
  )
}

// ---------------------------------------------------------------------------
// Animations
// ---------------------------------------------------------------------------

type Axis = 'x' | 'y' | 'z'

/** Rotation continue autour d'un axe (arrêtée quand `animated` est faux). */
export function Spin({ speed = 1, axis = 'y', position, rotation, children }: { speed?: number; axis?: Axis; position?: Vec3; rotation?: Vec3; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  const animated = useAnimated()
  useFrame((_, dt) => {
    if (animated && ref.current) ref.current.rotation[axis] += dt * speed
  })
  return (
    <group ref={ref} position={position as [number, number, number] | undefined} rotation={rotation as [number, number, number] | undefined}>
      {children}
    </group>
  )
}

/** Léger va-et-vient vertical. */
export function Bob({ amp = 0.12, speed = 1.4, phase = 0, position, children }: { amp?: number; speed?: number; phase?: number; position: Vec3; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  const animated = useAnimated()
  useFrame(({ clock }) => {
    if (animated && ref.current) ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * speed + phase) * amp
  })
  return (
    <group ref={ref} position={position as [number, number, number]}>
      {children}
    </group>
  )
}

/** Ondes qui s'étendent (signal, alerte). Immobile : trois anneaux fixes. */
export function Waves({ position, color = COLORS.cyan, rotation = [Math.PI / 2, 0, 0] }: { position: Vec3; color?: string; rotation?: Vec3 }) {
  const rings = useRef<(THREE.Mesh | null)[]>([])
  const animated = useAnimated()
  useFrame(({ clock }) => {
    if (!animated) return
    rings.current.forEach((m, i) => {
      if (!m) return
      const k = (clock.elapsedTime * 0.5 + i / 3) % 1
      m.scale.setScalar(0.4 + k * 1.6)
      ;(m.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - k)
    })
  })
  return (
    <group position={position as [number, number, number]} rotation={rotation as [number, number, number]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            rings.current[i] = el
          }}
          scale={0.7 + i * 0.5}
        >
          <ringGeometry args={[0.45, 0.5, 20]} />
          <meshBasicMaterial color={color} transparent opacity={0.6 - i * 0.15} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

/** Repère pédagogique : losange lumineux toujours visible (même derrière un objet), grande zone de toucher (mobile). */
export function Marker({ spot, active, onSelect, color }: { spot: ScenarioHotspot; active: boolean; onSelect: (id: string) => void; color: string }) {
  const [hover, setHover] = useState(false)
  const ref = useRef<THREE.Group>(null)
  const animated = useAnimated()
  const y = spot.position[1]
  useFrame(({ clock }) => {
    if (animated && ref.current) ref.current.position.y = y + Math.sin(clock.elapsedTime * 2 + y) * 0.08
  })
  const big = active || hover
  const c = active ? '#FFFFFF' : color
  return (
    <group ref={ref} position={spot.position as [number, number, number]} renderOrder={30}>
      <mesh
        onClick={(e) => {
          e.stopPropagation()
          onSelect(spot.id)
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
        <sphereGeometry args={[0.65, 8, 6]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} depthTest={false} />
      </mesh>
      <mesh scale={big ? 1.5 : 1} renderOrder={31}>
        <octahedronGeometry args={[0.22, 0]} />
        <meshBasicMaterial color={c} transparent depthTest={false} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={big ? 1.5 : 1} renderOrder={31}>
        <ringGeometry args={[0.36, 0.43, 20]} />
        <meshBasicMaterial color={c} transparent opacity={0.9} side={THREE.DoubleSide} depthWrite={false} depthTest={false} />
      </mesh>
    </group>
  )
}

// ---------------------------------------------------------------------------
// Éléments de décor réutilisables
// ---------------------------------------------------------------------------

export function Tree({ position, scale = 1, color = COLORS.green }: { position: Vec3; scale?: number; color?: string }) {
  return (
    <group position={position as [number, number, number]} scale={scale}>
      <mesh position={[0, 0.25, 0]} material={flat(COLORS.wood)}>
        <cylinderGeometry args={[0.06, 0.09, 0.5, 5]} />
      </mesh>
      <mesh position={[0, 0.85, 0]} material={flat(color)}>
        <coneGeometry args={[0.38, 0.9, 6]} />
      </mesh>
      <mesh position={[0, 1.3, 0]} material={flat(color)}>
        <coneGeometry args={[0.26, 0.6, 6]} />
      </mesh>
    </group>
  )
}

/** Acacia sahélien : tronc incliné et houppier large et plat. */
export function Acacia({ position, scale = 1, rotationY = 0 }: { position: Vec3; scale?: number; rotationY?: number }) {
  return (
    <group position={position as [number, number, number]} scale={scale} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.6, 0]} rotation={[0, 0, 0.1]} material={flat(COLORS.wood)}>
        <cylinderGeometry args={[0.07, 0.13, 1.2, 5]} />
      </mesh>
      <mesh position={[0.28, 1.15, 0]} rotation={[0, 0, -0.75]} material={flat(COLORS.wood)}>
        <cylinderGeometry args={[0.04, 0.06, 0.6, 5]} />
      </mesh>
      <mesh position={[0.1, 1.45, 0]} scale={[1.5, 0.4, 1.5]} material={flat('#7C9A3F')}>
        <icosahedronGeometry args={[0.75, 1]} />
      </mesh>
      <mesh position={[-0.55, 1.25, 0.15]} scale={[1, 0.32, 1]} material={flat('#5F7F35')}>
        <icosahedronGeometry args={[0.6, 1]} />
      </mesh>
    </group>
  )
}

export function Palm({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  return (
    <group position={position as [number, number, number]} scale={scale}>
      <mesh position={[0, 0.55, 0]} rotation={[0, 0, 0.06]} material={flat(COLORS.wood)}>
        <cylinderGeometry args={[0.05, 0.09, 1.1, 5]} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 0.3, 1.1, Math.sin(a) * 0.3]} rotation={[Math.sin(a) * 0.95, -a + Math.PI / 2, 0]} material={flat(i % 2 ? COLORS.green : COLORS.greenDark)}>
            <boxGeometry args={[0.14, 0.03, 0.7]} />
          </mesh>
        )
      })}
      <mesh position={[0, 1.08, 0]} material={flat(COLORS.wood)}>
        <icosahedronGeometry args={[0.1, 0]} />
      </mesh>
    </group>
  )
}

/** Maison à toit en pyramide, porte et fenêtres ; vitres allumées si `lit`. */
export function House({ position, color = COLORS.sandLight, roof = COLORS.red, lit = false, scale = 1, rotationY = 0 }: { position: Vec3; color?: string; roof?: string; lit?: boolean; scale?: number; rotationY?: number }) {
  const win = lit ? glow(COLORS.gold) : flat('#2A3548')
  return (
    <group position={position as [number, number, number]} scale={scale} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.36, 0]} material={flat(color)}>
        <boxGeometry args={[1, 0.72, 0.85]} />
      </mesh>
      <mesh position={[0, 0.04, 0]} material={flat(COLORS.sandDark)}>
        <boxGeometry args={[1.06, 0.08, 0.91]} />
      </mesh>
      <mesh position={[0, 0.93, 0]} rotation={[0, Math.PI / 4, 0]} material={flat(roof)}>
        <coneGeometry args={[0.82, 0.5, 4]} />
      </mesh>
      <mesh position={[0.28, 1.12, -0.12]} material={flat(COLORS.sandDark)}>
        <boxGeometry args={[0.12, 0.3, 0.12]} />
      </mesh>
      <mesh position={[-0.05, 0.28, 0.43]} material={flat(COLORS.wood)}>
        <planeGeometry args={[0.2, 0.46]} />
      </mesh>
      <mesh position={[-0.32, 0.44, 0.435]} material={win}>
        <planeGeometry args={[0.18, 0.2]} />
      </mesh>
      <mesh position={[0.26, 0.44, 0.435]} material={win}>
        <planeGeometry args={[0.18, 0.2]} />
      </mesh>
      <mesh position={[0.505, 0.44, 0]} rotation={[0, Math.PI / 2, 0]} material={win}>
        <planeGeometry args={[0.2, 0.2]} />
      </mesh>
    </group>
  )
}

/** Silhouette simple : corps capsule + tête (+ chapeau ou foulard optionnel). */
export function Person({ position, color = COLORS.cyan, scale = 1, hat }: { position: Vec3; color?: string; scale?: number; hat?: string }) {
  return (
    <group position={position as [number, number, number]} scale={scale}>
      <mesh position={[0, 0.4, 0]} material={flat(color)}>
        <capsuleGeometry args={[0.16, 0.4, 3, 6]} />
      </mesh>
      <mesh position={[0, 0.95, 0]} material={flat('#C58F63')}>
        <icosahedronGeometry args={[0.15, 0]} />
      </mesh>
      {hat && (
        <mesh position={[0, 1.04, 0]} material={flat(hat)}>
          <sphereGeometry args={[0.16, 6, 4, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
      )}
    </group>
  )
}

export function Dune({ position, scale = [1, 1, 1], color = COLORS.sandLight }: { position: Vec3; scale?: Vec3; color?: string }) {
  return (
    <mesh position={position as [number, number, number]} scale={scale as [number, number, number]} material={flat(color)}>
      <coneGeometry args={[1.6, 1.1, 7]} />
    </mesh>
  )
}

/** Panneau solaire sur mât, incliné vers le soleil. */
export function SolarPanel({ position, rotationY = 0, scale = 1, tilt = 0.6 }: { position: Vec3; rotationY?: number; scale?: number; tilt?: number }) {
  return (
    <group position={position as [number, number, number]} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 0.22, 0]} material={flat(COLORS.grey)}>
        <cylinderGeometry args={[0.04, 0.05, 0.44, 5]} />
      </mesh>
      <group position={[0, 0.5, 0]} rotation={[-tilt, 0, 0]}>
        <mesh material={flat('#D5DDE6')}>
          <boxGeometry args={[0.86, 0.04, 0.56]} />
        </mesh>
        <mesh position={[0, 0.025, 0]} material={flat('#1D3A6B', '#2E63B5', 0.35)}>
          <boxGeometry args={[0.78, 0.02, 0.48]} />
        </mesh>
      </group>
    </group>
  )
}

/** Lampadaire à halo lumineux. */
export function Lamp({ position, color = COLORS.gold, height = 1.1 }: { position: Vec3; color?: string; height?: number }) {
  return (
    <group position={position as [number, number, number]}>
      <mesh position={[0, height / 2, 0]} material={flat(COLORS.dark)}>
        <cylinderGeometry args={[0.025, 0.04, height, 5]} />
      </mesh>
      <mesh position={[0, height + 0.05, 0]} material={glow(color)}>
        <icosahedronGeometry args={[0.07, 0]} />
      </mesh>
      <mesh position={[0, height + 0.05, 0]} material={glow(color, 0.18)}>
        <icosahedronGeometry args={[0.22, 0]} />
      </mesh>
    </group>
  )
}
