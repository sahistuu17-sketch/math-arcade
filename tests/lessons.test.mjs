import assert from 'node:assert/strict'
import { LESSONS } from '../src/data/lessons.js'

// Independent evaluator: recompute each question from its text and compare with the stored answer.
function evalText(t) {
  let m
  if ((m = t.match(/^(\d+) \+ (\d+)$/))) return +m[1] + +m[2]
  if ((m = t.match(/^(\d+) − (\d+)$/))) return +m[1] - +m[2]
  if ((m = t.match(/^(\d+) × (\d+)$/))) return +m[1] * +m[2]
  if ((m = t.match(/^(\d+)²$/))) return Math.pow(+m[1], 2)
  if ((m = t.match(/^(\d+)% of (\d+)$/))) return (+m[1] * +m[2]) / 100
  if ((m = t.match(/^Is (\d+) divisible by (\d+)\?$/))) return +m[1] % +m[2] === 0 ? 'yes' : 'no'
  throw new Error('cannot parse ' + t)
}
for (const l of LESSONS) {
  assert.equal(evalText(l.example.text), l.example.answer, l.id + ' example')
  for (let i = 0; i < 400; i++) {
    const q = l.make()
    assert.equal(q.answer, evalText(q.text), `${l.id}: ${q.text}`)
    assert.ok(q.steps.includes(String(q.answer)) || l.kind === 'yesno', `${l.id}: steps show the answer: ${q.steps}`)
    if (l.kind !== 'yesno') assert.ok(Number.isInteger(q.answer), l.id + ' integer answer: ' + q.text)
  }
}
console.log('lessons ok:', LESSONS.length)
