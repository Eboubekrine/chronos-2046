'use client'

/**
 * Comparateur de « Terre 2046 » : deux globes côte à côte (2026 — Monde réel · 2046 — Futur imaginé), module LOURD
 * chargé à part par `earth-explorer.tsx` via `import()` : jamais dans le JavaScript initial de la route.
 *
 * Un seul canvas WebGL, deux vues (viewport + scissor) : un seul contexte GPU, un seul envoi de chaque texture, des
 * géométries et matériaux partagés, une seule boucle de rendu. Les deux globes lisent le MÊME état de caméra
 * (longitude, latitude, distance) : rotation, zoom, région et recentrage sont synchronisés par construction.
 * Sur mobile (< 768 px) : un seul globe plein cadre, l'époque se choisit avec la bascule de l'explorateur.
 *
 * Réel / fiction : le globe 2026 ne porte que des repères historiques ◆ (faits sourcés). Le globe 2046 ne porte que
 * des scénarios fictifs ◇, avec des couches explicitement imaginées : halos de scénario, fils thématiques (par année) et
 * grille de simulation. Le relief et les lumières nocturnes sont les cartes NASA réelles dans les deux cas.
 *
 * Images : cartes NASA Visible Earth (domaine public), optimisées en WebP (public/textures/earth/) : jour 2048 px
 * (1024 px sur mobile ou économie de données), lumières nocturnes, reflet des océans et une couche de nuages
 * générée (sans droits). Aucune texture externe : tout est servi par le site (CSP inchangée).
 *
 * Coûts maîtrisés : rendu à la demande (jamais en continu), pause hors écran / onglet masqué / mouvement réduit,
 * résolution plafonnée, repli statique sans WebGL ou en cas d'échec. Sélection des repères par projection écran
 * (aucun raycast par globe, cible tactile ≥ 44 px).
 */

import { Component, useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Home, Pause, Play, ZoomIn, ZoomOut } from 'lucide-react'
import { SceneToolbar, ToolbarButton, ToolbarSeparator } from '@/components/ui/scene-toolbar'
import { getArchive, getRoom } from '@/lib/museum-data'
import { useReducedMotion } from '@/lib/motion'
import { hasWebGL } from '@/components/scenario3d/webgl'
import { GlobeStatic, TOOLBAR_ROW } from './globe-static'
import type { Era, Marker } from './earth-logic'

const DEG = Math.PI / 180
const DIST_DEFAULT = 4.3
const DIST_MIN = 2.2
const DIST_MAX = 6
const SUN = new THREE.Vector3(0.45, 0.3, 1).normalize()
const clampLat = (y: number) => Math.max(-70, Math.min(70, y))
const clampDist = (d: number) => Math.max(DIST_MIN, Math.min(DIST_MAX, d))
const ERAS: readonly Era[] = ['2026', '2046']
/** Rayon de sélection d'un repère à l'écran (px) : 26 px = cible de 52 px, au-dessus des 44 px requis. */
const PICK_RADIUS = 26

type Rot = [number, number]
export type GlobeTarget = { rot: Rot; n: number }
/** Point central du globe (degrés) et distance de la caméra : état UNIQUE partagé par les deux globes. */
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

/** Éléments modifiés à chaque image par le pilote de rendu, un jeu par globe. */
type Rig = {
  scene: { current: THREE.Scene | null }
  yaw: { current: THREE.Group | null }
  pitch: { current: THREE.Group | null }
  clouds: { current: THREE.Mesh | null }
  /** Repères présents sur ce globe (sélection par projection écran). */
  pins: Map<string, THREE.Object3D>
}
const makeRig = (): Rig => ({ scene: { current: null }, yaw: { current: null }, pitch: { current: null }, clouds: { current: null }, pins: new Map() })

