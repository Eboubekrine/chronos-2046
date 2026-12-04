'use client'

import { useEffect, useMemo, useRef, type ReactElement, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { SceneKind, Vec3 } from '@/lib/scenarios-3d'
import {
  Acacia,
  Bob,
  COLORS,
  Cloud,
  Dunes,
  House,
  Lamp,
  Lights,
  Palm,
  Person,
  Rocks,
  Sea,
  ShadowGroup,
  Shrubs,
  SkyDome,
  SolarPanel,
  Spin,
  Terrain,
  Tree,
  Waves,
  flat,
  glow,
  scatter,
  useAnimated,
  type LightSetup,
} from './scene-kit'

/**
 * Six environnements low-poly, un par scénario fictif : ciel, brouillard d'horizon, terrain ou sol, ombres, décor dense autour
 * de l'action. Géométries primitives à faible nombre de facettes, matériaux partagés, aucun modèle ni texture à télécharger.
 * Les repères pédagogiques sont ajoutés par le visualiseur (données de lib/scenarios-3d.ts).
 */

/** Cylindre fin entre deux points (liaisons du réseau, tuyaux). */
function Between({ a, b, r = 0.03, color = COLORS.cyan, lit = true }: { a: Vec3; b: Vec3; r?: number; color?: string; lit?: boolean }) {
  const { position, quaternion, length } = useMemo(() => {
    const va = new THREE.Vector3(...a)
    const vb = new THREE.Vector3(...b)
    const dir = vb.clone().sub(va)
    return {
      position: va.clone().add(vb).multiplyScalar(0.5),
      quaternion: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()),
      length: dir.length(),
    }
  }, [a, b])
  return (
    <mesh position={position} quaternion={quaternion} material={lit ? glow(color, 0.7) : flat(color)}>
      <cylinderGeometry args={[r, r, length, 4]} />
    </mesh>
  )
}

/** Petits paquets lumineux qui circulent de `a` vers `b` (immobiles et répartis si `animated` est faux). */
function Packets({ a, b, color = COLORS.gold, count = 4, speed = 0.35, size = 0.07 }: { a: Vec3; b: Vec3; color?: string; count?: number; speed?: number; size?: number }) {
  const refs = useRef<(THREE.Mesh | null)[]>([])
  const animated = useAnimated()
  const place = (m: THREE.Mesh | null, t: number) => m?.position.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)
  useFrame(({ clock }) => {
    if (!animated) return
    refs.current.forEach((m, i) => place(m, (clock.elapsedTime * speed + i / count) % 1))
  })
  return (
    <group>
      {Array.from({ length: count }, (_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el
            place(el, (i + 0.5) / count)
          }}
          material={glow(color)}
        >
          <octahedronGeometry args={[size, 0]} />
        </mesh>
      ))}
    </group>
  )
}

/** Gouttes d'eau qui tombent de la hauteur `top` jusqu'au sol. */
function Drops({ points, top = 0.8, size = 0.06 }: { points: Vec3[]; top?: number; size?: number }) {
  const refs = useRef<(THREE.Mesh | null)[]>([])
  const animated = useAnimated()
  useFrame(({ clock }) => {
    if (!animated) return
    refs.current.forEach((m, i) => {
      if (!m) return
      const t = (clock.elapsedTime * 0.7 + i * 0.37) % 1
      m.position.y = points[i][1] + top * (1 - t)
      m.scale.setScalar(1 - t * 0.5)
    })
  })
  return (
    <group>
      {points.map((p, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          position={[p[0], p[1] + top * 0.5, p[2]]}
          material={glow(COLORS.seaLight)}
        >
          <icosahedronGeometry args={[size, 0]} />
        </mesh>
      ))}
    </group>
  )
}

type StageProps = {
  top: string
  horizon: string
  sun?: { position: Vec3; size: number; color: string }
  stars?: boolean
  fog?: [number, number]
  lights: LightSetup
  terrain?: { color: string; amp?: number; flatR?: number }
  backdrop?: ReactNode
  children: ReactNode
}

/** Cadre commun : brouillard de la couleur de l'horizon, ciel, lumières, sol, puis le décor dans un groupe qui projette des ombres. */
function Stage({ top, horizon, sun, stars, fog = [16, 42], lights, terrain, backdrop, children }: StageProps) {
  return (
    <>
      <fog attach="fog" args={[horizon, fog[0], fog[1]]} />
      <SkyDome top={top} horizon={horizon} sun={sun} stars={stars} />
      <Lights {...lights} />
      {terrain && <Terrain {...terrain} />}
      {backdrop}
      <ShadowGroup>{children}</ShadowGroup>
    </>
  )
}

/** Forme de bouclier extrudée (biseau léger), centrée. */
function ShieldMark({ scale = 1, color, emissive, intensity = 0.5 }: { scale?: number; color: string; emissive: string; intensity?: number }) {
  const geo = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(0, 1.2)
    s.lineTo(0.95, 0.85)
    s.lineTo(0.95, 0.1)
    s.quadraticCurveTo(0.9, -0.7, 0, -1.2)
    s.quadraticCurveTo(-0.9, -0.7, -0.95, 0.1)
    s.lineTo(-0.95, 0.85)
    s.closePath()
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 1, curveSegments: 4 })
    g.center()
    return g
  }, [])
  useEffect(() => () => geo.dispose(), [geo])
  return <mesh geometry={geo} scale={scale} material={flat(color, emissive, intensity)} />
}


