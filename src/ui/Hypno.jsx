// Hypnotic animated backgrounds. The higher the multiplier tier (1..5), the wilder it gets.
// Everything is drawn with CSS / SVG (no image files), and only transform/opacity are animated.
import { useMemo } from 'react'

// Archimedean spiral as an SVG path: radius grows with the angle.
function spiralPath(turns, gap, arms = 1, offset = 0) {
  const pts = []
  const steps = turns * 60
  for (let i = 0; i <= steps; i++) {
    const t = (i / 60) * Math.PI * 2
    const r = (gap * t) / (Math.PI * 2)
    const a = t + offset + (arms > 1 ? 0 : 0)
    pts.push(`${i === 0 ? 'M' : 'L'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`)
  }
  return pts.join(' ')
}

function Spiral({ className, arms = 2, width = 14, gap = 70 }) {
  const paths = useMemo(() => Array.from({ length: arms }, (_, k) => spiralPath(14, gap, 1, (k * Math.PI * 2) / arms)), [arms, gap])
  return (
    <svg className={className} viewBox="-500 -500 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {paths.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="var(--ink)" strokeWidth={width} strokeLinecap="round" />
      ))}
    </svg>
  )
}

export default function Hypno({ tier, active = true }) {
  if (!active) return null
  return (
    <div className="hypno" aria-hidden="true">
      {tier === 1 && <div className="hy-dots" />}
      {tier === 2 && <div className="hy-stripes" />}
      {tier === 3 && <div className="hy-rings" />}
      {tier === 4 && <Spiral className="hy-spin hy-op-m" arms={2} width={16} />}
      {tier >= 5 && (
        <div className="hy-tunnel">
          <Spiral className="hy-spin hy-op-h" arms={3} width={18} gap={60} />
          <Spiral className="hy-spin-rev hy-op-m" arms={2} width={10} gap={110} />
          <div className="hy-rings hy-rings-fast" />
        </div>
      )}
      <div className="hy-vignette" />
    </div>
  )
}
