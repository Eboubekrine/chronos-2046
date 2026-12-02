import { cn } from '@/lib/utils'
import type { ArchiveStatus } from '@/lib/museum-data'

export function ChronosMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      fill="none"
    >
      <path
        d="M40 13.5A19 19 0 1 0 40 34.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="24" cy="24" r="11" stroke="#54E6E7" strokeWidth="1.5" strokeDasharray="2 3" />
      <path d="M19 17h10l-5 7 5 7H19l5-7z" fill="#E9C77B" />
      <circle cx="40" cy="13.5" r="2" fill="#50C99A" />
    </svg>
  )
}

export function StatusBadge({ status, className }: { status: ArchiveStatus; className?: string }) {
  const historic = status === 'historique'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider',
        historic ? 'border-gold/50 text-gold' : 'border-hope/50 text-hope',
        className,
      )}
    >
      <span aria-hidden="true">{historic ? '◆' : '◇'}</span>
      {historic ? 'Fait historique' : 'Scénario fictif'}
    </span>
  )
}

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn('font-mono text-xs uppercase tracking-[0.25em] text-cyan', className)}>
      {children}
    </p>
  )
}

export function Portal({
  intensity = 0,
  className,
  children,
}: {
  intensity?: number
  className?: string
  children?: React.ReactNode
}) {
  const i = Math.max(0.08, Math.min(1, intensity))
  return (
    <div className={cn('relative aspect-square', className)} aria-hidden="true">
      <div
        className="absolute inset-[18%] rounded-full blur-3xl transition-opacity duration-1000"
        style={{
          background: `radial-gradient(circle, rgba(84,230,231,${0.35 * i + 0.05}) 0%, rgba(80,201,154,${0.25 * i}) 45%, transparent 70%)`,
        }}
      />
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full animate-spin-slow">
        <circle cx="200" cy="200" r="190" stroke="#E9C77B" strokeOpacity={0.15 + 0.5 * i} strokeWidth="1" fill="none" />
        {Array.from({ length: 72 }).map((_, k) => {
          const a = (k / 72) * Math.PI * 2
          const long = k % 6 === 0
          const r1 = long ? 172 : 180
          return (
            <line
              key={k}
              x1={(200 + Math.cos(a) * r1).toFixed(2)}
              y1={(200 + Math.sin(a) * r1).toFixed(2)}
              x2={(200 + Math.cos(a) * 188).toFixed(2)}
              y2={(200 + Math.sin(a) * 188).toFixed(2)}
              stroke={long ? '#E9C77B' : '#94A3B8'}
              strokeOpacity={long ? 0.4 + 0.6 * i : 0.35}
              strokeWidth={long ? 2 : 1}
            />
          )
        })}
      </svg>
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full animate-spin-slower">
        <circle
          cx="200"
          cy="200"
          r="150"
          stroke="#54E6E7"
          strokeOpacity={0.25 + 0.6 * i}
          strokeWidth="1.5"
          strokeDasharray={`${40 + 200 * i} ${60 - 40 * i}`}
          fill="none"
        />
        <circle cx="200" cy="200" r="122" stroke="#50C99A" strokeOpacity={0.15 + 0.6 * i} strokeWidth="1" strokeDasharray="4 8" fill="none" />
      </svg>
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full">
        <circle cx="200" cy="200" r="96" fill="#080D16" stroke="#54E6E7" strokeOpacity={0.3 + 0.5 * i} />
        <circle cx="200" cy="200" r="96" fill="url(#portal-core)" opacity={0.3 + 0.7 * i} />
        <defs>
          <radialGradient id="portal-core">
            <stop offset="0%" stopColor="#F4F5F7" stopOpacity="0.9" />
            <stop offset="30%" stopColor="#54E6E7" stopOpacity="0.5" />
            <stop offset="75%" stopColor="#101B2B" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#080D16" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>
      {children && <div className="absolute inset-0 flex items-center justify-center">{children}</div>}
    </div>
  )
}

export function Motif({ motif, color, className }: { motif: string; color: string; className?: string }) {
  const common = { stroke: color, fill: 'none', strokeOpacity: 0.35 }
  return (
    <svg viewBox="0 0 600 600" className={className} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      {motif === 'contours' &&
        Array.from({ length: 12 }).map((_, i) => (
          <path
            key={i}
            {...common}
            d={`M0 ${80 + i * 40} C 150 ${40 + i * 40}, 250 ${140 + i * 38}, 400 ${90 + i * 40} S 560 ${60 + i * 42}, 600 ${100 + i * 40}`}
          />
        ))}
      {motif === 'rays' &&
        Array.from({ length: 36 }).map((_, i) => {
          const a = (i / 36) * Math.PI * 2
          return <line key={i} {...common} x1="300" y1="300" x2={300 + Math.cos(a) * 600} y2={300 + Math.sin(a) * 600} />
        })}
      {motif === 'helix' &&
        Array.from({ length: 30 }).map((_, i) => {
          const y = i * 20 + 10
          const x = Math.sin(i / 3) * 120
          return (
            <g key={i}>
              <circle cx={300 + x} cy={y} r="4" fill={color} fillOpacity="0.5" />
              <circle cx={300 - x} cy={y} r="4" fill={color} fillOpacity="0.3" />
              <line {...common} x1={300 + x} y1={y} x2={300 - x} y2={y} />
            </g>
          )
        })}
      {motif === 'mesh' &&
        Array.from({ length: 7 }).flatMap((_, r) =>
          Array.from({ length: 7 }).map((_, c) => (
            <g key={`${r}-${c}`}>
              <circle cx={c * 100} cy={r * 100} r="3" fill={color} fillOpacity="0.6" />
              <line {...common} x1={c * 100} y1={r * 100} x2={(c + 1) * 100} y2={(r + ((r + c) % 2)) * 100} />
            </g>
          )),
        )}
      {motif === 'circles' &&
        Array.from({ length: 10 }).map((_, i) => <circle key={i} {...common} cx="300" cy="300" r={30 + i * 32} />)}
      {motif === 'waves' &&
        Array.from({ length: 16 }).map((_, i) => (
          <path
            key={i}
            {...common}
            d={`M0 ${40 + i * 36} Q 75 ${20 + i * 36}, 150 ${40 + i * 36} T 300 ${40 + i * 36} T 450 ${40 + i * 36} T 600 ${40 + i * 36}`}
          />
        ))}
    </svg>
  )
}