// ---------------------------------------------------------------------------
// Textures (chargées une seule fois, partagées par les deux globes)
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
// Matériaux : Terre (jour/nuit, crépuscule, reflet des océans, liseré fin), halo discret, zones de scénario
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
  float day = smoothstep(-0.18, 0.28, ndl);
  vec3 d = texture2D(dayMap, vUv).rgb;
  vec3 nl = texture2D(nightMap, vUv).rgb;
  float sp = texture2D(specMap, vUv).r;
  vec3 lit = d * (0.06 + day * (0.5 + 0.5 * max(ndl, 0.0)));
  // Crépuscule : léger teint chaud le long du terminateur.
  float tw = smoothstep(-0.12, 0.05, ndl) * (1.0 - smoothstep(0.05, 0.3, ndl));
  lit += d * vec3(0.55, 0.25, 0.1) * tw * 0.16;
  // 2046 (fiction) : agglomérations plus lumineuses, lumière blanc-bleu de type LED.
  vec3 city = mix(nl, nl * vec3(0.86, 1.08, 1.24), era) * (1.0 - day) * (1.1 + era * 0.9);
  vec3 h = normalize(sunDir + v);
  float glint = pow(max(dot(n, h), 0.0), 80.0) * sp * day * 0.35;
  float fres = pow(1.0 - max(dot(n, v), 0.0), 4.0);
  vec3 rim = atmo * fres * (0.05 + 0.4 * day);
  vec3 col = lit + city + vec3(glint) + rim;
  col = mix(col, col * vec3(0.95, 1.0, 1.05), era);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`

const GLOW_VERT = /* glsl */ `
varying vec3 vNormal;
void main() {
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

/** Halo fin, côté éclairé surtout : quelques pourcents du rayon, sans débordement lumineux. */
const GLOW_FRAG = /* glsl */ `
uniform vec3 atmo;
uniform vec3 sunDir;
varying vec3 vNormal;
void main() {
  float k = clamp(-vNormal.z / 0.34, 0.0, 1.0);
  vec3 sv = normalize((viewMatrix * vec4(sunDir, 0.0)).xyz);
  float lit = smoothstep(-0.35, 0.45, dot(vNormal, sv));
  float i = pow(k, 2.4) * 0.5 * (0.18 + 0.82 * lit);
  gl_FragColor = vec4(atmo, 1.0) * i;
  #include <colorspace_fragment>
}`

const ZONE_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

const ZONE_FRAG = /* glsl */ `
uniform vec3 color;
varying vec2 vUv;
void main() {
  float r = length(vUv - 0.5) * 2.0;
  float body = (1.0 - smoothstep(0.0, 1.0, r)) * 0.26;
  float edge = smoothstep(0.78, 0.9, r) * (1.0 - smoothstep(0.93, 1.0, r)) * 0.6;
  float a = body + edge;
  if (a < 0.01) discard;
  gl_FragColor = vec4(color, a);
  #include <colorspace_fragment>
}`

const ATMO_REAL = new THREE.Color('#5AA9FF')
const ATMO_FUTURE = new THREE.Color('#6CC4EC')

/** Graticule (repères de latitude/longitude) : couche « simulation » du futur imaginé. */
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

/** Ressources GPU communes aux deux globes : créées une fois, libérées ensemble. */
type Shared = {
  textures: Textures
  sphere: THREE.SphereGeometry
  cloudSphere: THREE.SphereGeometry
  glowSphere: THREE.SphereGeometry
  zone: THREE.CircleGeometry
  grat: THREE.BufferGeometry
  stars: THREE.BufferGeometry
  cloudMat: THREE.MeshLambertMaterial
  gratMat: THREE.LineBasicMaterial
  starMat: THREE.PointsMaterial
  dispose: () => void
}

function makeShared(textures: Textures, segments: number): Shared {
  const rings = Math.round(segments * 0.66)
  const sphere = new THREE.SphereGeometry(1, segments, rings)
  const cloudSphere = new THREE.SphereGeometry(1.012, Math.round(segments * 0.75), Math.round(rings * 0.75))
  const glowSphere = new THREE.SphereGeometry(1, 48, 32)
  const zone = new THREE.CircleGeometry(1, 48)
  const grat = graticuleGeometry()
  const stars = starsGeometry()
  const cloudMat = new THREE.MeshLambertMaterial({ color: '#FFFFFF', alphaMap: textures.clouds, transparent: true, opacity: 0.5, depthWrite: false })
  const gratMat = new THREE.LineBasicMaterial({ color: '#8FBFE0', transparent: true, opacity: 0.2, depthWrite: false })
  const starMat = new THREE.PointsMaterial({ color: '#C4D6FF', size: 1.3, sizeAttenuation: false, transparent: true, opacity: 0.6, depthWrite: false })
  return {
    textures,
    sphere,
    cloudSphere,
    glowSphere,
    zone,
    grat,
    stars,
    cloudMat,
    gratMat,
    starMat,
    dispose: () => {
      for (const o of [sphere, cloudSphere, glowSphere, zone, grat, stars, cloudMat, gratMat, starMat]) o.dispose()
    },
  }
}

// ---------------------------------------------------------------------------
// Repères : fait historique = losange plein (globe 2026), scénario fictif = losange creux (globe 2046)
// ---------------------------------------------------------------------------

function Pin({ marker, rig, selected, hovered, view }: { marker: Marker; rig: Rig; selected: boolean; hovered: boolean; view: RefObject<View> }) {
  const archive = getArchive(marker.id)
  const room = archive ? getRoom(archive.room) : undefined
  const pos = useMemo(() => latLon(marker.lat, marker.lon, 1.007), [marker.lat, marker.lon])
  const quat = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), pos.clone().normalize()), [pos])
  const outer = useRef<THREE.Group>(null)
  const inner = useRef<THREE.Group>(null)
  useEffect(() => {
    const o = outer.current
    if (!o) return
    rig.pins.set(marker.id, o)
    return () => {
      rig.pins.delete(marker.id)
    }
  }, [rig, marker.id])
  useFrame(() => {
    // Taille constante à l'écran quel que soit le zoom.
    inner.current?.scale.setScalar(view.current.dist / DIST_DEFAULT)
  })
  if (!room) return null
  const big = selected || hovered
  const color = selected ? '#FFFFFF' : room.accent
  const historic = marker.status === 'historique'
  return (
    <group ref={outer} position={pos} quaternion={quat}>
      <group ref={inner}>
        <mesh scale={big ? 1.45 : 1} renderOrder={5}>
          {historic ? <circleGeometry args={[0.018, 4]} /> : <ringGeometry args={[0.012, 0.02, 4]} />}
          <meshBasicMaterial color={color} transparent side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh scale={big ? 1.6 : 1} renderOrder={4}>
          <ringGeometry args={[0.031, 0.035, 24]} />
          <meshBasicMaterial color={room.accent} transparent opacity={0.6} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>
    </group>
  )
}

