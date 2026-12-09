// "7 ? 3 = 21": choose the operator that makes the equation true.
import { useEffect, useRef, useState } from 'react'
import { applyOp, generateOperatorQuestion, levelFor } from '../utils/mathGenerator.js'
import { slab } from '../ui/styles.js'

const OPS = ['+', '-', '×', '÷']
const KEYS = { '+': '+', '-': '-', '*': '×', x: '×', X: '×', '/': '÷', ':': '÷' }
const LABEL = { '+': 'plus', '-': 'minus', '×': 'times', '÷': 'divided by' }

export default function OperatorMode({ engine }) {
  const level = levelFor(engine.correct)
  const [q, setQ] = useState(() => generateOperatorQuestion(1))
  const [round, setRound] = useState(0)
  const [wrongOps, setWrongOps] = useState([])
  const [hinted, setHinted] = useState(false)

  const next = (lvl = level) => {
    setQ(generateOperatorQuestion(lvl))
    setRound((r) => r + 1)
    setWrongOps([])
    setHinted(false)
  }

  function press(op) {
    if (engine.isOver || wrongOps.includes(op)) return
    if (applyOp(q.a, q.b, op) === q.result) {
      engine.onCorrect()
      next()
    } else {
      engine.onWrong({ text: `${q.a} ${q.op} ${q.b} = ${q.result}`, yours: `${q.a} ${op} ${q.b}` })
      setWrongOps((w) => [...w, op])
    }
  }

  // Keyboard: + - * / (x also works for times)
  const pressRef = useRef(press)
  pressRef.current = press
  useEffect(() => {
    const onKey = (e) => {
      const op = KEYS[e.key]
      if (op) {
        e.preventDefault()
        pressRef.current(op)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const lastSkip = useRef(engine.skipTick)
  useEffect(() => {
    if (engine.skipTick === lastSkip.current) return
    lastSkip.current = engine.skipTick
    next()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine.skipTick])

  const lastHint = useRef(engine.hintTick)
  useEffect(() => {
    if (engine.hintTick === lastHint.current) return
    lastHint.current = engine.hintTick
    setHinted(true)
  }, [engine.hintTick])

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <div key={engine.shakeKey} className={`w-full ${engine.shakeKey > 0 ? 'shake' : ''}`}>
        <div key={round} className={`stamp ${slab} px-4 py-12 text-center sm:px-6`}>
          <p className="text-6xl font-extrabold tracking-tight sm:text-8xl" aria-live="polite">
            {q.a} <span className="inline-block w-[1.1em] border-b-8 border-ink align-baseline">&nbsp;</span> {q.b} = {q.result}
          </p>
        </div>
      </div>
      <div className="grid w-full max-w-xl grid-cols-4 gap-3 lg:max-w-4xl lg:gap-6">
        {OPS.map((op) => {
          const isWrong = wrongOps.includes(op)
          const isHint = hinted && op === q.op
          return (
            <button
              key={op}
              type="button"
              onClick={() => press(op)}
              disabled={isWrong}
              aria-label={LABEL[op]}
              className={`h-24 cursor-pointer lg:h-32 lg:text-7xl border-4 border-ink text-5xl font-extrabold shadow-[5px_5px_0_0_var(--ink)] transition active:translate-x-[3px] active:translate-y-[3px] active:shadow-[2px_2px_0_0_var(--ink)] disabled:cursor-not-allowed disabled:opacity-30 ${
                isHint ? 'bg-ink text-paper' : 'bg-paper text-ink'
              }`}
            >
              {op}
            </button>
          )
        })}
      </div>
    </div>
  )
}
