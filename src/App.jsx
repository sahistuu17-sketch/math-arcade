import { useState, useEffect, useRef } from 'react'
import { generateQuestion } from './utils/mathGenerator'

const START_TIME = 30
const BONUS = 1     // secunde primite la răspuns corect
const PENALTY = 3   // secunde pierdute la greșeală

export default function App() {
  const [question, setQuestion] = useState(() => generateQuestion())
  const [input, setInput] = useState('')
  const [timeLeft, setTimeLeft] = useState(START_TIME)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [isOver, setIsOver] = useState(false)
  const [shake, setShake] = useState(false)
  const inputRef = useRef(null)

  // Cronometrul: scade 0.1 s la fiecare 100 ms
  useEffect(() => {
    if (isOver) return
    const id = setInterval(() => {
      setTimeLeft((t) => Math.max(t - 0.1, 0))
    }, 100)
    return () => clearInterval(id)
  }, [isOver])

  // Când timpul ajunge la 0, jocul se termină
  useEffect(() => {
    if (timeLeft <= 0) setIsOver(true)
  }, [timeLeft])

  // Cursorul revine automat în câmpul de răspuns
  useEffect(() => {
    inputRef.current?.focus()
  }, [question, isOver])

  function handleChange(e) {
    if (isOver) return
    const value = e.target.value.replace(/\D/g, '') // doar cifre
    const correct = String(question.answer)

    if (value === correct) {
      const newStreak = streak + 1
      const multiplier = Math.min(1 + Math.floor(newStreak / 5), 5)
      setStreak(newStreak)
      setScore((s) => s + 10 * multiplier)
      setTimeLeft((t) => Math.min(t + BONUS, START_TIME))
      setQuestion(generateQuestion(question.answer))
      setInput('')
    } else if (value.length >= correct.length) {
      setStreak(0)
      setTimeLeft((t) => Math.max(t - PENALTY, 0))
      setShake(true)
      setTimeout(() => setShake(false), 300)
      setInput('')
    } else {
      setInput(value)
    }
  }

  function restart() {
    setQuestion(generateQuestion())
    setInput('')
    setTimeLeft(START_TIME)
    setScore(0)
    setStreak(0)
    setIsOver(false)
  }

  const barColor = timeLeft < 7 ? 'bg-red-500' : 'bg-emerald-400'

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
      <div className={`w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl ${shake ? 'shake border-red-500' : ''}`}>
        <div className="flex justify-between mb-6">
          <div>
            <p className="text-xs text-slate-400 uppercase">Score</p>
            <p className="text-2xl font-black text-indigo-400">{score}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-400 uppercase">Streak</p>
            <p className={`text-2xl font-black ${streak >= 5 ? 'text-orange-400' : 'text-slate-200'}`}>
              🔥 {streak}
            </p>
          </div>
        </div>

        <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden mb-2">
          <div
            className={`h-full transition-all duration-100 ease-linear ${barColor}`}
            style={{ width: `${(timeLeft / START_TIME) * 100}%` }}
          />
        </div>
        <p className="text-center text-sm text-slate-400 mb-8">{timeLeft.toFixed(1)} s</p>

        {!isOver ? (
          <div className="text-center">
            <div className="text-6xl font-black mb-8">{question.text} = ?</div>
            <input
              ref={inputRef}
              value={input}
              onChange={handleChange}
              inputMode="numeric"
              placeholder="?"
              className="w-32 h-16 text-center text-3xl font-bold bg-slate-950 border-2 border-indigo-500 rounded-2xl text-indigo-300 focus:outline-none"
            />
          </div>
        ) : (
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-red-400 mb-2">Time's up!</h2>
            <p className="text-slate-300 mb-6">Final score: {score}</p>
            <button
              onClick={restart}
              className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl font-bold text-lg hover:brightness-110 active:scale-95 transition"
            >
              Play again
            </button>
          </div>
        )}
      </div>
    </div>
  )
}