// ---------------------------------------------------------------------------
// 1. Canopée sahélienne : corridor d'acacias, capteurs, alertes, données ouvertes
// ---------------------------------------------------------------------------
function CanopyScene() {
  const T = { amp: 1.5, flatR: 7 }
  const sensors = [-3.4, -2.2, -1, 0.2, 1.4]
  const saplings = Array.from({ length: 12 }, (_, i) => -4.6 + i * 0.84)
  const nodes: Vec3[] = [
    [-3, 3.2, -3],
    [-1.5, 3.6, -3.4],
    [0, 3.3, -3],
    [1.5, 3.7, -3.4],
    [3, 3.2, -3],
  ]
  return (
    <Stage
      top="#1B2B55"
      horizon="#F0A868"
      sun={{ position: [-16, 7, -36], size: 3.4, color: '#FFD59A' }}
      fog={[15, 40]}
      terrain={{ color: COLORS.sand, ...T }}
      lights={{ sky: '#FFD9B0', ground: '#5A4030', sun: '#FFC58A', hemi: 0.95, sunI: 2.7, pos: [6, 9, 7] }}
    >
      {/* Bande de terre reverdie qui porte le corridor */}
      <mesh position={[0, 0.015, 0.2]} rotation={[-Math.PI / 2, 0, 0]} material={flat('#98A05A')}>
        <planeGeometry args={[13.5, 3.4]} />
      </mesh>
      {[-5.8, -4.2, -2.6, -1, 0.6, 4.6, 5.9].map((x, i) => (
        <Acacia key={x} position={[x, 0, -0.9 + Math.sin(i * 1.7) * 0.25]} scale={1 + (i % 3) * 0.12} rotationY={i} />
      ))}
      {saplings.map((x, i) => (
        <Tree key={x} position={[x, 0, 0.45 + Math.sin(i * 0.8) * 0.12]} scale={0.5 + (i % 3) * 0.1} color={i % 2 ? '#6E9A3E' : COLORS.greenDark} />
      ))}
      {sensors.map((x, i) => (
        <group key={x} position={[x, 0, 1.3]}>
          <mesh position={[0, 0.33, 0]} material={flat(COLORS.grey)}>
            <cylinderGeometry args={[0.03, 0.04, 0.66, 5]} />
          </mesh>
          <mesh position={[0, 0.68, 0]} rotation={[-0.5, 0, 0]} material={flat('#1D3A6B', '#2E63B5', 0.3)}>
            <boxGeometry args={[0.32, 0.03, 0.22]} />
          </mesh>
          <mesh position={[0, 0.8, 0]} material={glow(i === 3 ? COLORS.red : COLORS.hope)}>
            <icosahedronGeometry args={[0.06, 0]} />
          </mesh>
          <mesh position={[0, 0.03, 0.15]} rotation={[-Math.PI / 2, 0, 0]} material={glow(i === 3 ? COLORS.red : COLORS.hope, 0.55)}>
            <circleGeometry args={[0.3, 10]} />
          </mesh>
        </group>
      ))}
      {/* Maison de la famille gardienne, antenne SMS */}
      <House position={[2.6, 0, -1.2]} lit roof={COLORS.gold} rotationY={0.4} scale={1.4} />
      <mesh position={[3.35, 1.1, -1.5]} material={flat(COLORS.grey)}>
        <cylinderGeometry args={[0.025, 0.04, 2.2, 5]} />
      </mesh>
      <Waves position={[3.35, 2.25, -1.5]} color={COLORS.gold} />
      <mesh position={[1.7, 0.2, -0.4]} material={flat(COLORS.wood)}>
        <cylinderGeometry args={[0.14, 0.11, 0.4, 6]} />
      </mesh>
      <Person position={[1.35, 0, -0.1]} color={COLORS.hope} scale={0.95} hat={COLORS.gold} />
      <Person position={[1.85, 0, 0.1]} color={COLORS.red} scale={0.62} />
      {/* Relais de données ouvertes */}
      {nodes.map((n, i) => (
        <group key={i}>
          <mesh position={[n[0], n[1] / 2 - 0.1, n[2]]} material={flat(COLORS.grey)}>
            <cylinderGeometry args={[0.035, 0.08, n[1] - 0.2, 5]} />
          </mesh>
          <mesh position={[n[0], 0.08, n[2]]} material={flat(COLORS.dark)}>
            <cylinderGeometry args={[0.28, 0.34, 0.16, 6]} />
          </mesh>
          <Bob position={n} phase={i} amp={0.08}>
            <mesh material={glow(COLORS.cyan)}>
              <icosahedronGeometry args={[0.17, 0]} />
            </mesh>
            <mesh material={glow(COLORS.cyan, 0.2)}>
              <icosahedronGeometry args={[0.36, 0]} />
            </mesh>
          </Bob>
          {i > 0 && <Between a={nodes[i - 1]} b={n} r={0.02} />}
        </group>
      ))}
      <Packets a={nodes[0]} b={nodes[4]} count={6} speed={0.2} color={COLORS.white} />
      <Dunes n={8} seed={3} r0={11} r1={21} {...T} />
      <Rocks n={12} seed={5} r0={6.2} r1={14} {...T} />
      <Shrubs n={18} seed={9} r0={5.8} r1={14} {...T} />
      <Cloud position={[-10, 13, -20]} scale={1.8} color="#FFE3C8" />
      <Cloud position={[8, 15, -24]} scale={2.2} color="#FFD3B0" speed={0.12} />
      <Cloud position={[22, 11, -14]} scale={1.4} color="#FFE3C8" speed={0.2} />
    </Stage>
  )
}

// ---------------------------------------------------------------------------
// 2. Port d'hydrogène vert : éoliennes, solaire, électrolyse, village alimenté
// ---------------------------------------------------------------------------
function Turbine({ position, speed, scale = 1 }: { position: Vec3; speed: number; scale?: number }) {
  return (
    <group position={position as [number, number, number]} scale={scale}>
      <mesh position={[0, 1.4, 0]} material={flat(COLORS.white)}>
        <cylinderGeometry args={[0.06, 0.13, 2.8, 7]} />
      </mesh>
      <mesh position={[0, 2.85, 0.05]} material={flat('#CFD8E0')}>
        <boxGeometry args={[0.2, 0.22, 0.46]} />
      </mesh>
      <Spin axis="z" speed={speed} position={[0, 2.85, 0.3]}>
        <mesh material={flat(COLORS.grey)}>
          <sphereGeometry args={[0.1, 6, 5]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, 0, (i * Math.PI * 2) / 3]}>
            <mesh position={[0, 0.7, 0]} material={flat(COLORS.white)}>
              <boxGeometry args={[0.12, 1.3, 0.025]} />
            </mesh>
          </group>
        ))}
      </Spin>
    </group>
  )
}

