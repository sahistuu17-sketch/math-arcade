// The "Coach": looks at a wrong answer and explains why it was probably wrong and how to avoid it.
// It is a rule-based analyser (it runs offline in the browser, no AI service needed).
// Input: a mistake { text: '37 + 19 = 56', yours: '55' | 'missed' | '37 × 19' }.
// Output: { why, how, lesson } where lesson is the id of a Learn lesson that helps (or null).
import { LESSON_BY_ID } from '../data/lessons.js'

const OPS = { '+': (a, b) => a + b, '−': (a, b) => a - b, '-': (a, b) => a - b, '×': (a, b) => a * b, '*': (a, b) => a * b, '÷': (a, b) => (b ? a / b : NaN), '/': (a, b) => (b ? a / b : NaN) }
const digitsOf = (n) => String(Math.abs(n)).split('').sort().join('')
const OP_NAME = { '+': 'adding', '−': 'subtracting', '-': 'subtracting', '×': 'multiplying', '*': 'multiplying', '÷': 'dividing', '/': 'dividing' }

function lessonFor(op, a, b) {
  if (op === '+') return 'round-up'
  if (op === '−' || op === '-') return 'count-up'
  if (op === '×' || op === '*') {
    if (a === 11 || b === 11) return 'times-11'
    if (b === 9 || b === 99 || a === 9 || a === 99) return 'times-9'
    if (a >= 90 && b >= 90 && a < 100 && b < 100) return 'near-100'
    if (a % 10 === 5 && a === b) return 'squares-5'
    return 'halve-double'
  }
  return null
}

function method(op, a, b, ans) {
  if (op === '+') {
    const t = Math.floor(b / 10) * 10
    return t > 0 ? `Add the tens first, then the ones: ${a} + ${t} = ${a + t}, then + ${b - t} = ${ans}.` : `Count on from ${a}: ${a} + ${b} = ${ans}.`
  }
  if (op === '−' || op === '-') {
    const up = Math.ceil(b / 10) * 10
    if (up >= a) return `Count up from ${b} to ${a}: that is ${ans} steps.`
    return `Count up from ${b}: ${b} → ${up} is ${up - b}, then ${up} → ${a} is ${a - up}. Together ${ans}.`
  }
  if (op === '×' || op === '*') {
    const small = Math.min(a, b)
    const big = Math.max(a, b)
    if (small >= 10) {
      const t = Math.floor(small / 10) * 10
      return `Split ${small} into ${t} and ${small - t}: ${big} × ${t} = ${big * t}, ${big} × ${small - t} = ${big * (small - t)}, total ${ans}.`
    }
    return `Break it down: ${big} × ${small} = ${ans}. Say the times table out loud if you are unsure.`
  }
  return `Check it backwards: ${ans} × ${b} should give ${a}.`
}

export function explainMistake(m) {
  const eq = String(m.text).match(/^(-?\d+) ([+−\-×*÷/]) (-?\d+) = (-?\d+(?:\.\d+)?)$/)
  const steps = String(m.text).match(/^(\d+) ([×+−-]) (\d+) ([+−-]) (\d+) = (\d+)$/)
  if (steps) {
    return {
      why: 'This one has two steps. A common slip is doing them left to right, or forgetting the second step.',
      how: steps[2] === '×' ? `Do the multiplication first (${steps[1]} × ${steps[3]}), then ${steps[4] === '+' ? 'add' : 'subtract'} ${steps[5]}. The answer is ${steps[6]}.` : `Go left to right, one step at a time. The answer is ${steps[6]}.`,
      lesson: null,
    }
  }
  if (!eq) return { why: 'This one got away from you.', how: 'Slow down by half a second and check the last step.', lesson: null }
  const a = Number(eq[1])
  const op = eq[2]
  const b = Number(eq[3])
  const ans = Number(eq[4])
  const lesson = lessonFor(op, a, b)

  // Operator mode: the player picked a sign instead of typing a number
  const picked = String(m.yours).match(/^(-?\d+) ([+−\-×*÷/]) (-?\d+)$/)
  if (picked) {
    const chosen = picked[2]
    const got = OPS[chosen](a, b)
    const hint = got > ans ? `${a} ${chosen} ${b} = ${got}, which is too big` : `${a} ${chosen} ${b} = ${got}, which is too small`
    return {
      why: `You picked ${chosen}, but ${hint}. The target was ${ans}.`,
      how: `Estimate first: should the answer be bigger or smaller than ${a}? Here it should be ${ans > a ? 'bigger' : ans < a ? 'smaller' : 'equal'} than ${a}, so the sign must be ${op}.`,
      lesson: null,
    }
  }

  if (m.yours === 'missed') {
    return {
      why: 'The block reached the floor before you answered it.',
      how: `Always answer the lowest block first. This one needed ${OP_NAME[op] ?? 'solving'}. ${method(op, a, b, ans)}`,
      lesson,
    }
  }

  const yours = Number(m.yours)
  if (!Number.isFinite(yours)) return { why: 'That answer was not a number.', how: method(op, a, b, ans), lesson }
  const diff = yours - ans

  for (const [o, f] of Object.entries(OPS)) {
    if (o !== op && !(op === '−' && o === '-') && !(op === '×' && o === '*') && f(a, b) === yours) {
      return { why: `You did ${a} ${o} ${b} = ${yours}, but the sign was ${op}.`, how: `Read the sign before you start. It is ${a} ${op} ${b}, so you are ${OP_NAME[op]}.`, lesson }
    }
  }
  if (op === '−' && yours === b - a) {
    return { why: `You subtracted the other way round: ${b} − ${a} instead of ${a} − ${b}.`, how: 'The first number always comes first. Count up from the smaller number to the bigger one, then check which was which.', lesson }
  }
  if (yours === -ans) return { why: 'The size is right, the sign is wrong.', how: 'Before you answer, decide: positive or negative?', lesson }
  if (Math.abs(diff) === 1) return { why: `Off by just 1 (you said ${yours}, answer ${ans}). That is almost always a slip in the last step.`, how: `Redo the last step slowly. ${method(op, a, b, ans)}`, lesson }
  if (Math.abs(diff) === 10 || Math.abs(diff) === 100) {
    return { why: `Off by exactly ${Math.abs(diff)}: a forgotten or extra ${Math.abs(diff) === 10 ? 'carry in the tens' : 'carry in the hundreds'}.`, how: `Work the tens column on its own. ${method(op, a, b, ans)}`, lesson }
  }
  if (digitsOf(yours) === digitsOf(ans) && yours !== ans) {
    return { why: `You have the right digits in the wrong order (${yours} instead of ${ans}).`, how: 'Say the answer out loud, tens first, before typing it.', lesson }
  }
  if (Math.abs(diff) <= 9) return { why: `Close: ${Math.abs(diff)} ${diff > 0 ? 'too high' : 'too low'}. The tens are right, the ones digit slipped.`, how: `Check the ones digit separately. ${method(op, a, b, ans)}`, lesson }
  return { why: `${yours} is ${Math.abs(diff)} ${diff > 0 ? 'too high' : 'too low'}. That is more than a small slip.`, how: method(op, a, b, ans), lesson }
}

export const lessonTitle = (id) => LESSON_BY_ID[id]?.title ?? null
