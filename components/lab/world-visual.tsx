import type { SimulationResult } from '@/lib/future-engine'

/** Représentation graphique du monde simulé (fiction). La description textuelle est `sim.summary`. */
export function WorldVisual({ sim }: { sim: SimulationResult }) {
  const get = (k: string) => (sim.indicators.find((i) => i.key === k)?.value ?? 0) / 100
  const green = get('bio')
  const water = get('water')
  const climate = get('climate')
  const innov = get('innov')
  const social = get('social')
  const tech = sim.alloc.tech
  const lerp = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`
  const land = lerp([120, 96, 70], [60, 170, 120], green)
  const ocean = lerp([30, 50, 70], [30, 120, 160], water)
  const lights = Math.round(innov * 40)
  const motion = 'transition-[fill,opacity] duration-700 motion-reduce:transition-none'

  return (
    <svg viewBox="0 0 400 400" className="h-auto w-full max-w-md" role="img" aria-label={sim.summary}>
      <defs>
        <radialGradient id="lab-glow">
          <stop offset="60%" stopColor="#50C99A" stopOpacity={0.25 * climate} />
          <stop offset="100%" stopColor="#50C99A" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lab-shade" cx="35%" cy="35%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.55" />
        </radialGradient>
        <clipPath id="lab-clip">
          <circle cx="200" cy="200" r="140" />
        </clipPath>
      </defs>
      <circle cx="200" cy="200" r="195" fill="url(#lab-glow)" />
      <ellipse cx="200" cy="200" rx="180" ry="46" fill="none" stroke="#54E6E7" strokeOpacity={0.15 + innov * 0.6} strokeDasharray="2 6" transform="rotate(-18 200 200)" />
      <g clipPath="url(#lab-clip)">
        <rect x="0" y="0" width="400" height="400" fill={ocean} className={motion} />
        <g fill={land} className={motion}>
          <path d="M120 110 C 160 80, 220 90, 230 130 C 240 170, 200 180, 210 220 C 220 270, 180 320, 150 300 C 120 280, 140 230, 110 200 C 80 170, 90 130, 120 110 Z" />
          <path d="M250 150 C 290 130, 330 160, 320 200 C 310 240, 270 230, 260 260 C 250 290, 230 270, 240 230 C 245 200, 230 170, 250 150 Z" />
          <path d="M260 300 C 290 290, 320 305, 310 330 C 300 350, 260 345, 260 300 Z" />
        </g>
        {Array.from({ length: 18 }).map((_, i) => (
          <circle key={i} cx={130 + ((i * 37) % 160)} cy={130 + ((i * 53) % 170)} r={3 + green * 4} fill="#50C99A" opacity={green * 0.7} />
        ))}
        {Array.from({ length: lights }).map((_, i) => (
          <circle key={`l${i}`} cx={110 + ((i * 71) % 210)} cy={110 + ((i * 43) % 200)} r="1.4" fill="#E9C77B" opacity={0.9} />
        ))}
        <rect x="0" y="0" width="400" height="400" fill="#8B6F5A" opacity={(1 - climate) * 0.45} className={motion} />
        <circle cx="200" cy="200" r="140" fill="url(#lab-shade)" />
      </g>
      <circle cx="200" cy="200" r="140" fill="none" stroke="#F4F5F7" strokeOpacity="0.2" />
      {Array.from({ length: Math.round(social * 8) }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2
        return <circle key={`s${i}`} cx={200 + Math.cos(a) * 165} cy={200 + Math.sin(a) * 165} r="3" fill="#E9C77B" />
      })}
      {tech > 0 &&
        Array.from({ length: Math.min(6, Math.ceil(tech / 10)) }).map((_, i) => (
          <rect key={`t${i}`} x={30 + i * 60} y={30 + ((i * 37) % 30)} width="5" height="5" fill="#54E6E7" opacity="0.8" />
        ))}
    </svg>
  )
}