function HydrogenScene() {
  const panels: Vec3[] = []
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) panels.push([-5 + c * 1.05, 0.02, 0.5 + r * 1.05])
  return (
    <Stage
      top="#2C6DB3"
      horizon="#DCEBF5"
      sun={{ position: [14, 16, -36], size: 2.6, color: '#FFF2C4' }}
      fog={[18, 46]}
      lights={{ sky: '#D4E8FF', ground: '#7A6A50', sun: '#FFF3D6', hemi: 1.1, sunI: 2.9, pos: [7, 11, 6] }}
      backdrop={<Sea color="#2184B3" />}
    >
      {/* Côte : plage claire puis terre-plein */}
      <mesh position={[0, -0.2, 0]} material={flat('#E8D8A8')}>
        <cylinderGeometry args={[9.4, 9.8, 0.3, 16]} />
      </mesh>
      <mesh position={[0, -0.2, 0]} material={flat(COLORS.sandLight)}>
        <cylinderGeometry args={[7.9, 8.4, 0.5, 14]} />
      </mesh>
      {/* Éoliennes côtières et en mer */}
      {([
        [-4.6, 0, -1.6],
        [-3.4, 0, -2.2],
        [-2.2, 0, -2.7],
        [-1, 0, -3.2],
      ] as Vec3[]).map((p, i) => (
        <Turbine key={i} position={p} speed={1.1 + i * 0.12} scale={1.1} />
      ))}
      {([
        [3, -0.25, -10.5],
        [6.5, -0.25, -12],
        [-0.5, -0.25, -12],
        [-6, -0.25, -11],
      ] as Vec3[]).map((p, i) => (
        <group key={i}>
          <mesh position={[p[0], -0.05, p[2]]} material={flat('#E9C24A')}>
            <cylinderGeometry args={[0.35, 0.45, 0.5, 8]} />
          </mesh>
          <Turbine position={[p[0], 0.1, p[2]]} speed={0.9 + i * 0.1} scale={1.6} />
        </group>
      ))}
      {/* Champ solaire sur gravier */}
      <mesh position={[-3.5, 0.012, 1.55]} rotation={[-Math.PI / 2, 0, 0]} material={flat('#BFAE86')}>
        <planeGeometry args={[4.8, 3.6]} />
      </mesh>
      {panels.map((p, i) => (
        <SolarPanel key={i} position={p} tilt={0.55} />
      ))}
      {/* Usine d'électrolyse */}
      <group position={[1.3, 0, 0]}>
        <mesh position={[0, 0.5, 0]} material={flat('#DDE5EC')}>
          <boxGeometry args={[1.9, 1, 1.35]} />
        </mesh>
        <mesh position={[0, 1.06, 0]} rotation={[0, 0, 0.07]} material={flat(COLORS.dark)}>
          <boxGeometry args={[2.05, 0.1, 1.5]} />
        </mesh>
        <mesh position={[0, 0.55, 0.68]} material={glow(COLORS.cyan)}>
          <planeGeometry args={[1.5, 0.12]} />
        </mesh>
        {[-0.6, -0.25].map((x) => (
          <mesh key={x} position={[x, 1.55, -0.35]} material={flat(COLORS.grey)}>
            <cylinderGeometry args={[0.1, 0.14, 1, 7]} />
          </mesh>
        ))}
        {[-0.45, 0, 0.45].map((x) => (
          <mesh key={x} position={[x, 0.36, 1.05]} material={flat(COLORS.white, COLORS.cyan, 0.25)}>
            <cylinderGeometry args={[0.15, 0.15, 0.72, 8]} />
          </mesh>
        ))}
      </group>
      {[-0.8, 0.2, 1.2].map((z) => (
        <group key={z}>
          <mesh position={[3, 0.25, z]} material={flat(COLORS.grey)}>
            <cylinderGeometry args={[0.12, 0.18, 0.5, 6]} />
          </mesh>
          <mesh position={[3, 0.85, z]} material={flat(COLORS.white, COLORS.hope, 0.18)}>
            <sphereGeometry args={[0.5, 10, 8]} />
          </mesh>
          <Between a={[2.3, 0.3, z]} b={[3, 0.3, z]} r={0.04} color={COLORS.grey} lit={false} />
        </group>
      ))}
      <Between a={[2.3, 0.3, -0.8]} b={[2.3, 0.3, 1.2]} r={0.05} color={COLORS.grey} lit={false} />
      <Packets a={[-1, 2.8, -3.1]} b={[1.3, 1.2, 0]} count={4} color={COLORS.cyan} />
      <Packets a={[-2, 0.7, 1.4]} b={[0.4, 0.5, 0.6]} count={3} color={COLORS.gold} />
      {/* Réseau électrique et village */}
      {([
        [3.7, 0, 0.8],
        [4.9, 0, 1.7],
      ] as Vec3[]).map((p, i) => (
        <group key={i} position={p as [number, number, number]}>
          <mesh position={[0, 0.9, 0]} material={flat(COLORS.grey)}>
            <cylinderGeometry args={[0.03, 0.06, 1.8, 5]} />
          </mesh>
          <mesh position={[0, 1.7, 0]} material={flat(COLORS.grey)}>
            <boxGeometry args={[0.7, 0.04, 0.04]} />
          </mesh>
        </group>
      ))}
      <Between a={[2.2, 1.05, 0]} b={[3.7, 1.72, 0.8]} r={0.01} color={COLORS.gold} />
      <Between a={[3.7, 1.72, 0.8]} b={[4.9, 1.72, 1.7]} r={0.01} color={COLORS.gold} />
      <Between a={[4.9, 1.72, 1.7]} b={[4.1, 1.2, 3]} r={0.01} color={COLORS.gold} />
      <mesh position={[3.4, 0.025, 1.7]} rotation={[0, 0.5, 0]} material={flat('#4A5568')}>
        <boxGeometry args={[0.5, 0.03, 3.6]} />
      </mesh>
      <House position={[3.2, 0, 2.3]} lit roof={COLORS.red} rotationY={0.3} />
      <House position={[3.95, 0, 3.2]} lit roof={COLORS.gold} scale={0.9} rotationY={-0.2} />
      <House position={[2.4, 0, 3.2]} lit roof={COLORS.hope} scale={0.85} rotationY={0.7} />
      <House position={[5.1, 0, 2.9]} lit roof={COLORS.red} scale={0.9} rotationY={-0.5} />
      <House position={[4.7, 0, 4.3]} lit roof={COLORS.gold} scale={0.8} rotationY={0.2} />
      <Lamp position={[2.9, 0, 1.7]} />
      <Lamp position={[4.2, 0, 2.2]} />
      <Palm position={[1.4, 0, 3.9]} scale={1.1} />
      <Palm position={[6.1, 0, 3.6]} scale={1} />
      {/* Ponton et bateau */}
      <mesh position={[0.5, 0.0, 8.6]} material={flat(COLORS.wood)}>
        <boxGeometry args={[0.8, 0.1, 3.4]} />
      </mesh>
      {[7.2, 8.2, 9.2, 10].map((z) => (
        <mesh key={z} position={[0.5, -0.3, z]} material={flat(COLORS.dark)}>
          <cylinderGeometry args={[0.07, 0.07, 0.6, 5]} />
        </mesh>
      ))}
      <Bob position={[1.7, -0.18, 10.4]} amp={0.07} speed={1.1}>
        <mesh material={flat(COLORS.white)}>
          <boxGeometry args={[0.5, 0.22, 1.3]} />
        </mesh>
        <mesh position={[0, 0.24, -0.15]} material={flat(COLORS.red)}>
          <boxGeometry args={[0.36, 0.25, 0.4]} />
        </mesh>
        <mesh position={[0, -0.02, 0.75]} rotation={[Math.PI / 2, 0, 0]} material={flat(COLORS.white)}>
          <coneGeometry args={[0.25, 0.3, 4]} />
        </mesh>
      </Bob>
      <Rocks n={8} seed={21} r0={7.6} r1={9} amp={0} color="#B8A98A" />
      <Cloud position={[-12, 14, -20]} scale={2} />
      <Cloud position={[6, 16, -26]} scale={2.4} speed={0.12} />
      <Cloud position={[20, 12, -16]} scale={1.5} speed={0.2} />
    </Stage>
  )
}

// ---------------------------------------------------------------------------
// 3. Diagnostic universel : puce en papier, lecture par téléphone, résultat chiffré
// ---------------------------------------------------------------------------
function Droplet() {
  const ref = useRef<THREE.Mesh>(null)
  const animated = useAnimated()
  useFrame(({ clock }) => {
    if (animated && ref.current) ref.current.position.x = -1.7 + ((clock.elapsedTime * 0.35) % 1) * 1.15
  })
  return (
    <mesh ref={ref} position={[-1.4, 0.16, 0]} material={glow(COLORS.red)}>
      <icosahedronGeometry args={[0.1, 0]} />
    </mesh>
  )
}

