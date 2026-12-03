'use client'

import { createContext, useContext, useRef, useState, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { ScenarioHotspot, Vec3 } from '@/lib/scenarios-3d'

/**
 * Boîte à outils des scènes low-poly : matériaux partagés (flat shading, sans texture ni modèle externe), îlot, repères
 * cliquables et quelques éléments animés. Les animations sont désactivées (contexte `animated` faux) quand le visiteur
 * demande moins de mouvement ou quand la scène est hors écran.
 */
export const AnimContext = createContext(false)
export const useAnimated = () => useContext(AnimContext)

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
} as const

const standard = new Map<string, THREE.MeshStandardMaterial>()
/** Matériau opaque à facettes, partagé par couleur. */
export function flat(color: string, emissive?: string, intensity = 0.6): THREE.MeshStandardMaterial {
  const key = `${color}|${emissive ?? ''}|${intensity}`
  let m = standard.get(key)
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 1, metalness: 0 })
    if (emissive) {
      m.emissive = new THREE.Color(emissive)
      m.emissiveIntensity = intensity
    }
    standard.set(key, m)
  }
  return m
}

const basic = new Map<string, THREE.MeshBasicMaterial>()
/** Matériau lumineux (non éclairé) pour les signaux, repères et lumières de fenêtre. */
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

export function Lights() {
  return (
    <>
      <hemisphereLight args={['#BFD7FF', '#3A2F28', 1.1]} />
      <directionalLight position={[6, 9, 4]} intensity={2.2} color="#FFF1D6" />
    </>
  )
}

/** Diorama : disque à facettes posé sur un socle conique. */
export function Island({ top, side, radius = 6.2 }: { top: string; side: string; radius?: number }) {
  return (
    <group>
      <mesh position={[0, -0.25, 0]} material={flat(top)}>
        <cylinderGeometry args={[radius, radius, 0.5, 12]} />
      </mesh>
      <mesh position={[0, -1.7, 0]} rotation={[Math.PI, 0, 0]} material={flat(side)}>
        <coneGeometry args={[radius, 2.4, 12]} />
      </mesh>
    </group>
  )
}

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

/** Repère pédagogique : losange lumineux avec large zone de toucher (mobile), actif en blanc. */
export function Marker({ spot, active, onSelect, color }: { spot: ScenarioHotspot; active: boolean; onSelect: (id: string) => void; color: string }) {
  const [hover, setHover] = useState(false)
  const ref = useRef<THREE.Group>(null)
  const animated = useAnimated()
  const y = spot.position[1]
  useFrame(({ clock }) => {
    if (animated && ref.current) ref.current.position.y = y + Math.sin(clock.elapsedTime * 2 + y) * 0.08
  })
  const big = active || hover
  return (
    <group ref={ref} position={spot.position as [number, number, number]}>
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
        <sphereGeometry args={[0.6, 8, 6]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh scale={big ? 1.5 : 1}>
        <octahedronGeometry args={[0.2, 0]} />
        <meshBasicMaterial color={active ? '#FFFFFF' : color} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={big ? 1.5 : 1}>
        <ringGeometry args={[0.34, 0.4, 20]} />
        <meshBasicMaterial color={active ? '#FFFFFF' : color} transparent opacity={0.85} side={THREE.DoubleSide} depthWrite={false} />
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

export function Palm({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  return (
    <group position={position as [number, number, number]} scale={scale}>
      <mesh position={[0, 0.5, 0]} material={flat(COLORS.wood)}>
        <cylinderGeometry args={[0.05, 0.08, 1, 5]} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[Math.cos((i / 5) * Math.PI * 2) * 0.22, 1.02, Math.sin((i / 5) * Math.PI * 2) * 0.22]} rotation={[Math.sin((i / 5) * Math.PI * 2) * 0.9, 0, -Math.cos((i / 5) * Math.PI * 2) * 0.9]} material={flat(COLORS.green)}>
          <boxGeometry args={[0.1, 0.03, 0.55]} />
        </mesh>
      ))}
    </group>
  )
}

/** Petite maison à toit en pyramide ; fenêtre allumée si `lit`. */
export function House({ position, color = COLORS.sandLight, roof = COLORS.red, lit = false, scale = 1, rotationY = 0 }: { position: Vec3; color?: string; roof?: string; lit?: boolean; scale?: number; rotationY?: number }) {
  return (
    <group position={position as [number, number, number]} scale={scale} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.35, 0]} material={flat(color)}>
        <boxGeometry args={[0.9, 0.7, 0.8]} />
      </mesh>
      <mesh position={[0, 0.9, 0]} rotation={[0, Math.PI / 4, 0]} material={flat(roof)}>
        <coneGeometry args={[0.75, 0.45, 4]} />
      </mesh>
      <mesh position={[0, 0.38, 0.41]} material={lit ? glow(COLORS.gold) : flat(COLORS.dark)}>
        <planeGeometry args={[0.28, 0.28]} />
      </mesh>
    </group>
  )
}

/** Silhouette simple : corps capsule + tête. */
export function Person({ position, color = COLORS.cyan, scale = 1 }: { position: Vec3; color?: string; scale?: number }) {
  return (
    <group position={position as [number, number, number]} scale={scale}>
      <mesh position={[0, 0.4, 0]} material={flat(color)}>
        <capsuleGeometry args={[0.16, 0.4, 3, 6]} />
      </mesh>
      <mesh position={[0, 0.95, 0]} material={flat(COLORS.sandLight)}>
        <icosahedronGeometry args={[0.15, 0]} />
      </mesh>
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
