// Quiz Mix: mixed question types, 4 answer buttons (keys 1-4 also work).
import { useEffect, useRef, useState } from 'react'
import { SCHOOL_GENERATORS, generateBossChoice, generateMixedQuestion, levelFor } from '../utils/mathGenerator.js'
import { slab } from '../ui/styles.js'
import { useT } from '../i18n.js'
import ShapeSvg from '../ui/ShapeSvg.jsx'
import { BOSS_EVERY } from './NumericMode.jsx'

const COLORS = ['#FF6FB5', '#5CF2B0', '#6C8CFF', '#FFD60A']

export default function QuizMode({ engine, mode }) {
  const t = useT()
  const level = levelFor(engine.correct)
  const gen = SCHOOL_GENERATORS[mode.gen]
  const make = (lvl, boss) => (gen ? gen(lvl) : boss ? generateBossChoice(lvl) : generateMixedQuestion(lvl))
  const [q, setQ] = useState(() => make(1, false))
  const [round, setRound] = useState(0)
  const [wrongIdx, setWrongIdx] = useState([])
  const [eliminated, setEliminated] = useState(null)

  const next = (correctCount = engine.correct + 1) => {
    setQ(make(levelFor(correctCount), (correctCount + 1) % BOSS_EVERY === 0))
    setRound((r) => r + 1)
    setWrongIdx([])
    setEliminated(null)
  }

  function choose(i) {
    if (engine.isOver || wrongIdx.includes(i) || eliminated === i) return
    if (i === q.correct) {
      engine.onCorrect({ boss: q.kind === 'boss' })
      next()
    } else {
      engine.onWrong({ text: q.coachText, yours: q.options[i] })
      setWrongIdx((w) => [...w, i])
    }
  }

  const chooseRef = useRef(choose)
  chooseRef.current = choose
  useEffect(() => {
    const onKey = (e) => {
      const n = Number(e.key)
      if (n >= 1 && n <= 4) chooseRef.current(n - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const lastSkip = useRef(engine.skipTick)
  useEffect(() => {
    if (engine.skipTick === lastSkip.current) return
    lastSkip.current = engine.skipTick
    next(engine.correct)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine.skipTick])

  // Hint: removes one wrong answer
  const lastHint = useRef(engine.hintTick)
  useEffect(() => {
    if (engine.hintTick === lastHint.current) return
    lastHint.current = engine.hintTick
    const open = q.options.map((_, i) => i).filter((i) => i !== q.correct && !wrongIdx.includes(i))
    if (open.length) setEliminated(open[0])
  }, [engine.hintTick, q, wrongIdx])

  const boss = q.kind === 'boss'
  return (
    <div className="flex w-full flex-col items-center gap-6 lg:gap-10">
      <div key={engine.shakeKey} className={`w-full ${engine.shakeKey > 0 ? 'shake' : ''}`}>
        <div key={round} className={`stamp ${slab} relative px-4 py-10 text-center sm:px-6 lg:py-16 ${boss ? 'boss-card' : ''}`}>
          {boss && (
            <span className="boss-tag absolute -top-5 left-4 border-4 border-ink bg-danger px-3 py-1 text-xl font-extrabold text-paper">
              BOSS ×3
            </span>
          )}
          {q.shape && (
            <div className="mb-4 flex justify-center">
              <ShapeSvg shape={q.shape} />
            </div>
          )}
          <p className={`font-extrabold tracking-tight ${q.shape ? 'text-4xl sm:text-5xl lg:text-6xl' : 'text-5xl sm:text-7xl lg:text-8xl'}`} aria-live="polite">
            {t(q.prompt)}
          </p>
        </div>
      </div>
      <div className="grid w-full grid-cols-2 gap-4 lg:gap-6">
        {q.options.map((o, i) => {
          const dead = wrongIdx.includes(i) || eliminated === i
          return (
            <button
              key={`${round}-${i}`}
              type="button"
              disabled={dead}
              onClick={() => choose(i)}
              className="blockin relative cursor-pointer border-4 border-ink px-3 py-6 text-4xl font-extrabold text-black shadow-[6px_6px_0_0_var(--ink)] transition active:translate-x-[3px] active:translate-y-[3px] active:shadow-[2px_2px_0_0_var(--ink)] disabled:cursor-not-allowed disabled:opacity-30 sm:text-5xl lg:py-10 lg:text-6xl"
              style={{ background: COLORS[i] }}
            >
              <span className="absolute left-2 top-1 text-base font-extrabold opacity-70">{i + 1}</span>
              {o}
            </button>
          )
        })}
      </div>
    </div>
  )
}
