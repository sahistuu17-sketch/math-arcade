// Draws the figure of a geometry question. All numbers shown are the real ones from the question.
const stroke = { stroke: 'var(--ink)', strokeWidth: 5, fill: 'none', strokeLinejoin: 'round', strokeLinecap: 'round' }
const label = { fill: 'var(--ink)', fontSize: 26, fontWeight: 800, fontFamily: 'inherit', textAnchor: 'middle' }

export default function ShapeSvg({ shape }) {
  const box = 'h-44 w-full max-w-sm lg:h-56'
  if (shape.type === 'rect') {
    const k = Math.min(200 / shape.w, 110 / shape.h)
    const w = shape.w * k
    const h = shape.h * k
    const x = 150 - w / 2
    const y = 75 - h / 2
    return (
      <svg viewBox="0 0 300 160" className={box} role="img" aria-label={`Rectangle ${shape.w} by ${shape.h}`}>
        <rect x={x} y={y} width={w} height={h} {...stroke} fill="color-mix(in srgb, var(--danger) 25%, transparent)" />
        <text x={150} y={y + h + 28} {...label}>{shape.w}</text>
        <text x={x - 20} y={75 + 9} {...label}>{shape.h}</text>
      </svg>
    )
  }
  if (shape.type === 'tri') {
    const k = Math.min(200 / shape.b, 110 / shape.h)
    const b = shape.b * k
    const h = shape.h * k
    const x0 = 150 - b / 2
    const y0 = 135
    return (
      <svg viewBox="0 0 300 160" className={box} role="img" aria-label={`Triangle base ${shape.b} height ${shape.h}`}>
        <polygon points={`${x0},${y0} ${x0 + b},${y0} ${x0 + b * 0.35},${y0 - h}`} {...stroke} fill="color-mix(in srgb, var(--danger) 25%, transparent)" />
        <line x1={x0 + b * 0.35} y1={y0 - h} x2={x0 + b * 0.35} y2={y0} {...stroke} strokeDasharray="8 8" strokeWidth={3} />
        <text x={150} y={y0 + 24} {...label}>{shape.b}</text>
        <text x={x0 + b * 0.35 + 22} y={y0 - h / 2 + 9} {...label}>{shape.h}</text>
      </svg>
    )
  }
  if (shape.type === 'angle') {
    const rad = (shape.a * Math.PI) / 180
    const cx = 150
    const cy = 130
    const x2 = cx + Math.cos(Math.PI - rad) * 120
    const y2 = cy - Math.sin(Math.PI - rad) * 120
    return (
      <svg viewBox="0 0 300 160" className={box} role="img" aria-label={`Straight line with an angle of ${shape.a} degrees`}>
        <line x1={20} y1={cy} x2={280} y2={cy} {...stroke} />
        <line x1={cx} y1={cy} x2={x2} y2={y2} {...stroke} />
        <text x={cx - 62} y={cy - 12} {...label}>{shape.a}°</text>
        <text x={cx + 55} y={cy - 12} {...label}>x</text>
      </svg>
    )
  }
  if (shape.type === 'triangle-angles') {
    return (
      <svg viewBox="0 0 300 160" className={box} role="img" aria-label={`Triangle with angles ${shape.a} and ${shape.b}`}>
        <polygon points="40,135 260,135 170,25" {...stroke} fill="color-mix(in srgb, var(--danger) 25%, transparent)" />
        <text x={78} y={128} {...label}>{shape.a}°</text>
        <text x={222} y={128} {...label}>{shape.b}°</text>
        <text x={170} y={70} {...label}>x</text>
      </svg>
    )
  }
  if (shape.type === 'circle') {
    return (
      <svg viewBox="0 0 300 160" className={box} role="img" aria-label={`Circle with radius ${shape.r}`}>
        <circle cx={150} cy={80} r={62} {...stroke} fill="color-mix(in srgb, var(--danger) 25%, transparent)" />
        <line x1={150} y1={80} x2={212} y2={80} {...stroke} strokeWidth={4} />
        <circle cx={150} cy={80} r={4} fill="var(--ink)" />
        <text x={181} y={70} {...label}>r = {shape.r}</text>
      </svg>
    )
  }
  return null
}