// ---------------------------------------------------------------------------
// Couches du futur imaginé : halos de scénario et fils thématiques (strictement dérivés des archives fictives affichées)
// ---------------------------------------------------------------------------

type Scenario = { id: string; lat: number; lon: number; year: number; room: string; accent: string }

function scenariosOf(markers: readonly Marker[]): Scenario[] {
  const out: Scenario[] = []
  for (const m of markers) {
    const a = getArchive(m.id)
    const r = a ? getRoom(a.room) : undefined
    if (a && r) out.push({ id: m.id, lat: m.lat, lon: m.lon, year: a.year, room: a.room, accent: r.accent })
  }
  return out
}

/** Halo illustratif posé sur la sphère autour d'un scénario fictif (couleur = salle). Ni mesure ni prévision. */
function ScenarioHalo({ s, shared }: { s: Scenario; shared: Shared }) {
  const pos = useMemo(() => latLon(s.lat, s.lon, 1.004), [s.lat, s.lon])
  const quat = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), pos.clone().normalize()), [pos])
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: ZONE_VERT,
        fragmentShader: ZONE_FRAG,
        uniforms: { color: { value: new THREE.Color(s.accent) } },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    [s.accent],
  )
  useEffect(() => () => mat.dispose(), [mat])
  return <mesh geometry={shared.zone} material={mat} position={pos} quaternion={quat} scale={0.085} renderOrder={3} raycast={() => null} />
}

/** Fil pointillé entre deux scénarios fictifs d'un même thème (ordre des années), arc de grand cercle surélevé. */
function ScenarioThread({ a, b, color }: { a: Scenario; b: Scenario; color: string }) {
  const line = useMemo(() => {
    const p0 = latLon(a.lat, a.lon).normalize()
    const p1 = latLon(b.lat, b.lon).normalize()
    const ang = p0.angleTo(p1)
    const lift = 0.03 + 0.1 * (ang / Math.PI)
    const pts: THREE.Vector3[] = []
    const steps = 40
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const p = ang < 1e-4 ? p0.clone() : p0.clone().multiplyScalar(Math.sin((1 - t) * ang) / Math.sin(ang)).add(p1.clone().multiplyScalar(Math.sin(t * ang) / Math.sin(ang)))
      pts.push(p.normalize().multiplyScalar(1.006 + lift * Math.sin(Math.PI * t)))
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts)
    const mat = new THREE.LineDashedMaterial({ color, dashSize: 0.025, gapSize: 0.022, transparent: true, opacity: 0.75, depthWrite: false })
    const l = new THREE.Line(geo, mat)
    l.computeLineDistances()
    l.raycast = () => null
    return l
  }, [a.lat, a.lon, b.lat, b.lon, color])
  useEffect(
    () => () => {
      line.geometry.dispose()
      ;(line.material as THREE.Material).dispose()
    },
    [line],
  )
  return <primitive object={line} />
}