function DiagnosticScene() {
  const zones: [number, number, string][] = [
    [-0.1, -0.55, COLORS.cyan],
    [0.2, -0.2, COLORS.gold],
    [0.2, 0.25, COLORS.hope],
    [-0.1, 0.6, COLORS.red],
  ]
  const vials = [COLORS.cyan, COLORS.red, COLORS.gold, COLORS.hope, COLORS.cyan, COLORS.gold, COLORS.red]
  return (
    <Stage
      top="#DCE8F2"
      horizon="#C5D4E0"
      fog={[26, 70]}
      lights={{ sky: '#FFFFFF', ground: '#9AA7B5', sun: '#FFF6E6', hemi: 1.25, sunI: 2.1, pos: [5, 10, 7] }}
    >
      {/* Salle : sol carrelé, deux murs, fenêtre, croix de santé, étagères */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={flat('#D3DCE3')}>
        <planeGeometry args={[60, 60]} />
      </mesh>
      <gridHelper args={[40, 40, '#B3C0CB', '#C0CBD5']} position={[0, 0.01, 0]} />
      <mesh position={[0.5, 2.5, -5.5]} material={flat('#EAF1F6')}>
        <boxGeometry args={[22, 5, 0.3]} />
      </mesh>
      <mesh position={[-6.5, 2.5, 0]} material={flat('#E3ECF2')}>
        <boxGeometry args={[0.3, 5, 18]} />
      </mesh>
      <mesh position={[0.5, 0.14, -5.3]} material={flat('#9FB0BF')}>
        <boxGeometry args={[22, 0.28, 0.12]} />
      </mesh>
      <mesh position={[-6.3, 0.14, 0]} material={flat('#9FB0BF')}>
        <boxGeometry args={[0.12, 0.28, 18]} />
      </mesh>
      <mesh position={[1.6, 2.7, -5.3]} material={flat(COLORS.white)}>
        <boxGeometry args={[3.4, 2.4, 0.14]} />
      </mesh>
      <mesh position={[1.6, 2.7, -5.2]} material={glow('#BFE4FF')}>
        <planeGeometry args={[3.1, 2.1]} />
      </mesh>
      <mesh position={[1.6, 2.7, -5.17]} material={flat(COLORS.white)}>
        <boxGeometry args={[0.06, 2.1, 0.04]} />
      </mesh>
      <mesh position={[1.6, 2.7, -5.17]} material={flat(COLORS.white)}>
        <boxGeometry args={[3.1, 0.06, 0.04]} />
      </mesh>
      <group position={[-2.8, 3.1, -5.3]}>
        <mesh material={flat(COLORS.hope, COLORS.hope, 0.25)}>
          <boxGeometry args={[1, 0.32, 0.1]} />
        </mesh>
        <mesh material={flat(COLORS.hope, COLORS.hope, 0.25)}>
          <boxGeometry args={[0.32, 1, 0.1]} />
        </mesh>
      </group>
      {[1.1, 1.9, 2.7].map((y, r) => (
        <group key={y}>
          <mesh position={[-6.15, y, 0.3]} material={flat(COLORS.wood)}>
            <boxGeometry args={[0.5, 0.07, 3.6]} />
          </mesh>
          {vials.map((c, k) => (
            <mesh key={k} position={[-6.1, y + 0.2, -1.3 + k * 0.46]} material={flat(c, c, 0.3)}>
              <cylinderGeometry args={[0.07, 0.07, 0.3 + ((k + r) % 3) * 0.06, 6]} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 0.012, 0.2]} material={flat('#8FB8B0')}>
        <boxGeometry args={[5.4, 0.02, 4]} />
      </mesh>
      {/* Paillasse */}
      <mesh position={[-0.5, 0.55, 0]} material={flat('#C9A87A')}>
        <boxGeometry args={[4.4, 0.12, 2.8]} />
      </mesh>
      {[-1.9, 1.9].flatMap((x) => [-1.2, 1.2].map((z) => [x, z])).map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[-0.5 + x, 0.27, z]} material={flat(COLORS.grey)}>
          <boxGeometry args={[0.12, 0.54, 0.12]} />
        </mesh>
      ))}
      {/* Puce de papier agrandie */}
      <group position={[0, 0.61, 0]}>
        <mesh position={[-0.5, 0.05, 0]} material={flat(COLORS.paper)}>
          <boxGeometry args={[3.2, 0.1, 2.2]} />
        </mesh>
        <mesh position={[-1.4, 0.12, 0]} material={flat('#3B5B8C')}>
          <boxGeometry args={[1.3, 0.03, 0.08]} />
        </mesh>
        {zones.map(([x, z, c]) => (
          <group key={c}>
            <mesh position={[-0.5 + x * 0.5, 0.12, z * 0.5]} material={flat('#3B5B8C')}>
              <boxGeometry args={[0.9 + x, 0.03, 0.06]} />
            </mesh>
            <mesh position={[0.4 + x * 0.8, 0.12, z]} material={flat(c, c, 0.5)}>
              <cylinderGeometry args={[0.2, 0.2, 0.05, 8]} />
            </mesh>
          </group>
        ))}
        <Droplet />
        <mesh position={[-2.2, 0.14, 0]} material={flat('#3B5B8C')}>
          <cylinderGeometry args={[0.18, 0.18, 0.05, 8]} />
        </mesh>
      </group>
      {/* Téléphone sur pied, lecture des couleurs */}
      <mesh position={[2.5, 0.04, 1]} material={flat(COLORS.dark)}>
        <cylinderGeometry args={[0.4, 0.45, 0.08, 8]} />
      </mesh>
      <mesh position={[2.5, 0.45, 1]} material={flat(COLORS.grey)}>
        <cylinderGeometry args={[0.04, 0.05, 0.85, 6]} />
      </mesh>
      <group position={[2.5, 1.55, 1]} rotation={[-0.25, -0.7, 0.05]}>
        <mesh material={flat(COLORS.dark)}>
          <boxGeometry args={[0.8, 1.5, 0.08]} />
        </mesh>
        <mesh position={[0, 0, 0.05]} material={glow('#6FD9F5', 0.95)}>
          <planeGeometry args={[0.66, 1.3]} />
        </mesh>
        {zones.map(([, , c], i) => (
          <mesh key={i} position={[-0.2 + (i % 2) * 0.4, 0.4 - Math.floor(i / 2) * 0.4, 0.06]} material={glow(c)}>
            <circleGeometry args={[0.12, 8]} />
          </mesh>
        ))}
      </group>
      <Between a={[2.2, 1.45, 0.85]} b={[0.4, 0.75, 0.2]} r={0.012} color={COLORS.white} />
      {/* Soignante et poste de travail */}
      <Person position={[3.2, 0, -2.2]} color={COLORS.white} scale={1.5} hat={COLORS.hope} />
      <mesh position={[3.05, 1.12, -1.8]} rotation={[-0.4, 0, 0]} material={flat(COLORS.dark)}>
        <boxGeometry args={[0.5, 0.34, 0.04]} />
      </mesh>
      <mesh position={[3.05, 1.125, -1.78]} rotation={[-0.4, 0, 0]} material={glow(COLORS.hope, 0.9)}>
        <planeGeometry args={[0.44, 0.28]} />
      </mesh>
      <mesh position={[3.2, 1.35, -2.1]} rotation={[0.3, 0, 0]} material={flat(COLORS.grey)}>
        <torusGeometry args={[0.15, 0.025, 4, 8, Math.PI]} />
      </mesh>
      <Packets a={[2.5, 1.55, 0.9]} b={[3.05, 1.15, -1.75]} count={5} color={COLORS.gold} />
      <mesh position={[3.6, 0.72, -4.4]} material={flat('#C9A87A')}>
        <boxGeometry args={[2.4, 0.1, 1]} />
      </mesh>
      {[-1, 1].map((x) => (
        <mesh key={x} position={[3.6 + x * 1.1, 0.36, -4.4]} material={flat(COLORS.grey)}>
          <boxGeometry args={[0.08, 0.72, 0.9]} />
        </mesh>
      ))}
      <mesh position={[3.6, 1.3, -4.6]} material={flat(COLORS.dark)}>
        <boxGeometry args={[1.1, 0.68, 0.06]} />
      </mesh>
      <mesh position={[3.6, 1.3, -4.56]} material={glow('#1D4F46')}>
        <planeGeometry args={[1, 0.58]} />
      </mesh>
      <mesh position={[3.6, 1.25, -4.54]} material={glow(COLORS.hope)}>
        <boxGeometry args={[0.22, 0.17, 0.02]} />
      </mesh>
      <mesh position={[3.6, 1.38, -4.54]} material={glow(COLORS.hope)}>
        <torusGeometry args={[0.07, 0.015, 4, 8, Math.PI]} />
      </mesh>
      {/* Chariot, plante, poubelle */}
      <group position={[-3.9, 0, -3.9]}>
        <mesh position={[0, 0.4, 0]} material={flat(COLORS.white)}>
          <boxGeometry args={[1, 0.8, 0.55]} />
        </mesh>
        {[COLORS.red, COLORS.cyan, COLORS.gold, COLORS.hope].map((c, i) => (
          <mesh key={c} position={[-0.3 + i * 0.2, 0.95, 0]} material={flat(c, c, 0.3)}>
            <cylinderGeometry args={[0.07, 0.07, 0.3, 6]} />
          </mesh>
        ))}
      </group>
      <mesh position={[-5.4, 0.25, -4.2]} material={flat('#B8613F')}>
        <cylinderGeometry args={[0.3, 0.22, 0.5, 7]} />
      </mesh>
      <Tree position={[-5.4, 0.45, -4.2]} scale={0.9} color={COLORS.green} />
      <mesh position={[-1.5, 0.3, -4.7]} material={flat(COLORS.grey)}>
        <cylinderGeometry args={[0.25, 0.2, 0.6, 8]} />
      </mesh>
    </Stage>
  )
}

// ---------------------------------------------------------------------------
// 4. Bouclier numérique citoyen : preuve sans révélation, clés locales, audits publics
// ---------------------------------------------------------------------------
function ShieldScene() {
  const T = { amp: 0.9, flatR: 12 }
  const ring = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2
    return [Math.cos(a) * 4.2, 1.1 + (i % 2) * 0.4, Math.sin(a) * 4.2] as Vec3
  })
  const skyline = scatter(24, 11, 21, 30)
  return (
    <Stage
      top="#050A18"
      horizon="#173A5C"
      stars
      sun={{ position: [22, 22, -34], size: 2, color: '#DBE8FF' }}
      fog={[14, 40]}
      terrain={{ color: '#0F1B2E', ...T }}
      lights={{ sky: '#6F93C8', ground: '#0C1220', sun: '#9EC3FF', hemi: 0.95, sunI: 1.7, pos: [5, 10, 6] }}
    >
      <gridHelper args={[22, 44, '#1D5A7A', '#122A40']} position={[0, 0.02, 0]} />
      {skyline.map((b, i) => (
        <mesh key={i} position={[b.x, b.s * 2.6 - 0.4, b.z]} material={flat('#0D1B33', '#1B4B73', 0.35)}>
          <boxGeometry args={[1.5 + b.s, b.s * 5.2, 1.5 + b.s]} />
        </mesh>
      ))}
      {/* Place centrale : socle, bouclier, anneaux */}
      <mesh position={[0, 0.12, 0]} material={flat('#1A2B45')}>
        <cylinderGeometry args={[2.3, 2.5, 0.24, 8]} />
      </mesh>
      <mesh position={[0, 0.34, 0]} material={flat('#22385A', COLORS.cyan, 0.15)}>
        <cylinderGeometry args={[1.5, 1.7, 0.2, 8]} />
      </mesh>
      <mesh position={[0, 0.46, 0]} rotation={[-Math.PI / 2, 0, 0]} material={glow(COLORS.cyan, 0.8)}>
        <ringGeometry args={[1.35, 1.45, 8]} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={glow(COLORS.cyan, 0.5)}>
        <ringGeometry args={[4.1, 4.25, 48]} />
      </mesh>
      <Bob position={[0, 2.1, 0]} amp={0.1} speed={1}>
        <Spin speed={0.45}>
          <ShieldMark scale={0.95} color="#2BA7C4" emissive={COLORS.cyan} intensity={0.45} />
          <group position={[0, 0, 0.17]}>
            <ShieldMark scale={0.55} color={COLORS.gold} emissive={COLORS.gold} intensity={0.5} />
            <mesh position={[0, 0.1, 0.12]} material={glow(COLORS.dark)}>
              <circleGeometry args={[0.13, 8]} />
            </mesh>
            <mesh position={[0, -0.12, 0.12]} material={glow(COLORS.dark)}>
              <planeGeometry args={[0.07, 0.24]} />
            </mesh>
          </group>
        </Spin>
      </Bob>
      <Spin speed={0.7} position={[0, 2.1, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={glow(COLORS.cyan, 0.65)}>
          <torusGeometry args={[1.7, 0.025, 4, 32]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[Math.cos((i * Math.PI * 2) / 3) * 1.7, 0, Math.sin((i * Math.PI * 2) / 3) * 1.7]} material={glow(COLORS.white)}>
            <octahedronGeometry args={[0.09, 0]} />
          </mesh>
        ))}
      </Spin>
      {/* Obélisques-serveurs reliés au bouclier */}
      {ring.map((p, i) => (
        <group key={i}>
          <mesh position={[p[0], p[1] / 2, p[2]]} material={flat(i === 4 ? '#3A3A2A' : '#1E2D48', i === 4 ? COLORS.gold : COLORS.cyan, 0.2)}>
            <cylinderGeometry args={[0.16, 0.3, p[1], 4]} />
          </mesh>
          <mesh position={[p[0], p[1] + 0.2, p[2]]} material={glow(i === 4 ? COLORS.gold : COLORS.cyan)}>
            <icosahedronGeometry args={[i === 4 ? 0.26 : 0.16, 0]} />
          </mesh>
          <Between a={[p[0], p[1] + 0.2, p[2]]} b={[0, 2.1, 0]} r={0.012} />
        </group>
      ))}
      <Packets a={[Math.cos(0) * 4.2, 1.3, 0]} b={[0, 2.1, 0]} count={3} color={COLORS.white} />
      <Packets a={[-4.2, 1.3, 0]} b={[0, 2.1, 0]} count={3} color={COLORS.white} speed={0.3} />
      {/* Clés sur l'appareil */}
      <mesh position={[-3, 0.45, 1.5]} material={flat('#1E2D48', COLORS.cyan, 0.2)}>
        <cylinderGeometry args={[0.5, 0.65, 0.9, 6]} />
      </mesh>
      <group position={[-3, 1.15, 1.5]} rotation={[-0.3, 0.6, 0]}>
        <mesh material={flat(COLORS.dark)}>
          <boxGeometry args={[0.55, 0.95, 0.07]} />
        </mesh>
        <mesh position={[0, 0, 0.04]} material={glow(COLORS.cyan, 0.7)}>
          <planeGeometry args={[0.45, 0.8]} />
        </mesh>
      </group>
      <Bob position={[-3, 1.8, 1.5]} amp={0.1}>
        <Spin speed={0.9}>
          <mesh material={flat(COLORS.gold, COLORS.gold, 0.5)}>
            <torusGeometry args={[0.16, 0.05, 5, 8]} />
          </mesh>
          <mesh position={[0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={flat(COLORS.gold, COLORS.gold, 0.5)}>
            <cylinderGeometry args={[0.04, 0.04, 0.4, 5]} />
          </mesh>
        </Spin>
      </Bob>
      {/* Preuve sans révélation : sphère dans sa cage */}
      <mesh position={[2.5, 0.5, 1]} material={flat('#1E2D48', COLORS.cyan, 0.2)}>
        <cylinderGeometry args={[0.55, 0.7, 1, 8]} />
      </mesh>
      <Spin speed={0.4} position={[2.5, 1.55, 1]}>
        <mesh>
          <icosahedronGeometry args={[0.95, 1]} />
          <meshBasicMaterial color={COLORS.cyan} wireframe transparent opacity={0.7} />
        </mesh>
      </Spin>
      <mesh position={[2.5, 1.55, 1]} material={flat(COLORS.gold, COLORS.gold, 0.6)}>
        <icosahedronGeometry args={[0.3, 0]} />
      </mesh>
      <Packets a={[2.5, 1.55, 1]} b={[0.6, 2.1, 0.2]} count={3} color={COLORS.hope} speed={0.25} size={0.09} />
      {/* Audits publics : portique et écrans de code */}
      {[-1.6, 1.6].map((x) => (
        <mesh key={x} position={[x, 1.2, -4.2]} material={flat('#1E2D48', COLORS.hope, 0.15)}>
          <boxGeometry args={[0.4, 2.4, 0.4]} />
        </mesh>
      ))}
      <mesh position={[0, 2.5, -4.2]} material={flat('#1E2D48', COLORS.hope, 0.15)}>
        <boxGeometry args={[3.6, 0.3, 0.45]} />
      </mesh>
      <Spin axis="y" speed={0.6} position={[0, 1.2, -4.2]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={glow(COLORS.hope, 0.8)}>
          <torusGeometry args={[0.6, 0.03, 4, 18]} />
        </mesh>
      </Spin>
      {[-2.9, 0, 2.9].map((x, i) => (
        <group key={x} position={[x, 1.7, -5.4]} rotation={[0, -x * 0.1, 0]}>
          <mesh material={flat('#0C1628', COLORS.cyan, 0.12)}>
            <boxGeometry args={[1.8, 1.1, 0.06]} />
          </mesh>
          {[0.36, 0.18, 0, -0.18, -0.36].map((y, k) => (
            <mesh key={y} position={[-0.7 + (0.45 + ((k * 3 + i) % 4) * 0.2) / 2, y, 0.04]} material={glow(k === 2 ? COLORS.hope : COLORS.cyan, 0.85)}>
              <planeGeometry args={[0.45 + ((k * 3 + i) % 4) * 0.2, 0.07]} />
            </mesh>
          ))}
        </group>
      ))}
      <Rocks n={10} seed={31} r0={5.5} r1={11} {...T} color="#243652" />
    </Stage>
  )
}

// ---------------------------------------------------------------------------
// 5. Université ouverte du Sahel : bibliothèque, campus solaire, mentorat
// ---------------------------------------------------------------------------
function UniversityScene() {
  const T = { amp: 1.6, flatR: 7.5 }
  const books = [COLORS.red, COLORS.gold, COLORS.cyan, COLORS.hope, COLORS.white, COLORS.gold]
  return (
    <Stage
      top="#3A2A55"
      horizon="#F2A56E"
      sun={{ position: [12, 6, -36], size: 3.2, color: '#FFC98A' }}
      fog={[15, 40]}
      terrain={{ color: COLORS.sandLight, ...T }}
      lights={{ sky: '#FFD9B0', ground: '#5A4030', sun: '#FFC58A', hemi: 0.95, sunI: 2.7, pos: [6, 9, 7] }}
    >
      {/* Bibliothèque ancienne */}
      <group position={[-2.5, 0, -1.5]} scale={1.15}>
        <mesh position={[0, 0.65, 0]} material={flat(COLORS.adobe)}>
          <boxGeometry args={[2.6, 1.3, 1.5]} />
        </mesh>
        {[-1.75, 1.75].map((x) => (
          <mesh key={x} position={[x, 0.45, 0.1]} material={flat('#CDA976')}>
            <boxGeometry args={[0.9, 0.9, 1.2]} />
          </mesh>
        ))}
        {[-1, -0.5, 0.5, 1].map((x) => (
          <mesh key={x} position={[x, 0.5, 0.76]} material={flat(COLORS.dark)}>
            <planeGeometry args={[0.3, 0.6]} />
          </mesh>
        ))}
        <mesh position={[0, 0.55, 0.77]} material={flat(COLORS.wood)}>
          <planeGeometry args={[0.45, 0.85]} />
        </mesh>
        <mesh position={[0, 1.3, 0]} material={flat(COLORS.adobe)}>
          <cylinderGeometry args={[0.8, 0.85, 0.3, 10]} />
        </mesh>
        <mesh position={[0, 1.45, 0]} material={flat(COLORS.gold)}>
          <sphereGeometry args={[0.8, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <mesh position={[0, 2.35, 0]} material={flat(COLORS.gold)}>
          <coneGeometry args={[0.06, 0.4, 5]} />
        </mesh>
        {[-1.35, 1.35].map((x) => (
          <group key={x} position={[x, 0, 0.55]}>
            <mesh position={[0, 1, 0]} material={flat(COLORS.adobe)}>
              <cylinderGeometry args={[0.15, 0.2, 2, 7]} />
            </mesh>
            <mesh position={[0, 1.7, 0]} rotation={[Math.PI / 2, 0, 0]} material={flat(COLORS.wood)}>
              <torusGeometry args={[0.22, 0.04, 4, 8]} />
            </mesh>
            <mesh position={[0, 2.25, 0]} material={flat(COLORS.gold)}>
              <coneGeometry args={[0.24, 0.5, 7]} />
            </mesh>
          </group>
        ))}
        {[0, 1].map((i) => (
          <mesh key={i} position={[0, 0.05 + i * 0.1, 1.0 - i * 0.15]} material={flat('#C9A876')}>
            <boxGeometry args={[1.4 - i * 0.3, 0.1, 0.5 - i * 0.1]} />
          </mesh>
        ))}
      </group>
      {[-4.7, -0.3].map((x, i) => (
        <mesh key={x} position={[x, 0.2, 0.9]} material={flat('#CDA976')}>
          <boxGeometry args={[i ? 1.2 : 1.6, 0.4, 0.14]} />
        </mesh>
      ))}
      <Spin speed={0.5} position={[-2.5, 3.05, -1.5]}>
        {books.map((c, i) => (
          <Bob key={i} position={[Math.cos((i / books.length) * Math.PI * 2) * 1.5, 0, Math.sin((i / books.length) * Math.PI * 2) * 1.5]} phase={i} amp={0.1}>
            <mesh material={flat(c, c, 0.4)}>
              <boxGeometry args={[0.4, 0.06, 0.3]} />
            </mesh>
            <mesh position={[0, 0.06, 0]} material={glow(COLORS.white, 0.85)}>
              <boxGeometry args={[0.36, 0.05, 0.26]} />
            </mesh>
          </Bob>
        ))}
      </Spin>
      <mesh position={[-2.5, 2.45, -1.5]} material={glow('#FFE7A8', 0.13)}>
        <cylinderGeometry args={[1.5, 0.5, 1.4, 12, 1, true]} />
      </mesh>
      {/* Campus solaire : tentes à toit photovoltaïque */}
      {([
        [2, 0, 1.1, 1.15],
        [3.2, 0, 1.9, 1],
        [2.3, 0, 2.7, 0.85],
      ] as [number, number, number, number][]).map(([x, y, z, s], i) => (
        <group key={i} position={[x, y, z]} scale={s} rotation={[0, i * 0.7, 0]}>
          <mesh position={[0, 0.55, 0]} material={flat(COLORS.white)}>
            <coneGeometry args={[0.95, 1.1, 6]} />
          </mesh>
          <mesh position={[0, 0.32, 0.8]} rotation={[0, 0, 0]} material={flat(COLORS.dark)}>
            <planeGeometry args={[0.3, 0.55]} />
          </mesh>
          <mesh position={[0, 1.2, 0]} rotation={[-0.45, 0, 0]} material={flat('#1D3A6B', '#2E63B5', 0.3)}>
            <boxGeometry args={[1, 0.05, 0.7]} />
          </mesh>
        </group>
      ))}
      <mesh position={[2.9, 0.02, 1.7]} rotation={[-Math.PI / 2, 0, 0]} material={flat('#C9A56E')}>
        <circleGeometry args={[2.4, 12]} />
      </mesh>
      {[[3.5, 0, 0.5], [4.2, 0, 1.1]].map(([x, y, z], i) => (
        <Person key={i} position={[x, y, z]} color={[COLORS.red, COLORS.hope][i]} scale={0.8} />
      ))}
      <group position={[1.4, 0, 3.7]} rotation={[0, 0.3, 0]}>
        <mesh position={[0, 0.45, 0]} material={flat(COLORS.hope)}>
          <boxGeometry args={[1.3, 0.55, 0.65]} />
        </mesh>
        <mesh position={[0.95, 0.35, 0]} material={flat(COLORS.white)}>
          <boxGeometry args={[0.5, 0.45, 0.62]} />
        </mesh>
        {[-0.45, 0.45, 0.95].map((x) => (
          <mesh key={x} position={[x, 0.15, 0.34]} rotation={[Math.PI / 2, 0, 0]} material={flat(COLORS.dark)}>
            <cylinderGeometry args={[0.15, 0.15, 0.1, 8]} />
          </mesh>
        ))}
        <mesh position={[-0.1, 0.85, 0]} rotation={[-0.25, 0, 0]} material={flat('#1D3A6B', '#2E63B5', 0.3)}>
          <boxGeometry args={[1.2, 0.04, 0.55]} />
        </mesh>
      </group>
      {/* Mentorat entre générations */}
      <Person position={[0.2, 0, 2.7]} color={COLORS.gold} scale={1.25} hat={COLORS.wood} />
      <Person position={[0.85, 0, 2.7]} color={COLORS.cyan} scale={0.85} />
      <Bob position={[0.5, 1.6, 2.7]} amp={0.06}>
        <mesh material={glow(COLORS.white, 0.9)}>
          <icosahedronGeometry args={[0.12, 0]} />
        </mesh>
      </Bob>
      <mesh position={[0.5, 0.2, 3.35]} material={flat(COLORS.wood)}>
        <boxGeometry args={[1.3, 0.1, 0.4]} />
      </mesh>
      <Lamp position={[-0.4, 0, 1.8]} color="#FFC070" height={1.3} />
      <Lamp position={[1.2, 0, 0.1]} color="#FFC070" height={1.3} />
      <Palm position={[-5.3, 0, 0.3]} scale={1.3} />
      <Palm position={[-4.6, 0, 1.4]} scale={1.1} />
      <Palm position={[1, 0, -3.4]} scale={1.2} />
      <Dunes n={9} seed={4} r0={11} r1={22} {...T} />
      <Rocks n={10} seed={8} r0={6.4} r1={14} {...T} />
      <Shrubs n={14} seed={13} r0={6} r1={14} {...T} color="#8AA04A" />
      <Cloud position={[-12, 13, -20]} scale={1.8} color="#FFD3B0" />
      <Cloud position={[9, 15, -24]} scale={2.2} color="#FFC2A0" speed={0.12} />
    </Stage>
  )
}

// ---------------------------------------------------------------------------
// 6. Oasis atmosphériques : tour captant l'humidité, goutte-à-goutte, quotas communautaires
// ---------------------------------------------------------------------------
function OasisScene() {
  const T = { amp: 1.8, flatR: 7.2 }
  const palms: Vec3[] = []
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) palms.push([1.2 + c * 0.9, 0, 0.8 + r * 1.4])
  return (
    <Stage
      top="#233A63"
      horizon="#F0B890"
      sun={{ position: [-14, 6, -36], size: 3, color: '#FFD6A0' }}
      fog={[15, 40]}
      terrain={{ color: COLORS.sandLight, ...T }}
      lights={{ sky: '#FFE0C0', ground: '#5A4535', sun: '#FFC890', hemi: 0.95, sunI: 2.7, pos: [6, 9, 7] }}
    >
      {/* Tour à capter l'humidité */}
      <group position={[-1.5, 0, -1]}>
        <mesh position={[0, 0.2, 0]} material={flat('#CFD8E0')}>
          <cylinderGeometry args={[1.3, 1.5, 0.4, 10]} />
        </mesh>
        <mesh position={[0, 2.4, 0]} material={flat(COLORS.white)}>
          <cylinderGeometry args={[0.5, 0.9, 4.4, 10]} />
        </mesh>
        {[1.2, 2.1, 3, 3.9].map((y, i) => (
          <mesh key={y} position={[0, y, 0]} material={flat(i % 2 ? '#BFD7E8' : '#9CC3DD', COLORS.cyan, 0.15)}>
            <cylinderGeometry args={[1.25 - i * 0.14, 1.25 - i * 0.14, 0.14, 10]} />
          </mesh>
        ))}
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[Math.cos((i * Math.PI) / 2) * 0.62, 2.2, Math.sin((i * Math.PI) / 2) * 0.62]} rotation={[0, -(i * Math.PI) / 2, 0]} material={glow(COLORS.cyan, 0.8)}>
            <planeGeometry args={[0.08, 2.2]} />
          </mesh>
        ))}
        <mesh position={[0, 4.75, 0]} rotation={[-0.35, 0, 0]} material={flat('#1D3A6B', '#2E63B5', 0.35)}>
          <cylinderGeometry args={[1, 1, 0.07, 10]} />
        </mesh>
        <mesh position={[0, 4.55, 0]} material={flat(COLORS.grey)}>
          <cylinderGeometry args={[0.1, 0.1, 0.4, 5]} />
        </mesh>
      </group>
      <Drops
        points={[
          [-2.3, 0.1, -1.3],
          [-0.7, 0.1, -0.8],
          [-1.5, 0.1, -0.1],
          [-1.5, 0.1, -1.9],
        ]}
        top={3.6}
        size={0.07}
      />
      {/* Bassin, canal et palmeraie irriguée goutte à goutte */}
      <mesh position={[-0.1, 0.04, 0.7]} material={flat('#9A8F80')}>
        <cylinderGeometry args={[1.25, 1.35, 0.1, 10]} />
      </mesh>
      <mesh position={[-0.1, 0.1, 0.7]} material={glow(COLORS.seaLight)}>
        <cylinderGeometry args={[1.05, 1.05, 0.02, 10]} />
      </mesh>
      <mesh position={[1.7, 0.05, 1.5]} material={flat(COLORS.seaLight, COLORS.cyan, 0.2)}>
        <boxGeometry args={[3.2, 0.05, 0.14]} />
      </mesh>
      <mesh position={[2, 0.015, 1.9]} rotation={[-Math.PI / 2, 0, 0]} material={flat('#8E9F52')}>
        <planeGeometry args={[3.4, 3.2]} />
      </mesh>
      {palms.map((p, i) => (
        <group key={i}>
          <Palm position={p} scale={0.95 + (i % 2) * 0.15} />
          <mesh position={[p[0] + 0.25, 0.04, p[2]]} material={flat(COLORS.seaLight)}>
            <cylinderGeometry args={[0.1, 0.1, 0.03, 6]} />
          </mesh>
          <Between a={[p[0] + 0.25, 0.05, p[2] + (p[2] < 1.5 ? 0.65 : -0.65)]} b={[p[0] + 0.25, 0.05, p[2]]} r={0.012} color={COLORS.seaLight} />
        </group>
      ))}
      <Drops points={palms.map((p) => [p[0] + 0.25, 0.1, p[2]] as Vec3)} top={0.5} size={0.04} />
      <Packets a={[-0.6, 0.12, 0.9]} b={[3.4, 0.12, 1.5]} count={4} color={COLORS.seaLight} size={0.05} />
      {/* Puits communautaire et jauge des quotas */}
      <group position={[-3.2, 0, 2.5]}>
        <mesh position={[0, 0.25, 0]} material={flat('#9A8F80')}>
          <cylinderGeometry args={[0.55, 0.62, 0.5, 8]} />
        </mesh>
        <mesh position={[0, 0.5, 0]} material={flat(COLORS.seaLight)}>
          <cylinderGeometry args={[0.42, 0.42, 0.04, 8]} />
        </mesh>
        {[-0.5, 0.5].map((x) => (
          <mesh key={x} position={[x, 0.85, 0]} material={flat(COLORS.wood)}>
            <boxGeometry args={[0.08, 0.7, 0.08]} />
          </mesh>
        ))}
        <mesh position={[0, 1.3, 0]} rotation={[0, 0, Math.PI / 4]} material={flat(COLORS.red)}>
          <boxGeometry args={[0.9, 0.06, 0.8]} />
        </mesh>
        <mesh position={[0.9, 0.8, 0]} material={flat(COLORS.dark)}>
          <boxGeometry args={[0.22, 1.6, 0.1]} />
        </mesh>
        {[COLORS.hope, COLORS.gold, COLORS.red].map((c, i) => (
          <mesh key={c} position={[0.9, 0.3 + i * 0.45, 0.07]} material={flat(c, c, 0.5)}>
            <boxGeometry args={[0.14, 0.38, 0.04]} />
          </mesh>
        ))}
        <Bob position={[0.9, 1.2, 0.14]} amp={0.05}>
          <mesh material={glow(COLORS.white)}>
            <icosahedronGeometry args={[0.08, 0]} />
          </mesh>
        </Bob>
      </group>
      <House position={[-4.4, 0, 3.4]} color="#D9B98A" roof="#B8613F" scale={0.9} rotationY={0.5} />
      <House position={[-5.1, 0, 1.9]} color="#CDA976" roof="#A8532F" scale={0.8} rotationY={0.9} />
      <House position={[-3.5, 0, 4.7]} color="#D9B98A" roof="#B8613F" scale={0.8} rotationY={0.2} />
      <Person position={[-2.4, 0, 3.3]} color={COLORS.hope} scale={0.95} hat={COLORS.gold} />
      <Person position={[-1.9, 0, 3.1]} color={COLORS.red} scale={0.7} />
      <Tree position={[4.7, 0, 2.2]} scale={0.8} color={COLORS.greenDark} />
      <Dunes n={9} seed={6} r0={10.5} r1={21} {...T} />
      <Rocks n={10} seed={12} r0={6.5} r1={14} {...T} />
      <Shrubs n={14} seed={17} r0={6} r1={14} {...T} color="#8AA04A" />
      <Cloud position={[-10, 14, -20]} scale={1.8} color="#FFD3B0" />
      <Cloud position={[10, 15, -24]} scale={2.2} color="#FFC2A0" speed={0.12} />
    </Stage>
  )
}

export const SCENES: Record<SceneKind, () => ReactElement> = {
  canopy: CanopyScene,
  hydrogen: HydrogenScene,
  diagnostic: DiagnosticScene,
  shield: ShieldScene,
  university: UniversityScene,
  oasis: OasisScene,
}
