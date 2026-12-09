// Random source. The daily challenge swaps in a seeded one so everybody gets the same questions.
let rng = Math.random
export function seedRandom(seed) {
  let a = seed >>> 0
  rng = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const unseedRandom = () => {
  rng = Math.random
}
const rand = (min, max) => Math.floor(rng() * (max - min + 1)) + min
const pick = (arr) => arr[rand(0, arr.length - 1)]

// Difficulty grows with the number of correct answers: level 1 to 7, a step every 5 answers.
export const MAX_LEVEL = 7
export const levelFor = (correct) => Math.min(1 + Math.floor(correct / 5), MAX_LEVEL)

const OPS_BY_LEVEL = [
  null,
  ['+', '-'],
  ['+', '-', '×'],
  ['+', '-', '×', '÷'],
  ['+', '-', '×', '÷'],
  ['+', '-', '×', '÷'],
  ['+', '-', '×', '÷'],
  ['+', '-', '×', '÷'],
]
const MAX_OPERAND = [0, 9, 14, 24, 40, 60, 99, 99]
const MAX_ANSWER = [0, 30, 80, 200, 400, 800, 1500, 2500]
const MAX_FACTOR = [0, 9, 9, 12, 15, 19, 25, 30]

export function applyOp(a, b, op) {
  switch (op) {
    case '+':
      return a + b
    case '-':
      return a - b
    case '×':
      return a * b
    case '÷':
      return b !== 0 && a % b === 0 ? a / b : NaN
    default:
      return NaN
  }
}

// One question. `prev` (optional) becomes the first number: that is the chain.
export function generateQuestion({ prev: prevIn = null, level = 1 } = {}) {
  const ops = OPS_BY_LEVEL[level]
  const maxOperand = MAX_OPERAND[level]
  const maxAnswer = MAX_ANSWER[level]
  // a huge answer from a boss question must not become the next first number
  const prev = prevIn !== null && prevIn <= maxAnswer ? prevIn : null

  // From level 5 on, some questions have two steps: "a × b + c" (multiplication goes first)
  if (level >= 5 && rng() < 0.3) {
    for (let i = 0; i < 40; i++) {
      const a = prev ?? rand(3, 15)
      const op1 = pick(['×', '×', '+', '-'])
      const b = op1 === '×' ? rand(2, 12) : rand(2, 40)
      const op2 = pick(['+', '-'])
      const c = rand(2, 40)
      const first = applyOp(a, b, op1)
      const answer = applyOp(first, c, op2)
      if (!Number.isInteger(answer) || answer < 0 || answer > maxAnswer) continue
      return { text: `${a} ${op1} ${b} ${op2} ${c}`, answer, op: 'steps', a, b, c }
    }
  }

  for (let i = 0; i < 60; i++) {
    const op = pick(ops)
    const a = prev ?? rand(2, maxOperand)
    let b
    if (op === '+') {
      b = rand(1, maxOperand)
    } else if (op === '-') {
      if (a < 1) continue
      b = rand(1, Math.min(a, maxOperand))
    } else if (op === '×') {
      b = rand(2, MAX_FACTOR[level])
    } else {
      const divisors = []
      for (let d = 2; d <= MAX_FACTOR[level]; d++) if (a % d === 0) divisors.push(d)
      if (a < 2 || divisors.length === 0) continue
      b = pick(divisors)
    }
    const answer = applyOp(a, b, op)
    if (!Number.isInteger(answer) || answer < 0 || answer > maxAnswer) continue
    return { text: `${a} ${op} ${b}`, answer, op, a, b }
  }
  if (prev !== null && prev >= 1) {
    const b = rand(1, Math.min(prev, 9))
    return { text: `${prev} - ${b}`, answer: prev - b, op: '-', a: prev, b }
  }
  const a = rand(2, 9)
  const b = rand(1, 9)
  return { text: `${a} + ${b}`, answer: a + b, op: '+', a, b }
}

// A boss question: clearly harder than normal ones, worth triple points.
export function generateBossQuestion(level = 1) {
  const tier = Math.min(level, 6)
  const kind = pick(tier <= 2 ? ['mul'] : ['mul', 'square', 'steps'])
  if (kind === 'square') {
    const n = rand(11, 12 + tier * 2)
    return { text: `${n} × ${n}`, answer: n * n, op: '×', a: n, b: n, boss: true }
  }
  if (kind === 'steps') {
    const a = rand(6, 9 + tier * 2)
    const b = rand(6, 12)
    const c = rand(10, 60)
    return { text: `${a} × ${b} + ${c}`, answer: a * b + c, op: 'steps', a, b, c, boss: true }
  }
  const a = rand(12, 18 + tier * 5)
  const b = rand(3, tier <= 2 ? 6 : 9)
  return { text: `${a} × ${b}`, answer: a * b, op: '×', a, b, boss: true }
}

// "7 ? 3 = 21": the player picks the operator.
export function generateOperatorQuestion(level = 1) {
  const ops = OPS_BY_LEVEL[level]
  for (let i = 0; i < 40; i++) {
    const op = pick(ops)
    let a
    let b
    if (op === '÷') {
      b = rand(2, MAX_FACTOR[level])
      a = b * rand(2, MAX_FACTOR[level])
    } else {
      a = rand(2, MAX_OPERAND[level])
      b = rand(2, MAX_OPERAND[level])
      if (op === '-' && b > a) [a, b] = [b, a]
    }
    const result = applyOp(a, b, op)
    if (!Number.isInteger(result) || result < 0) continue
    return { a, b, result, op }
  }
  return { a: 3, b: 4, result: 7, op: '+' }
}

// ---------- Quiz Mix: mixed question types with 4 answer choices ----------
const shuffle = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(0, i)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// 3 plausible wrong numbers around the right one
function distractors(answer, extra = []) {
  const set = new Set()
  const cands = [answer + 1, answer - 1, answer + 2, answer - 2, answer + 10, answer - 10, answer + 5, answer - 5, ...extra]
  for (const c of shuffle(cands)) {
    if (c !== answer && c >= 0 && Number.isInteger(c)) set.add(c)
    if (set.size === 3) break
  }
  let k = 3
  while (set.size < 3) set.add(answer + k++)
  return [...set]
}

function numeric(prompt, answer, extra, coachText) {
  const options = shuffle([answer, ...distractors(answer, extra)]).map(String)
  return { prompt, options, correct: options.indexOf(String(answer)), answer: String(answer), coachText: coachText || `${prompt} = ${answer}` }
}

const isPrime = (n) => {
  if (n < 2) return false
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false
  return true
}

export function generateMixedQuestion(level = 1) {
  const kinds = ['arith', 'missing', 'sequence']
  if (level >= 2) kinds.push('compare', 'square')
  if (level >= 3) kinds.push('percent', 'prime')
  const kind = pick(kinds)

  if (kind === 'arith') {
    const q = generateQuestion({ level })
    return { ...numeric(`${q.text} = ?`, q.answer, [], `${q.text} = ${q.answer}`), kind }
  }
  if (kind === 'missing') {
    const max = MAX_OPERAND[level]
    const x = rand(2, max)
    const b = rand(2, Math.min(max, 20))
    const op = pick(level >= 2 ? ['+', '-', '×'] : ['+', '-'])
    const res = applyOp(x, b, op)
    if (res < 0) return generateMixedQuestion(level)
    return { ...numeric(`? ${op} ${b} = ${res}`, x, [x + b, Math.abs(x - b)]), kind }
  }
  if (kind === 'sequence') {
    const geo = level >= 4 && rng() < 0.4
    const start = rand(1, 12)
    const step = geo ? rand(2, 3) : rand(2, 4 + level * 2)
    const seq = []
    let v = start
    for (let i = 0; i < 5; i++) {
      seq.push(v)
      v = geo ? v * step : v + step
    }
    const answer = seq.pop()
    const hint = geo ? answer / step : answer - step
    return { ...numeric(`${seq.join(', ')}, ?`, answer, [hint + step + 1, answer - 1]), kind }
  }
  if (kind === 'square') {
    if (rng() < 0.5) {
      const n = rand(3, 8 + level * 2)
      return { ...numeric(`${n}² = ?`, n * n, [n * 2, n * n + n]), kind }
    }
    const n = rand(3, 8 + level * 2)
    return { ...numeric(`√${n * n} = ?`, n, [n * 2, Math.floor((n * n) / 4)]), kind }
  }
  if (kind === 'percent') {
    const pct = pick([10, 20, 25, 50, 75])
    const base = pick([40, 60, 80, 120, 200, 240, 400])
    const answer = (base * pct) / 100
    return { ...numeric(`${pct}% of ${base} = ?`, answer, [base / 10, base / 4]), kind }
  }
  if (kind === 'prime') {
    const n = rand(10, 30 + level * 10)
    const pool = []
    let guard = 0
    while (pool.length < 3 && guard++ < 200) {
      const c = rand(10, 40 + level * 10)
      if (!isPrime(c) && !pool.includes(c)) pool.push(c)
    }
    let p = n
    while (!isPrime(p)) p++
    const options = shuffle([p, ...pool]).map(String)
    return { prompt: 'Which number is prime?', options, correct: options.indexOf(String(p)), answer: String(p), coachText: `prime: ${p}`, kind }
  }
  // compare: which expression is the largest?
  const exprs = []
  let guard = 0
  while (exprs.length < 4 && guard++ < 100) {
    const op = pick(['+', '×', '-'])
    const a = rand(4, 6 + level * 4)
    const b = rand(2, 9 + level)
    const v = applyOp(a, b, op)
    if (v < 0 || exprs.some((e) => e.v === v)) continue
    exprs.push({ t: `${a} ${op} ${b}`, v })
  }
  if (exprs.length < 4) return generateMixedQuestion(level)
  const best = exprs.reduce((m, e) => (e.v > m.v ? e : m))
  const options = shuffle(exprs.map((e) => e.t))
  return { prompt: 'Which one is the largest?', options, correct: options.indexOf(best.t), answer: best.t, coachText: `largest: ${best.t} = ${best.v}`, kind }
}

// Boss version of a multiple-choice question
export function generateBossChoice(level = 1) {
  const q = generateBossQuestion(level)
  return { ...numeric(`${q.text} = ?`, q.answer, [q.answer + 10, q.answer - 10, q.answer + 20], `${q.text} = ${q.answer}`), kind: 'boss' }
}

// A question rebuilt from a stored weak fact ("7|×|8").
export function questionFromFact(key) {
  const [a, op, b] = key.split('|')
  const x = Number(a)
  const y = Number(b)
  return { text: `${x} ${op} ${y}`, answer: applyOp(x, y, op), op, a: x, b: y, review: true }
}
