import { useRef, useState } from 'react'
import { LESSONS, LESSON_REWARD, PASS_MARK, QUESTIONS_PER_LESSON } from '../data/lessons.js'
import { completeLesson, useProfile } from '../state/profile.js'
import Screen from '../ui/Screen.jsx'
import { box, btn, btnPrimary, btnSmall, slab, tag } from '../ui/styles.js'
import { play } from '../utils/audio.js'

export default function Learn({ onBack }) {
  const profile = useProfile()
  const [openId, setOpenId] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const lesson = LESSONS.find((l) => l.id === openId)

  if (lesson) return <LessonView key={`${lesson.id}-${attempt}`} lesson={lesson} profile={profile} onBack={() => setOpenId(null)} onRetry={() => setAttempt((n) => n + 1)} />

  const done = LESSONS.filter((l) => profile.lessons[l.id]).length
  return (
    <Screen title="Learn" onBack={onBack} coins={profile.coins}>
      <p className="text-xl font-medium">
        Mental-math tricks that make the game easier, and make you faster in real life. Read the trick, then answer {QUESTIONS_PER_LESSON} questions. Pass with {PASS_MARK} right to earn {LESSON_REWARD} coins.
      </p>
      <p className={`${tag} self-start text-lg font-extrabold`}>
        {done} / {LESSONS.length} learned
      </p>
      <ol className="grid gap-4">
        {LESSONS.map((l, i) => {
          const ok = profile.lessons[l.id]
          return (
            <li key={l.id}>
              <button type="button" onClick={() => setOpenId(l.id)} className={`${box} flex w-full cursor-pointer items-center gap-4 p-4 text-left shadow-[6px_6px_0_0_var(--ink)] transition active:translate-x-[3px] active:translate-y-[3px] active:shadow-[2px_2px_0_0_var(--ink)]`}>
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center border-4 border-ink text-2xl font-extrabold ${ok ? 'bg-ink text-paper' : 'bg-tier'}`}>{ok ? '✓' : i + 1}</span>
                <span className="min-w-0">
                  <span className="block text-2xl font-extrabold">{l.title}</span>
                  <span className="block text-lg font-medium">{l.trick}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </Screen>
  )
}

function LessonView({ lesson, profile, onBack, onRetry }) {
  const [phase, setPhase] = useState('read') // read | quiz | done
  const [questions] = useState(() => Array.from({ length: QUESTIONS_PER_LESSON }, () => lesson.make()))
  const [idx, setIdx] = useState(0)
  const [answer, setAnswer] = useState('')
  const [checked, setChecked] = useState(null) // null | { right, given }
  const [score, setScore] = useState(0)
  const [earned, setEarned] = useState(false)
  const inputRef = useRef(null)

  const q = questions[idx]
  const yesno = lesson.kind === 'yesno'

  function check(value) {
    if (checked) return
    const given = String(value).trim().toLowerCase()
    const right = given === String(q.answer)
    if (given === '') return
    setChecked({ right, given })
    if (right) setScore((s) => s + 1)
    play(right ? 'chip_correct' : 'chip_wrong')
  }

  function next() {
    if (idx + 1 < questions.length) {
      setIdx(idx + 1)
      setAnswer('')
      setChecked(null)
      setTimeout(() => inputRef.current?.focus(), 0)
    } else {
      const passed = score >= PASS_MARK
      if (passed) setEarned(completeLesson(lesson.id, LESSON_REWARD))
      setPhase('done')
    }
  }

  return (
    <Screen title={lesson.title} onBack={onBack} coins={profile.coins}>
      {phase === 'read' && (
        <>
          <p className={`${slab} p-5 text-2xl font-extrabold`}>{lesson.trick}</p>
          <div className="space-y-3 text-xl font-medium">
            {lesson.explain.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <div className={`${box} p-5`}>
            <p className="text-sm font-extrabold uppercase tracking-widest">Worked example</p>
            <p className="mt-1 text-3xl font-extrabold">{lesson.example.text}</p>
            <p className="mt-2 text-xl font-medium">{lesson.example.steps}</p>
            <p className="mt-2 text-2xl font-extrabold">= {lesson.example.answer}</p>
          </div>
          <button type="button" className={btnPrimary} onClick={() => setPhase('quiz')}>
            Got it, test me
          </button>
        </>
      )}

      {phase === 'quiz' && (
        <>
          <div className="flex items-center justify-between">
            <span className={tag}>
              Question {idx + 1} / {questions.length}
            </span>
            <span className={tag}>Score {score}</span>
          </div>
          <div className={`${slab} p-6 text-center`}>
            <p className="text-5xl font-extrabold tracking-tight sm:text-6xl">{q.text}</p>
          </div>

          {yesno ? (
            <div className="flex gap-4">
              {['yes', 'no'].map((v) => (
                <button key={v} type="button" disabled={Boolean(checked)} onClick={() => check(v)} className={`${btn} flex-1 text-2xl capitalize`}>
                  {v}
                </button>
              ))}
            </div>
          ) : (
            <form
              className="flex gap-3"
              onSubmit={(e) => {
                e.preventDefault()
                check(answer)
              }}
            >
              <input
                ref={inputRef}
                autoFocus
                inputMode="numeric"
                aria-label="Your answer"
                value={answer}
                onChange={(e) => setAnswer(e.target.value.replace(/[^0-9]/g, ''))}
                disabled={Boolean(checked)}
                className="h-16 min-w-0 flex-1 border-4 border-ink bg-paper px-4 text-3xl font-extrabold text-ink shadow-[4px_4px_0_0_var(--ink)] outline-none"
              />
              <button type="submit" className={btnPrimary} disabled={Boolean(checked)}>
                Check
              </button>
            </form>
          )}

          {checked && (
            <div className={`${box} pop p-5`} aria-live="polite">
              <p className="text-2xl font-extrabold">{checked.right ? 'Correct!' : `Not quite. The answer is ${q.answer}.`}</p>
              <p className="mt-2 text-xl font-medium">{q.steps}</p>
              <button type="button" autoFocus className={`${btnPrimary} mt-4`} onClick={next}>
                {idx + 1 < questions.length ? 'Next question' : 'See result'}
              </button>
            </div>
          )}
        </>
      )}

      {phase === 'done' && (
        <div className={`${slab} pop p-8 text-center`}>
          <h2 className="text-5xl font-extrabold tracking-tight">{score >= PASS_MARK ? 'Learned it!' : 'Almost.'}</h2>
          <p className="mt-3 text-2xl font-extrabold">
            {score} / {questions.length} correct
          </p>
          {score >= PASS_MARK && earned && <p className="mt-2 text-xl font-medium">+{LESSON_REWARD} coins</p>}
          {score < PASS_MARK && <p className="mt-2 text-xl font-medium">You need {PASS_MARK} right to pass. Read the trick again and retry.</p>}
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            {score < PASS_MARK && (
              <button type="button" className={btnPrimary} onClick={onRetry}>
                Try again
              </button>
            )}
            <button type="button" className={score >= PASS_MARK ? btnPrimary : btn} onClick={onBack}>
              All lessons
            </button>
          </div>
        </div>
      )}
    </Screen>
  )
}