function ScenarioOverlays({ markers, shared }: { markers: readonly Marker[]; shared: Shared }) {
  const scenarios = useMemo(() => scenariosOf(markers), [markers])
  const threads = useMemo(() => {
    const byRoom = new Map<string, Scenario[]>()
    for (const s of scenarios) byRoom.set(s.room, [...(byRoom.get(s.room) ?? []), s])
    const out: { key: string; a: Scenario; b: Scenario; color: string }[] = []
    for (const list of byRoom.values()) {
      const sorted = [...list].sort((x, y) => x.year - y.year)
      for (let i = 0; i < sorted.length - 1; i++) out.push({ key: `${sorted[i].id}>${sorted[i + 1].id}`, a: sorted[i], b: sorted[i + 1], color: sorted[i].accent })
    }
    return out
  }, [scenarios])
  return (
    <>
      <lineSegments geometry={shared.grat} material={shared.gratMat} raycast={() => null} />
      {scenarios.map((s) => (
        <ScenarioHalo key={s.id} s={s} shared={shared} />
      ))}
      {threads.map((t) => (
        <ScenarioThread key={t.key} a={t.a} b={t.b} color={t.color} />
      ))}
    </>
  )
}

// ---------------------------------------------------------------------------
// Un globe (une scène) : Terre, nuages, halo discret, repères et, pour 2046, couches fictives
// ---------------------------------------------------------------------------

function Globe({
  era,
  rig,
  shared,
  markers,
  selectedId,
  hoverId,
  view,
}: {
  era: Era
  rig: Rig
  shared: Shared
  markers: readonly Marker[]
  selectedId: string | null
  hoverId: string | null
  view: RefObject<View>
}) {
  const future = era === '2046'
  const atmo = future ? ATMO_FUTURE : ATMO_REAL
  const earthMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EARTH_VERT,
        fragmentShader: EARTH_FRAG,
        uniforms: {
          dayMap: { value: shared.textures.day },
          nightMap: { value: shared.textures.night },
          specMap: { value: shared.textures.spec },
          sunDir: { value: SUN.clone() },
          atmo: { value: atmo.clone() },
          era: { value: future ? 1 : 0 },
        },
      }),
    [shared, atmo, future],
  )
  const glowMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: GLOW_VERT,
        fragmentShader: GLOW_FRAG,
        uniforms: { atmo: { value: atmo.clone() }, sunDir: { value: SUN.clone() } },
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    [atmo],
  )
  useEffect(
    () => () => {
      earthMat.dispose()
      glowMat.dispose()
    },
    [earthMat, glowMat],
  )

  return (
    <scene ref={rig.scene}>
      <ambientLight intensity={0.3} />
      <directionalLight position={[SUN.x * 10, SUN.y * 10, SUN.z * 10]} intensity={2.6} />
      <points geometry={shared.stars} material={shared.starMat} raycast={() => null} />
      <group ref={rig.pitch}>
        <group ref={rig.yaw}>
          <mesh geometry={shared.sphere} material={earthMat} raycast={() => null} />
          <mesh ref={rig.clouds} geometry={shared.cloudSphere} material={shared.cloudMat} raycast={() => null} />
          {future && <ScenarioOverlays markers={markers} shared={shared} />}
          {markers.map((m) => (
            <Pin key={m.id} marker={m} rig={rig} selected={selectedId === m.id} hovered={hoverId === m.id} view={view} />
          ))}
        </group>
      </group>
      <mesh scale={1.06} geometry={shared.glowSphere} material={glowMat} raycast={() => null} />
    </scene>
  )
}

// ---------------------------------------------------------------------------
// Pilote : une seule boucle, un seul état de caméra, deux vues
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

type Layout = { dual: boolean; era: Era }
type Cameras = Record<Era, THREE.PerspectiveCamera>

