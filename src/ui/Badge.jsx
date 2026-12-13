// A badge drawn with SVG: the shape grows fancier with the reward, locked ones are grey.
const GLYPH = {
  first: '1', streak10: '10', streak20: '20', streak40: '40', correct100: '100', correct1000: '1K',
  flawless: '100%', explorer: '★', regular: '7d', boss10: 'B10', mastery: '✓', dailystreak3: '3d', level5: 'L5',
}
const COLORS = ['#FF6FB5', '#5CF2B0', '#6C8CFF', '#FFD60A', '#FF8A3D', '#B388FF']

function shapePoints(kind) {
  const pts = (n, r0, r1, rot = -Math.PI / 2) =>
    Array.from({ length: n * (r1 ? 2 : 1) }, (_, i) => {
      const a = rot + (i * Math.PI) / n * (r1 ? 1 : 2)
      const r = r1 && i % 2 ? r1 : r0
      return `${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`
    }).join(' ')
  if (kind === 'hex') return pts(6, 44)
  if (kind === 'oct') return pts(8, 44, null, Math.PI / 8)
  if (kind === 'star') return pts(8, 46, 34)
  return null
}

export default function Badge({ id, reward = 0, unlocked = true, size = 64 }) {
  const kind = reward >= 200 ? 'star' : reward >= 100 ? 'oct' : reward >= 50 ? 'hex' : 'circle'
  const color = unlocked ? COLORS[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length] : '#BDBDBD'
  const glyph = GLYPH[id] || id.slice(0, 2).toUpperCase()
  const points = shapePoints(kind)
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={id} className={unlocked ? '' : 'opacity-60'}>
      {points ? (
        <>
          <polygon points={points} transform="translate(4 4)" fill="#000" />
          <polygon points={points} fill={color} stroke="#000" strokeWidth="5" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <circle cx="54" cy="54" r="44" fill="#000" />
          <circle cx="50" cy="50" r="44" fill={color} stroke="#000" strokeWidth="5" />
        </>
      )}
      <text x="50" y="50" textAnchor="middle" dominantBaseline="central" fontWeight="800" fontSize={glyph.length > 2 ? 26 : 34} fill="#000" fontFamily="inherit">
        {unlocked ? glyph : '?'}
      </text>
    </svg>
  )
}
