'use client'

import { useMemo, useRef, type ReactElement } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { SceneKind, Vec3 } from '@/lib/scenarios-3d'
import { Bob, COLORS, Dune, House, Island, Palm, Person, Spin, Tree, Waves, flat, glow, useAnimated } from './scene-kit'

/**
 * Six dioramas low-poly, un par scénario fictif. Géométries primitives à faible nombre de facettes, matériaux partagés,
 * aucun modèle ni texture à télécharger. Les repères pédagogiques sont ajoutés par le visualiseur (données de lib/scenarios-3d.ts).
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

// ---------------------------------------------------------------------------
// 1. Canopée sahélienne : corridor d'arbres, capteurs, alertes, données ouvertes
// ---------------------------------------------------------------------------
function CanopyScene() {
  const trees = Array.from({ length: 12 }, (_, i) => -4.6 + i * 0.84)
  const sensors = [-3.4, -2.2, -1, 0.2, 1.4]
  const nodes: Vec3[] = [
    [-3, 3.2, -3],
    [-1.5, 3.6, -3.4],
    [0, 3.3, -3],
    [1.5, 3.7, -3.4],
    [3, 3.2, -3],
  ]
  return (
    <>
      <Island top={COLORS.sand} side={COLORS.sandDark} />
      {trees.map((x, i) => (
        <Tree key={x} position={[x, 0, 0.5 + Math.sin(i * 0.8) * 0.15]} scale={0.7 + (i % 3) * 0.12} color={i % 2 ? COLORS.green : COLORS.greenDark} />
      ))}
      {sensors.map((x, i) => (
        <group key={x} position={[x, 0, 1.3]}>
          <mesh position={[0, 0.3, 0]} material={flat(COLORS.grey)}>
            <cylinderGeometry args={[0.03, 0.03, 0.6, 5]} />
          </mesh>
          <mesh position={[0, 0.62, 0]} rotation={[-0.5, 0, 0]} material={flat(COLORS.dark, COLORS.cyan, 0.3)}>
            <boxGeometry args={[0.28, 0.03, 0.2]} />
          </mesh>
          <mesh position={[0, 0.72, 0]} material={glow(i === 3 ? COLORS.red : COLORS.hope)}>
            <icosahedronGeometry args={[0.05, 0]} />
          </mesh>
        </group>
      ))}
      <House position={[2.6, 0, -1.2]} lit roof={COLORS.gold} rotationY={0.4} />
      <Waves position={[2.6, 1.6, -1.2]} color={COLORS.gold} />
      <Person position={[1.7, 0, -0.6]} color={COLORS.hope} scale={0.9} />
      {nodes.map((n, i) => (
        <group key={i}>
          <Bob position={n} phase={i} amp={0.1}>
            <mesh material={glow(COLORS.cyan)}>
              <icosahedronGeometry args={[0.16, 0]} />
            </mesh>
          </Bob>
          {i > 0 && <Between a={nodes[i - 1]} b={n} r={0.02} />}
        </group>
      ))}
      <Packets a={nodes[0]} b={nodes[4]} count={5} speed={0.2} color={COLORS.white} />
    </>
  )
}

// ---------------------------------------------------------------------------
// 2. Port d'hydrogène vert : éoliennes, solaire, électrolyse, village alimenté
// ---------------------------------------------------------------------------
function Turbine({ position, speed }: { position: Vec3; speed: number }) {
  return (
    <group position={position as [number, number, number]}>
      <mesh position={[0, 1.4, 0]} material={flat(COLORS.white)}>
        <cylinderGeometry args={[0.06, 0.13, 2.8, 6]} />
      </mesh>
      <mesh position={[0, 2.85, 0.05]} material={flat(COLORS.white)}>
        <boxGeometry args={[0.2, 0.2, 0.4]} />
      </mesh>
      <Spin axis="z" speed={speed} position={[0, 2.85, 0.28]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[0, 0, (i * Math.PI * 2) / 3]} position={[0, 0, 0]} material={flat(COLORS.white)}>
            <boxGeometry args={[0.12, 2.1, 0.03]} />
          </mesh>
        ))}
      </Spin>
    </group>
  )
}

function HydrogenScene() {
  return (
    <>
      <Island top={COLORS.sea} side="#14405E" radius={8.2} />
      <mesh position={[0, -0.12, 0]} material={flat(COLORS.sandLight)}>
        <cylinderGeometry args={[5.2, 5.6, 0.3, 10]} />
      </mesh>
      <Bob position={[-6, -0.2, 3.4]} amp={0.08} speed={1.1}>
        <mesh material={flat(COLORS.white)}>
          <boxGeometry args={[0.8, 0.2, 0.3]} />
        </mesh>
        <mesh position={[0, 0.3, 0]} material={flat(COLORS.red)}>
          <coneGeometry args={[0.18, 0.4, 3]} />
        </mesh>
      </Bob>
      <Turbine position={[-3.2, 0, -2.4]} speed={1.2} />
      <Turbine position={[-2, 0, -2.6]} speed={1} />
      <Turbine position={[-0.8, 0, -2.8]} speed={1.4} />
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => (
          <mesh key={`${r}${c}`} position={[-4 + c * 0.75, 0.3, 0.9 + r * 0.7]} rotation={[-0.6, 0, 0]} material={flat('#23406B', COLORS.cyan, 0.15)}>
            <boxGeometry args={[0.62, 0.04, 0.5]} />
          </mesh>
        )),
      )}
      <mesh position={[1.3, 0.5, 0]} material={flat(COLORS.grey)}>
        <boxGeometry args={[1.3, 1, 1.1]} />
      </mesh>
      <mesh position={[1.3, 1.05, 0]} material={flat(COLORS.dark)}>
        <boxGeometry args={[1.4, 0.1, 1.2]} />
      </mesh>
      {[0.5, -0.5].map((z) => (
        <mesh key={z} position={[2.55, 0.55, z]} material={flat(COLORS.white, COLORS.hope, 0.15)}>
          <cylinderGeometry args={[0.38, 0.38, 1.1, 8]} />
        </mesh>
      ))}
      <Between a={[1.9, 0.4, 0.25]} b={[2.3, 0.4, 0.4]} r={0.05} color={COLORS.grey} lit={false} />
      <Packets a={[-1, 2.6, -2.5]} b={[1.3, 1.2, 0]} count={4} color={COLORS.cyan} />
      <House position={[3.2, 0, 2.2]} lit roof={COLORS.red} rotationY={0.3} />
      <House position={[3.9, 0, 3]} lit roof={COLORS.gold} scale={0.85} rotationY={-0.2} />
      <House position={[2.4, 0, 3.1]} lit roof={COLORS.hope} scale={0.8} rotationY={0.7} />
      <Packets a={[2.1, 0.6, 0.6]} b={[3.4, 0.5, 2.1]} count={3} color={COLORS.gold} />
    </>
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
  return (
    <>
      <Island top="#3A4558" side="#22293A" radius={5.2} />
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
      <group position={[2.5, 0.85, 1]} rotation={[-0.25, -0.7, 0.05]}>
        <mesh material={flat(COLORS.dark)}>
          <boxGeometry args={[0.8, 1.5, 0.08]} />
        </mesh>
        <mesh position={[0, 0, 0.05]} material={glow(COLORS.cyan, 0.9)}>
          <planeGeometry args={[0.66, 1.3]} />
        </mesh>
        {zones.map(([, , c], i) => (
          <mesh key={i} position={[-0.2 + (i % 2) * 0.4, 0.4 - Math.floor(i / 2) * 0.4, 0.06]} material={glow(c)}>
            <circleGeometry args={[0.12, 8]} />
          </mesh>
        ))}
      </group>
      <Between a={[1.9, 1.3, 0.8]} b={[0.2, 0.2, 0.15]} r={0.01} color={COLORS.white} />
      <Person position={[3.2, 0, -2.2]} color={COLORS.white} scale={1.1} />
      <mesh position={[3.2, 1.45, -2.2]} material={flat(COLORS.hope)}>
        <boxGeometry args={[0.45, 0.32, 0.1]} />
      </mesh>
      <mesh position={[3.2, 1.7, -2.2]} material={flat(COLORS.gold)}>
        <torusGeometry args={[0.13, 0.03, 4, 8, Math.PI]} />
      </mesh>
      <Packets a={[2.5, 1.2, 0.9]} b={[3.2, 1.2, -2]} count={4} color={COLORS.gold} />
    </>
  )
}

// ---------------------------------------------------------------------------
// 4. Bouclier numérique citoyen : preuve sans révélation, clés locales, audits publics
// ---------------------------------------------------------------------------
function ShieldScene() {
  const ring = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2
    return [Math.cos(a) * 4.2, 0.8 + (i % 2) * 0.5, Math.sin(a) * 4.2] as Vec3
  })
  return (
    <>
      <Island top="#16233A" side="#0E1626" radius={5.4} />
      <mesh position={[0, 0.45, 0]} material={flat(COLORS.grey)}>
        <cylinderGeometry args={[0.5, 1.2, 0.9, 6]} />
      </mesh>
      <Spin speed={0.5} position={[0, 1.9, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={flat(COLORS.cyan, COLORS.cyan, 0.5)}>
          <cylinderGeometry args={[1.1, 1.1, 0.25, 6]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.14]} material={flat(COLORS.gold, COLORS.gold, 0.4)}>
          <cylinderGeometry args={[0.6, 0.6, 0.12, 6]} />
        </mesh>
      </Spin>
      {ring.map((p, i) => (
        <group key={i}>
          <mesh position={p as unknown as [number, number, number]} material={flat(i === 4 ? COLORS.gold : COLORS.grey, COLORS.cyan, 0.25)}>
            <icosahedronGeometry args={[i === 4 ? 0.3 : 0.2, 0]} />
          </mesh>
          <Between a={p} b={[0, 1.8, 0]} r={0.015} />
        </group>
      ))}
      <Spin speed={0.8} position={[0, 1.9, 0]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[Math.cos((i * Math.PI * 2) / 3) * 2, 0, Math.sin((i * Math.PI * 2) / 3) * 2]} material={glow(COLORS.white)}>
            <octahedronGeometry args={[0.08, 0]} />
          </mesh>
        ))}
      </Spin>
      <mesh position={[-3, 0.55, 1.5]} rotation={[0, 0.6, 0]} material={flat(COLORS.dark)}>
        <boxGeometry args={[0.7, 1.1, 0.08]} />
      </mesh>
      <mesh position={[-3, 0.55, 1.5]} rotation={[0, 0.6, 0]} material={glow(COLORS.cyan, 0.5)}>
        <planeGeometry args={[0.56, 0.95]} />
      </mesh>
      <Bob position={[-3, 1.4, 1.5]} amp={0.1}>
        <mesh material={flat(COLORS.gold, COLORS.gold, 0.4)}>
          <torusGeometry args={[0.16, 0.05, 5, 8]} />
        </mesh>
        <mesh position={[0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={flat(COLORS.gold, COLORS.gold, 0.4)}>
          <cylinderGeometry args={[0.04, 0.04, 0.4, 5]} />
        </mesh>
      </Bob>
      <Spin speed={0.4} position={[2.5, 1.5, 1]}>
        <mesh>
          <icosahedronGeometry args={[0.95, 1]} />
          <meshBasicMaterial color={COLORS.cyan} wireframe transparent opacity={0.7} />
        </mesh>
      </Spin>
      <mesh position={[2.5, 1.5, 1]} material={flat(COLORS.gold, COLORS.gold, 0.5)}>
        <icosahedronGeometry args={[0.28, 0]} />
      </mesh>
      <Spin axis="y" speed={0.6} position={[0, 1, -4.2]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={glow(COLORS.hope, 0.7)}>
          <torusGeometry args={[0.55, 0.025, 4, 16]} />
        </mesh>
      </Spin>
    </>
  )
}

// ---------------------------------------------------------------------------
// 5. Université ouverte du Sahel : bibliothèque, campus solaire, mentorat
// ---------------------------------------------------------------------------
function UniversityScene() {
  const books = [COLORS.red, COLORS.gold, COLORS.cyan, COLORS.hope]
  return (
    <>
      <Island top={COLORS.sandLight} side={COLORS.sandDark} radius={6} />
      <Dune position={[-4, 0.3, 2.6]} scale={[1, 0.8, 1]} color={COLORS.sand} />
      <Dune position={[4.2, 0.3, -2.4]} scale={[0.9, 0.7, 0.9]} color={COLORS.sand} />
      <group position={[-2.5, 0, -1.5]}>
        <mesh position={[0, 0.55, 0]} material={flat('#D9B98A')}>
          <boxGeometry args={[2.1, 1.1, 1.4]} />
        </mesh>
        {[-0.6, 0, 0.6].map((x) => (
          <mesh key={x} position={[x, 0.45, 0.71]} material={flat(COLORS.dark)}>
            <planeGeometry args={[0.32, 0.6]} />
          </mesh>
        ))}
        <mesh position={[0, 1.1, 0]} material={flat(COLORS.gold)}>
          <sphereGeometry args={[0.7, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        {[-1.2, 1.2].map((x) => (
          <group key={x} position={[x, 0, 0.5]}>
            <mesh position={[0, 0.8, 0]} material={flat('#D9B98A')}>
              <cylinderGeometry args={[0.18, 0.2, 1.6, 6]} />
            </mesh>
            <mesh position={[0, 1.8, 0]} material={flat(COLORS.gold)}>
              <coneGeometry args={[0.24, 0.4, 6]} />
            </mesh>
          </group>
        ))}
      </group>
      <Spin speed={0.5} position={[-2.5, 2.4, -1.5]}>
        {books.map((c, i) => (
          <Bob key={c} position={[Math.cos((i / 4) * Math.PI * 2) * 1.4, 0, Math.sin((i / 4) * Math.PI * 2) * 1.4]} phase={i} amp={0.1}>
            <mesh material={flat(c, c, 0.35)}>
              <boxGeometry args={[0.38, 0.06, 0.28]} />
            </mesh>
            <mesh position={[0, 0.06, 0]} material={glow(COLORS.white, 0.85)}>
              <boxGeometry args={[0.34, 0.05, 0.24]} />
            </mesh>
          </Bob>
        ))}
      </Spin>
      {[
        [2, 0, 1.2, 1],
        [3.1, 0, 1.9, 0.85],
        [2.4, 0, 2.6, 0.75],
      ].map(([x, y, z, s], i) => (
        <group key={i} position={[x, y, z]} scale={s}>
          <mesh position={[0, 0.5, 0]} material={flat(COLORS.white)}>
            <coneGeometry args={[0.8, 1, 6]} />
          </mesh>
          <mesh position={[0, 1.1, 0]} rotation={[-0.4, 0, 0]} material={flat('#23406B', COLORS.cyan, 0.2)}>
            <boxGeometry args={[0.9, 0.05, 0.6]} />
          </mesh>
        </group>
      ))}
      <group position={[1.4, 0, 3.5]} rotation={[0, 0.3, 0]}>
        <mesh position={[0, 0.4, 0]} material={flat(COLORS.hope)}>
          <boxGeometry args={[1.2, 0.5, 0.6]} />
        </mesh>
        {[-0.4, 0.4].map((x) => (
          <mesh key={x} position={[x, 0.15, 0.32]} rotation={[Math.PI / 2, 0, 0]} material={flat(COLORS.dark)}>
            <cylinderGeometry args={[0.15, 0.15, 0.1, 8]} />
          </mesh>
        ))}
      </group>
      <Person position={[0.2, 0, 2.7]} color={COLORS.gold} scale={1.25} />
      <Person position={[0.85, 0, 2.7]} color={COLORS.cyan} scale={0.85} />
      <Bob position={[0.5, 1.55, 2.7]} amp={0.06}>
        <mesh material={glow(COLORS.white, 0.85)}>
          <icosahedronGeometry args={[0.12, 0]} />
        </mesh>
      </Bob>
    </>
  )
}

// ---------------------------------------------------------------------------
// 6. Oasis atmosphériques : tour captant l'humidité, goutte-à-goutte, quotas communautaires
// ---------------------------------------------------------------------------
function OasisScene() {
  const palms: Vec3[] = []
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) palms.push([1.2 + c * 0.9, 0, 0.8 + r * 1.4])
  return (
    <>
      <Island top={COLORS.sandLight} side={COLORS.sandDark} radius={6.4} />
      <Dune position={[-4.2, 0.3, -2.6]} scale={[1.1, 0.9, 1]} color={COLORS.sand} />
      <Dune position={[4.6, 0.3, -2.2]} scale={[0.9, 0.7, 0.9]} color={COLORS.sand} />
      <group position={[-1.5, 0, -1]}>
        <mesh position={[0, 2.3, 0]} material={flat(COLORS.white)}>
          <cylinderGeometry args={[0.5, 0.9, 4.6, 8]} />
        </mesh>
        {[1.2, 2.2, 3.2, 4.1].map((y, i) => (
          <mesh key={y} position={[0, y, 0]} material={flat(i % 2 ? '#BFD7E8' : '#9CC3DD', COLORS.cyan, 0.12)}>
            <cylinderGeometry args={[1.25 - i * 0.12, 1.25 - i * 0.12, 0.14, 8]} />
          </mesh>
        ))}
        <mesh position={[0, 4.75, 0]} rotation={[-0.35, 0, 0]} material={flat('#23406B', COLORS.cyan, 0.3)}>
          <cylinderGeometry args={[0.9, 0.9, 0.06, 8]} />
        </mesh>
      </group>
      <Drops points={[[-2.3, 0.1, -1.2], [-0.7, 0.1, -0.8], [-1.5, 0.1, -0.1], [-1.5, 0.1, -1.9]]} top={3.6} size={0.07} />
      <Between a={[-0.9, 0.12, -0.6]} b={[1, 0.12, 1.3]} r={0.04} color={COLORS.seaLight} />
      {palms.map((p, i) => (
        <group key={i}>
          <Palm position={p} scale={0.9 + (i % 2) * 0.15} />
          <mesh position={[p[0] + 0.25, 0.04, p[2]]} material={flat(COLORS.seaLight)}>
            <cylinderGeometry args={[0.1, 0.1, 0.03, 6]} />
          </mesh>
        </group>
      ))}
      <Drops points={palms.map((p) => [p[0] + 0.25, 0.1, p[2]] as Vec3)} top={0.5} size={0.04} />
      <group position={[-3.2, 0, 2.5]}>
        <mesh position={[0, 0.25, 0]} material={flat('#9A8F80')}>
          <cylinderGeometry args={[0.55, 0.6, 0.5, 8]} />
        </mesh>
        <mesh position={[0, 0.5, 0]} material={flat(COLORS.seaLight)}>
          <cylinderGeometry args={[0.42, 0.42, 0.04, 8]} />
        </mesh>
        <mesh position={[0.9, 0.8, 0]} material={flat(COLORS.dark)}>
          <boxGeometry args={[0.18, 1.6, 0.1]} />
        </mesh>
        {[COLORS.hope, COLORS.gold, COLORS.red].map((c, i) => (
          <mesh key={c} position={[0.9, 0.3 + i * 0.45, 0.07]} material={flat(c, c, 0.4)}>
            <boxGeometry args={[0.12, 0.38, 0.04]} />
          </mesh>
        ))}
        <Bob position={[0.9, 1.2, 0.14]} amp={0.05}>
          <mesh material={glow(COLORS.white)}>
            <icosahedronGeometry args={[0.07, 0]} />
          </mesh>
        </Bob>
      </group>
      <House position={[-4.1, 0, 3.3]} roof={COLORS.red} scale={0.8} rotationY={0.5} />
      <Person position={[-2.4, 0, 3.2]} color={COLORS.hope} scale={0.9} />
      <Tree position={[4.4, 0, 2]} scale={0.7} color={COLORS.greenDark} />
    </>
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
