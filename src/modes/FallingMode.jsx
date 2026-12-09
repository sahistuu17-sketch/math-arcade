// Equations fall from the top. Type the answer of any of them: the lowest match is cleared.
import { useEffect, useRef, useState } from 'react'
import { generateQuestion, levelFor } from '../utils/mathGenerator.js'

const MAX_BLOCKS = 5

function makeBlock(list, level, id) {
  let q = generateQuestion({ level })
  for (let i = 0; i < 20 && list.some((b) => b.answer === q.answer); i++) {
    q = generateQuestion({ level })
  }
  let x = 4 + Math.random() * 58
  for (let i = 0; i < 12; i++) {
    const clash = list.some((b) => b.y < 24 && Math.abs(b.x - x) < 26)
    if (!clash) break
    x = 4 + Math.random() * 58
  }
  return { id, text: q.text, answer: q.answer, x, y: 0 }
}

const lowest = (list) => list.reduce((best, b) => (!best || b.y > best.y ? b : best), null)

export default function FallingMode({ engine }) {
  const level = levelFor(engine.correct)
  const [blocks, setBlocks] = useState([])
  const [input, setInput] = useState('')
  const blocksRef = useRef([])
  const idRef = useRef(0)
  const spawnIn = useRef(0.3)
  const inputRef = useRef(null)

  // Latest engine/level for the animation loop (which is created only once)
  const engineRef = useRef(engine)
  engineRef.current = engine
  const levelRef = useRef(level)
  levelRef.current = level

  useEffect(() => {
    inputRef.current?.focus()
    let raf
    let last = performance.now()
    const loop = (now) => {
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      const e = engineRef.current
      if (!e.isOver && !e.frozen) {
        const lvl = levelRef.current
        const speed = 10 + lvl * 3 + Math.min(e.correct * 0.25, 10) // % of the field per second
        let list = blocksRef.current.map((b) => ({ ...b, y: b.y + speed * dt }))

        const missed = list.filter((b) => b.y >= 100)
        if (missed.length) {
          list = list.filter((b) => b.y < 100)
          missed.forEach((b) => e.onWrong({ text: `${b.text} = ${b.answer}`, yours: 'missed' }))
        }

        spawnIn.current -= dt
        if (spawnIn.current <= 0) {
          if (list.length < MAX_BLOCKS) {
            list.push(makeBlock(list, lvl, ++idRef.current))
            spawnIn.current = Math.max(1.1, 2.8 - lvl * 0.3 - e.correct * 0.02)
          } else {
            spawnIn.current = 0.3
          }
        }
        blocksRef.current = list
        setBlocks(list)
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  function clearBlock(block) {
    blocksRef.current = blocksRef.current.filter((b) => b.id !== block.id)
    setBlocks(blocksRef.current)
    setInput('')
    engine.onCorrect()
  }

  function resolve(value, { enter }) {
    const list = blocksRef.current
    if (!value) {
      setInput('')
      return
    }
    if (list.length === 0) {
      setInput('')
      return
    }
    const exact = list.filter((b) => String(b.answer) === value)
    const longer = list.some((b) => String(b.answer).length > value.length && String(b.answer).startsWith(value))

    if (exact.length && (!longer || enter)) {
      clearBlock(lowest(exact))
    } else if (longer && !enter) {
      setInput(value) // could still become a longer answer
    } else {
      const asked = lowest(list)
      engine.onWrong({ text: `${asked.text} = ${asked.answer}`, yours: value })
      setInput('')
    }
  }

  function handleChange(e) {
    if (engine.isOver) return
    resolve(e.target.value.replace(/\D/g, ''), { enter: false })
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !engine.isOver) {
      e.preventDefault()
      resolve(input, { enter: true })
    }
  }

  // Skip power-up: clears the lowest block with no penalty
  const lastSkip = useRef(engine.skipTick)
  useEffect(() => {
    if (engine.skipTick === lastSkip.current) return
    lastSkip.current = engine.skipTick
    const target = lowest(blocksRef.current)
    if (target) {
      blocksRef.current = blocksRef.current.filter((b) => b.id !== target.id)
      setBlocks(blocksRef.current)
    }
  }, [engine.skipTick])

  const lowestId = lowest(blocks)?.id

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div key={engine.shakeKey} className={`w-full ${engine.shakeKey > 0 ? 'shake' : ''}`}>
        <div
          className="relative h-[min(26rem,46vh)] w-full overflow-hidden border-4 border-ink bg-paper shadow-[10px_10px_0_0_var(--ink)]"
          aria-label="Falling equations"
        >
          {blocks.map((b) => (
            <div
              key={b.id}
              className={`blockin absolute whitespace-nowrap border-4 border-ink px-3 py-1.5 text-2xl font-extrabold shadow-[4px_4px_0_0_var(--ink)] sm:text-3xl ${
                b.id === lowestId ? 'bg-ink text-paper' : 'bg-paper text-ink'
              }`}
              style={{ left: `${b.x}%`, top: `${b.y * 0.84}%` }}
            >
              {b.text}
            </div>
          ))}
          <div className="absolute inset-x-0 bottom-0 h-4 bg-danger" />
        </div>
      </div>
      <input
        ref={inputRef}
        value={input}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        inputMode="numeric"
        autoComplete="off"
        aria-label="Your answer"
        placeholder="?"
        className="h-16 w-40 border-4 border-ink bg-paper text-center text-4xl font-extrabold text-ink shadow-[6px_6px_0_0_var(--ink)] outline-none placeholder:opacity-30 focus:translate-x-[2px] focus:translate-y-[2px] focus:shadow-[4px_4px_0_0_var(--ink)]"
      />
    </div>
  )
}