type ScenesProps = {
  view: RefObject<View>
  tween: RefObject<Tween | null>
  textures: Textures
  layout: RefObject<Layout>
  real: readonly Marker[]
  fiction: readonly Marker[]
  selectedId: string | null
  hoverId: string | null
  reduced: boolean
  segments: number
  invalidateRef: RefObject<(() => void) | null>
  frame: RefObject<HTMLDivElement | null>
  /** Rotation lente du globe (vrai = en cours) ; pilotée par le bouton lecture/pause. */
  spin: RefObject<boolean>
  rigs: Record<Era, Rig>
  cameras: Cameras
}

function Scenes({ view, tween, textures, layout, real, fiction, selectedId, hoverId, reduced, segments, invalidateRef, frame, spin, rigs, cameras }: ScenesProps) {
  const invalidate = useThree((s) => s.invalidate)
  const shared = useMemo(() => makeShared(textures, segments), [textures, segments])
  useEffect(() => () => shared.dispose(), [shared])
  // Objets Three.js mutés à chaque image : tenus dans une référence (jamais re-créés, hors du rendu React).
  const stage = useRef({ rigs, cameras })

  useEffect(() => {
    invalidateRef.current = invalidate
    invalidate()
  }, [invalidate, invalidateRef])

  // Priorité 1 : prend la main sur le rendu automatique et dessine les vues elle-même (viewport + scissor).
  useFrame((state, dt) => {
    const v = view.current
    let busy = advanceTween(v, tween)
    if (spin.current && !tween.current) busy = advanceSpin(v, dt)

    const { rigs: rg, cameras: cams } = stage.current
    const drift = reduced ? 0 : state.clock.elapsedTime * 0.006
    for (const e of ERAS) {
      const rig = rg[e]
      if (rig.yaw.current) rig.yaw.current.rotation.y = -Math.PI / 2 - v.lon * DEG
      if (rig.pitch.current) rig.pitch.current.rotation.x = v.lat * DEG
      if (rig.clouds.current) rig.clouds.current.rotation.y = drift
    }

    const { gl, size } = state
    const { dual, era } = layout.current
    const w = size.width
    const h = size.height
    const views: { era: Era; x: number; w: number }[] = dual
      ? [
          { era: '2026', x: 0, w: w / 2 },
          { era: '2046', x: w / 2, w: w / 2 },
        ]
      : [{ era, x: 0, w }]
    gl.setScissorTest(true)
    for (const vw of views) {
      const scene = rg[vw.era].scene.current
      if (!scene) continue
      const cam = cams[vw.era]
      cam.aspect = vw.w / h
      cam.position.set(0, 0, v.dist)
      cam.updateProjectionMatrix()
      gl.setViewport(vw.x, 0, vw.w, h)
      gl.setScissor(vw.x, 0, vw.w, h)
      gl.render(scene, cam)
    }
    gl.setScissorTest(false)
    gl.setViewport(0, 0, w, h)

    publishCenter(frame.current, v)
    if (busy) state.invalidate()
  }, 1)

  return (
    <>
      <Globe era="2026" rig={rigs['2026']} shared={shared} markers={real} selectedId={selectedId} hoverId={hoverId} view={view} />
      <Globe era="2046" rig={rigs['2046']} shared={shared} markers={fiction} selectedId={selectedId} hoverId={hoverId} view={view} />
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

const BACKDROP: Record<Era, string> = {
  '2026': 'radial-gradient(circle at 50% 46%, #0c1d33 0%, #060b14 62%, #04070d 100%)',
  '2046': 'radial-gradient(circle at 50% 46%, #0b1c2b 0%, #070b15 62%, #05060d 100%)',
}

const PANEL: Record<Era, { badge: string; credit: string; badgeClass: string }> = {
  '2026': { badge: '◆ 2026 · données réelles · faits sourcés', credit: 'NASA Visible Earth · domaine public', badgeClass: 'text-gold' },
  '2046': { badge: '◇ 2046 · fiction · scénarios imaginés', credit: 'Relief NASA réel · halos, fils et grille = fiction', badgeClass: 'text-hope' },
}

export type EarthGlobeProps = {
  /** Demande de pivot (n change à chaque demande) ; à l'insertion, le globe démarre directement sur `target.rot`. */
  target: GlobeTarget
  /** Époque active : sur mobile, le globe affiché ; sur grand écran, la vue mise en avant. */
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
  // Deux globes dès 768 px (breakpoint `md`) ; un seul en dessous.
  const [dual, setDual] = useState(() => window.matchMedia('(min-width: 768px)').matches)
  const { textures, failed } = useEarthTextures(small)
  const [visible, setVisible] = useState(true)
  const [tabHidden, setTabHidden] = useState(false)
  const [hoverId, setHoverId] = useState<string | null>(null)

  const frame = useRef<HTMLDivElement>(null)
  const view = useRef<View>({ ...centerOf(target.rot), dist: DIST_DEFAULT })
  const tween = useRef<Tween | null>(null)
  const invalidateRef = useRef<(() => void) | null>(null)
  const spin = useRef(false)
  const [spinning, setSpinning] = useState(false)
  const lastN = useRef(target.n)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef<{ x: number; y: number; lon: number; lat: number; spread: number; dist: number; moved: boolean } | null>(null)
  const [rigs] = useState<Record<Era, Rig>>(() => ({ '2026': makeRig(), '2046': makeRig() }))
  const [cameras] = useState<Cameras>(() => ({
    '2026': new THREE.PerspectiveCamera(32, 1, 0.1, 60),
    '2046': new THREE.PerspectiveCamera(32, 1, 0.1, 60),
  }))
  const layout = useRef<Layout>({ dual, era })

  const redraw = useCallback(() => invalidateRef.current?.(), [])

  // Historique sur le globe 2026, scénarios fictifs sur le globe 2046 (jamais mélangés).
  const real = useMemo(() => markers.filter((m) => m.status === 'historique'), [markers])
  const fiction = useMemo(() => markers.filter((m) => m.status === 'fiction'), [markers])

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const on = () => setDual(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  // Changement d'agencement ou d'époque active : une image de plus.
  useEffect(() => {
    layout.current = { dual, era }
    redraw()
  }, [dual, era, redraw])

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

  // Pause : hors écran ou onglet masqué, plus aucun rendu ; sinon la dérive des nuages redessine quelques fois par seconde.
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
    const id = window.setInterval(redraw, 250)
    return () => window.clearInterval(id)
  }, [animated, redraw])

  /** Repère le plus proche (≤ 26 px) du point écran, sur la vue touchée, côté visible de la sphère. */
  const pick = (cx: number, cy: number): string | null => {
    const el = frame.current
    if (!el) return null
    const r = el.getBoundingClientRect()
    const x = cx - r.left
    const y = cy - r.top
    if (x < 0 || y < 0 || x > r.width || y > r.height) return null
    const e: Era = dual ? (x < r.width / 2 ? '2026' : '2046') : era
    const vx = dual && e === '2046' ? r.width / 2 : 0
    const vw = dual ? r.width / 2 : r.width
    const cam = cameras[e]
    const p = new THREE.Vector3()
    const toCam = new THREE.Vector3()
    let best: string | null = null
    let bestD = PICK_RADIUS * PICK_RADIUS
    for (const [id, obj] of rigs[e].pins) {
      obj.getWorldPosition(p)
      if (p.dot(toCam.copy(cam.position).sub(p)) <= 0) continue
      p.project(cam)
      const dx = vx + (p.x * 0.5 + 0.5) * vw - x
      const dy = (-p.y * 0.5 + 0.5) * r.height - y
      const d = dx * dx + dy * dy
      if (d < bestD) {
        bestD = d
        best = id
      }
    }
    return best
  }
  const tap = useRef<(cx: number, cy: number) => void>(() => undefined)
  useEffect(() => {
    tap.current = (cx, cy) => {
      const id = pick(cx, cy)
      if (id) onSelect(id)
    }
  })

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
      const g = gesture.current
      const wasTap = Boolean(g && !g.moved && e.type === 'pointerup' && pointers.current.size === 1 && pointers.current.has(e.pointerId))
      pointers.current.delete(e.pointerId)
      if (pointers.current.size === 0) gesture.current = null
      else if (pointers.current.size === 1) {
        const [rest] = [...pointers.current.values()]
        gesture.current = { x: rest.x, y: rest.y, lon: view.current.lon, lat: view.current.lat, spread: 0, dist: view.current.dist, moved: true }
      }
      if (wasTap) tap.current(e.clientX, e.clientY)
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
  /** Survol souris : repère sous le pointeur (mise en avant + curseur). */
  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || gesture.current) return
    const id = pick(e.clientX, e.clientY)
    setHoverId((prev) => (prev === id ? prev : id))
    if (frame.current) frame.current.style.cursor = id ? 'pointer' : ''
  }
  const onPointerLeave = () => {
    setHoverId(null)
    if (frame.current) frame.current.style.cursor = ''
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
  /** Retour à la région courante, à la distance par défaut (les deux globes ensemble). */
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
    return <GlobeStatic description={description} state={webgl ? 'failed' : 'fallback'} lon={c0.lon} lat={c0.lat} era={era} />
  }
  const fallback = <GlobeStatic description={description} state="failed" lon={c0.lon} lat={c0.lat} era={era} />
  const panels: Era[] = dual ? ['2026', '2046'] : [era]

  return (
    <>
      <div
        ref={frame}
        data-globe="ready"
        data-era={era}
        data-layout={dual ? 'dual' : 'single'}
        role="img"
        aria-label={description}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        className="relative mx-auto mt-3 aspect-square w-full max-w-[640px] cursor-grab select-none overflow-hidden border border-white/15 active:cursor-grabbing md:aspect-[2/1] md:max-w-[1120px]"
        style={{ contain: 'layout paint style', touchAction: 'pan-y' }}
      >
        {/* Fonds : un par époque affichée. */}
        <div aria-hidden="true" className={'absolute inset-0 grid ' + (dual ? 'grid-cols-2' : 'grid-cols-1')}>
          {panels.map((e) => (
            <div key={e} style={{ background: BACKDROP[e] }} />
          ))}
        </div>
        {textures ? (
          <Boundary fallback={fallback}>
            <div className="absolute inset-0">
              <Canvas
                flat
                frameloop="demand"
                dpr={[1, coarse ? 1.5 : 1.75]}
                camera={{ position: [0, 0, DIST_DEFAULT], fov: 32, near: 0.1, far: 60 }}
                gl={{ antialias: !coarse, alpha: true, powerPreference: 'default' }}
                onCreated={({ gl }) => {
                  gl.domElement.addEventListener('webglcontextlost', (e) => {
                    e.preventDefault()
                    setLost(true)
                  })
                }}
              >
                <Scenes
                  view={view}
                  tween={tween}
                  textures={textures}
                  layout={layout}
                  real={real}
                  fiction={fiction}
                  selectedId={selectedId}
                  hoverId={hoverId}
                  reduced={reduced}
                  segments={coarse ? 56 : 96}
                  invalidateRef={invalidateRef}
                  frame={frame}
                  spin={spin}
                  rigs={rigs}
                  cameras={cameras}
                />
              </Canvas>
            </div>
          </Boundary>
        ) : (
          <p className="font-semibold absolute inset-0 flex items-center justify-center text-xs uppercase tracking-widest text-mist">Textures du globe en chargement…</p>
        )}
        {/* Étiquettes : données réelles (or, trait plein) contre fiction (vert, pointillé), toujours visibles. */}
        <div aria-hidden="true" className={'pointer-events-none absolute inset-0 grid ' + (dual ? 'grid-cols-2' : 'grid-cols-1')}>
          {panels.map((e) => (
            <div key={e} className={'relative ' + (e === '2046' ? 'outline-dashed outline-1 -outline-offset-1 outline-hope/40' : 'outline outline-1 -outline-offset-1 outline-gold/25')}>
              <span className={'font-semibold absolute left-2 top-2 max-w-[calc(100%-1rem)] bg-void/90 px-2 py-1 text-[10px] uppercase tracking-widest sm:text-xs ' + PANEL[e].badgeClass}>
                {PANEL[e].badge}
              </span>
              <span className="absolute bottom-2 left-2 hidden max-w-[calc(100%-1rem)] bg-void/70 px-1.5 py-0.5 text-[10px] text-mist sm:block">{PANEL[e].credit}</span>
            </div>
          ))}
        </div>
      </div>
      <div className={TOOLBAR_ROW}>
        <SceneToolbar label={dual ? 'Commandes communes aux deux globes' : 'Commandes du globe'} horizontal>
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
        <p className="hidden items-center self-center text-xs text-mist lg:flex">
          Glissez · zoomez · touchez un repère{dual ? ' · les deux globes tournent ensemble' : ''}
        </p>
      </div>
    </>
  )
}
