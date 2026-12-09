// Used by Arcade (chained questions) and Time Attack (independent questions).
import { useEffect, useRef, useState } from 'react'
import { noteFact, weakList } from '../state/profile.js'
import { generateBossQuestion, generateQuestion, levelFor, questionFromFact, seedRandom, unseedRandom } from '../utils/mathGenerator.js'
import { slab } from '../ui/styles.js'

export const BOSS_EVERY = 10

export default function NumericMode({ engine, mode }) {
  const level = levelFor(engine.correct)
  const dateSeed = () => {
    const d = new Date()
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()
  }
  // Daily challenge: question number n always uses the seed (date, n), so everyone gets the same ones
  const makeQ = (prev, lvl, count) => {
    if (mode.seeded) seedRandom(dateSeed() * 1000 + count)
    try {
      return makeQ0(prev, lvl, count)
    } finally {
      if (mode.seeded) unseedRandom()
    }
  }
  const makeQ0 = (prev, lvl, count) => {
    if (mode.review) {
      // weak facts first, the most-missed ones are drawn more often; normal questions when none are left
      const list = weakList()
      if (list.length > 0) {
        const total = list.reduce((a, f) => a + f.m, 0)
        let r = Math.random() * total
        for (const f of list) {
          r -= f.m
          if (r <= 0) return questionFromFact(f.key)
        }
        return questionFromFact(list[0].key)
      }
    }
    return (count + 1) % BOSS_EVERY === 0 && !mode.review ? generateBossQuestion(lvl) : generateQuestion({ prev, level: lvl })
  }
  const [question, setQuestion] = useState(() => makeQ(null, 1, 0))
  const [input, setInput] = useState('')
  const [round, setRound] = useState(0)
  const [hint, setHint] = useState(null)
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [question])

  // Skip power-up: new question, the chain (first number) stays the same
  const lastSkip = useRef(engine.skipTick)
  useEffect(() => {
    if (engine.skipTick === lastSkip.current) return
    lastSkip.current = engine.skipTick
    setQuestion((q) => makeQ(mode.chain && !q.boss ? q.a : null, level, engine.correct))
    setInput('')
    setHint(null)
    setRound((r) => r + 1)
  }, [engine.skipTick, mode.chain, level])

  // Hint power-up: first digit + one underscore per remaining digit
  const lastHint = useRef(engine.hintTick)
  useEffect(() => {
    if (engine.hintTick === lastHint.current) return
    lastHint.current = engine.hintTick
    const s = String(question.answer)
    setHint(`${s[0]}${'_'.repeat(s.length - 1)}`)
  }, [engine.hintTick, question.answer])

  function handleChange(e) {
    if (engine.isOver) return
    const value = e.target.value.replace(/\D/g, '')
    const correct = String(question.answer)

    if (value === correct) {
      engine.onCorrect({ boss: question.boss })
      noteFact(question, true)
      setQuestion(makeQ(mode.chain ? question.answer : null, levelFor(engine.correct + 1), engine.correct + 1))
      setRound((r) => r + 1)
      setHint(null)
      setInput('')
    } else if (value.length >= correct.length) {
      engine.onWrong({ text: `${question.text} = ${question.answer}`, yours: value })
      noteFact(question, false)
      setInput('')
    } else {
      setInput(value)
    }
  }

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <div key={engine.shakeKey} className={`w-full ${engine.shakeKey > 0 ? 'shake' : ''}`}>
        <div key={round} className={`stamp ${slab} relative px-4 py-12 text-center sm:px-6 lg:py-20 ${question.boss ? 'boss-card' : ''}`}>
          {question.boss && (
            <span className="boss-tag absolute -top-5 left-4 border-4 border-ink bg-danger px-3 py-1 text-xl font-extrabold text-paper">
              BOSS ×3 · +3s
            </span>
          )}
          <p className="text-6xl font-extrabold tracking-tight sm:text-8xl lg:text-9xl" aria-live="polite">
            {question.text} = ?
          </p>
          <p className="mt-4 h-7 text-2xl font-extrabold tracking-[0.3em]" aria-live="polite">
            {hint ?? ''}
          </p>
        </div>
      </div>
      <input
        ref={inputRef}
        value={input}
        onChange={handleChange}
        inputMode="numeric"
        autoComplete="off"
        aria-label="Your answer"
        placeholder="?"
        className="h-24 w-56 border-4 lg:h-28 lg:w-72 lg:text-7xl border-ink bg-paper text-center text-5xl font-extrabold text-ink shadow-[6px_6px_0_0_var(--ink)] outline-none placeholder:opacity-30 focus:translate-x-[2px] focus:translate-y-[2px] focus:shadow-[4px_4px_0_0_var(--ink)]"
      />
    </div>
  )
}
