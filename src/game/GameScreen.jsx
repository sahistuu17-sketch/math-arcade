import { explainMistake, lessonTitle } from '../utils/coach.js'
import { useEffect, useRef, useState } from 'react'
import { MODES } from '../data/modes.js'
import { MODE_COMPONENTS } from '../modes/index.js'
import { consumePowerup, recordRound, useProfile } from '../state/profile.js'
import { play } from '../utils/audio.js'
import { btn, btnPrimary, btnSmall, slab, tag } from '../ui/styles.js'
import Hypno from '../ui/Hypno.jsx'
import { levelInfo } from '../state/profile.js'
import { MILESTONES, getMultiplier, useGameEngine } from './useGameEngine.js'

export default function GameScreen({ modeId, theme, onExit }) {
  const mode = MODES[modeId]
  const profile = useProfile()
  const [phase, setPhase] = useState('ready')
  const [wantDouble, setWantDouble] = useState(false)
  const [doubleActive, setDoubleActive] = useState(false)
  const [roundKey, setRoundKey] = useState(0)

  function start() {
    play('click')
    setDoubleActive(wantDouble && consumePowerup('double'))
    setPhase('playing')
  }

  if (phase === 'ready') {
    const best = profile.stats.best[mode.id] || 0
    return (
      <div className="min-h-screen bg-tier font-sans text-ink" style={{ '--tier': theme.bgs[0] }}>
        <div className="mx-auto flex min-h-screen max-w-4xl flex-col justify-center gap-6 px-5 py-8">
          <div className={`${slab} pop p-6 sm:p-8`}>
            <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl">{mode.name}</h1>
            <p className="mt-4 text-xl font-medium leading-snug">{mode.rules}</p>
            <p className="mt-4 text-lg font-medium">
              Your best: <span className="font-extrabold">{best}</span>
            </p>
            {profile.powerups.double > 0 && (
              <button
                type="button"
                onClick={() => setWantDouble((v) => !v)}
                aria-pressed={wantDouble}
                className={`${btn} mt-5 ${wantDouble ? 'bg-ink! text-paper!' : ''}`}
              >
                Double coins this round ({profile.powerups.double} left)
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-4">
            <button type="button" onClick={start} className={`${btnPrimary} flex-1`}>
              Start
            </button>
            <button type="button" onClick={onExit} className={btn}>
              Back
            </button>
          </div>
          <p className="text-base font-medium">
            Shortcuts during the round: F freezes time, S skips, H gives a hint.
          </p>
        </div>
      </div>
    )
  }

  return (
    <Round
      key={roundKey}
      mode={mode}
      theme={theme}
      soundPack={profile.equipped.sound}
      musicTrack={profile.equipped.music}
      doubleActive={doubleActive}
      onExit={onExit}
      onAgain={() => {
        setDoubleActive(false)
        setRoundKey((k) => k + 1)
      }}
    />
  )
}

function Round({ mode, theme, soundPack, musicTrack, doubleActive, onExit, onAgain }) {
  const profile = useProfile()
  const bestScore = profile.stats.best[mode.id] || 0
  const [bestAtStart] = useState(bestScore)
  const engine = useGameEngine({ config: mode.config, soundPack, musicTrack, bestScore: bestAtStart })
  const ModeComponent = MODE_COMPONENTS[mode.id]
  const [result, setResult] = useState(null)
  const recorded = useRef(false)

  const coins = (engine.correct + engine.bonusCoins) * (doubleActive ? 2 : 1)

  // Save the finished round exactly once
  useEffect(() => {
    if (!engine.isOver || recorded.current) return
    recorded.current = true
    const res = recordRound({
      modeId: mode.id,
      score: engine.score,
      correct: engine.correct,
      wrong: engine.wrong,
      maxStreak: engine.maxStreak,
      bosses: engine.bosses,
      coins,
    })
    setResult(res)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine.isOver])

  // Keyboard shortcuts for the power-ups
  const { activateFreeze, activateSkip, activateHint } = engine
  useEffect(() => {
    const onKey = (e) => {
      const k = e.key.toLowerCase()
      if (k === 'f') activateFreeze()
      else if (k === 's' && mode.skips) activateSkip()
      else if (k === 'h' && mode.hints) activateHint()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activateFreeze, activateSkip, activateHint, mode.skips, mode.hints])

  const urgent = engine.timeLeft < 7 && !engine.isOver && !engine.frozen
  const pct = Math.max(0, Math.min(100, (engine.timeLeft / mode.config.maxTime) * 100))
  const barColor = engine.frozen ? '#38BDF8' : urgent ? 'var(--danger)' : 'var(--ink)'
  const playing = !engine.isOver

  // progress to the next multiplier step (every 5 streak)
  const intoStep = engine.multiplier >= 5 ? 5 : engine.streak % 5
  const nextMilestone = Object.keys(MILESTONES).map(Number).find((m) => m > engine.streak)
  const bestPct = bestAtStart > 0 ? Math.min(100, (engine.score / bestAtStart) * 100) : 0

  const powerups = (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" className={btnSmall} onClick={engine.activateFreeze} disabled={engine.isOver || engine.frozen || profile.powerups.freeze <= 0} title="Shortcut: F">
        Freeze ×{profile.powerups.freeze}
      </button>
      {mode.skips && (
        <button type="button" className={btnSmall} onClick={engine.activateSkip} disabled={engine.isOver || profile.powerups.skip <= 0} title="Shortcut: S">
          Skip ×{profile.powerups.skip}
        </button>
      )}
      {mode.hints && (
        <button type="button" className={btnSmall} onClick={engine.activateHint} disabled={engine.isOver || profile.powerups.hint <= 0} title="Shortcut: H">
          Hint ×{profile.powerups.hint}
        </button>
      )}
      {engine.frozen && <span className={`${tag} text-base font-extrabold`}>Time frozen</span>}
    </div>
  )

  return (
    <div
      className={`relative min-h-screen overflow-x-hidden bg-tier font-sans text-ink transition-colors duration-300 ${engine.milestone && engine.milestone.streak >= 20 ? 'shake' : ''}`}
      style={{ '--tier': theme.bgs[engine.multiplier - 1] }}
    >
      {playing && <Hypno tier={engine.multiplier} />}
      {engine.fever && playing && <div className="fever-overlay" aria-hidden="true" />}
      {engine.fever && playing && <div className="edge-glow" aria-hidden="true" />}
      {engine.milestone && playing && (
        <div className="banner-wrap" aria-live="assertive">
          <div key={engine.milestone.id} className="banner">
            {engine.milestone.text}
            <span className="mt-2 block text-[0.28em] tracking-normal">
              {engine.milestone.streak} IN A ROW · ×{getMultiplier(engine.milestone.streak)} POINTS
            </span>
          </div>
        </div>
      )}

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1700px] flex-col gap-4 px-4 py-4 lg:gap-6 lg:px-10 lg:py-6">
        {/* Time bar across the whole width */}
        <div className="relative flex items-center gap-3">
          <div
            className="h-10 flex-1 border-4 border-ink bg-paper shadow-[4px_4px_0_0_var(--ink)] lg:h-12"
            role="progressbar"
            aria-label="Time left"
            aria-valuemin={0}
            aria-valuemax={mode.config.maxTime}
            aria-valuenow={Math.round(engine.timeLeft)}
          >
            <div className="h-full transition-all duration-100 ease-linear" style={{ width: `${pct}%`, background: barColor }} />
          </div>
          <p className={`w-28 text-right text-3xl font-extrabold tabular-nums lg:w-32 lg:text-4xl ${urgent ? 'urgent' : ''}`}>
            {engine.timeLeft.toFixed(1)}s
          </p>
          {engine.popups.map((p) => (
            <span
              key={p.id}
              className={`floatup pointer-events-none absolute right-36 top-0 z-20 border-4 border-ink bg-paper px-2 text-xl font-extrabold lg:text-3xl ${
                p.kind === 'bad' ? 'text-danger' : 'text-ink'
              }`}
            >
              {p.text}
            </span>
          ))}
        </div>

        <div className="grid flex-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
          <main className="flex min-h-[50vh] flex-col items-center justify-center lg:min-h-[70vh]">
            {playing ? (
              <ModeComponent engine={engine} mode={mode} />
            ) : (
              <Over engine={engine} result={result} coins={coins} doubleActive={doubleActive} onAgain={onAgain} onExit={onExit} />
            )}
          </main>

          <aside className="order-first flex flex-col gap-4 lg:order-none lg:gap-5" aria-label="Round status">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:gap-5">
              <div className={`${tag} -rotate-1`}>
                <p className="text-sm font-medium">Score</p>
                <p key={engine.hitKey} className={`text-5xl font-extrabold leading-none tabular-nums lg:text-7xl ${engine.hitKey ? 'bump' : ''}`}>
                  {engine.score}
                </p>
                {bestAtStart > 0 && (
                  <div className="mt-2">
                    <div className="h-3 border-2 border-ink bg-paper">
                      <div className="h-full bg-ink" style={{ width: `${bestPct}%` }} />
                    </div>
                    <p className="mt-1 text-xs font-extrabold">
                      {engine.newBestLive ? 'NEW BEST!' : `Best: ${bestAtStart}`}
                    </p>
                  </div>
                )}
              </div>
              <div className={`${tag} rotate-1 ${engine.fever ? 'feverpulse bg-danger! text-paper!' : ''}`}>
                <p className="text-sm font-medium">Streak</p>
                <p className="flex items-baseline gap-2 font-extrabold leading-none tabular-nums">
                  <span key={engine.streak} className={`streak-num bump text-5xl lg:text-8xl`}>
                    {engine.streak}
                  </span>
                  {engine.multiplier > 1 && <span className="text-3xl lg:text-5xl">×{engine.multiplier}</span>}
                </p>
                <div className="mt-2 flex gap-1" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <span key={i} className={`h-3 flex-1 border-2 border-ink ${i < intoStep || engine.multiplier >= 5 ? 'bg-ink' : 'bg-paper'}`} />
                  ))}
                </div>
                <p className="mt-1 text-xs font-extrabold">
                  {nextMilestone ? `${nextMilestone - engine.streak} to ${MILESTONES[nextMilestone]}` : 'MAX POWER'}
                </p>
              </div>
            </div>
            {engine.fever && playing && (
              <div className="feverpulse border-4 border-ink bg-danger px-3 py-2 text-center text-2xl font-extrabold text-paper shadow-[4px_4px_0_0_var(--ink)]">
                FEVER MODE
              </div>
            )}
            {powerups}
            <button type="button" className={`${btnSmall} self-start`} onClick={onExit}>
              Quit
            </button>
          </aside>
        </div>
      </div>
    </div>
  )
}

function Over({ engine, result, coins, doubleActive, onAgain, onExit }) {
  const profile = useProfile()
  const lv = levelInfo(profile.xp)
  useEffect(() => {
    if (result?.leveledUp) play('levelup')
  }, [result])
  return (
    <div className={`${slab} pop w-full p-6 text-center sm:p-8`}>
      <h2 className="text-5xl font-extrabold tracking-tight sm:text-6xl">Out of time.</h2>
      <p className="mt-3 text-3xl font-extrabold tabular-nums">{engine.score} points</p>
      {result?.newBest && (
        <p className="stamp mt-3 inline-block border-4 border-ink bg-danger px-3 py-1 text-xl font-extrabold text-paper">New best!</p>
      )}

      <dl className="mx-auto mt-6 grid max-w-2xl grid-cols-2 gap-3 text-left sm:grid-cols-5">
        {[
          ['Correct', engine.correct],
          ['Mistakes', engine.wrong],
          ['Best streak', engine.maxStreak],
          ['Bosses', engine.bosses],
          [doubleActive ? 'Coins ×2' : 'Coins', `+${coins}`],
        ].map(([label, value]) => (
          <div key={label} className="border-4 border-ink p-2">
            <dt className="text-sm font-medium">{label}</dt>
            <dd className="text-2xl font-extrabold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      {result && (
        <div className="mx-auto mt-6 max-w-md text-left">
          <p className="text-lg font-extrabold">
            Level {lv.level} <span className="font-medium">· +{result.xp} XP</span>
          </p>
          <div className="mt-1 h-5 border-4 border-ink bg-paper">
            <div className="xpfill h-full bg-ink" style={{ width: `${(lv.into / lv.need) * 100}%` }} />
          </div>
          {result.challengeCoins > 0 && (
            <p className="mt-2 text-lg font-extrabold">Daily Challenge bonus: +{result.challengeCoins} coins</p>
          )}
          {result.leveledUp > 0 && (
            <p className="stamp mt-3 inline-block border-4 border-ink bg-danger px-3 py-1 text-xl font-extrabold text-paper">
              LEVEL UP! You are level {result.leveledUp} · +{result.levelCoins} coins
            </p>
          )}
        </div>
      )}

      {result?.unlocked?.length > 0 && (
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {result.unlocked.map((a) => (
            <div key={a.id} className={`${tag} pop text-left`}>
              <p className="text-sm font-medium">Achievement unlocked</p>
              <p className="text-lg font-extrabold">
                {a.name} <span className="font-medium">+{a.reward} coins</span>
              </p>
            </div>
          ))}
        </div>
      )}

      {engine.mistakes.length > 0 && (
        <div className="mt-6 text-left">
          <h3 className="text-xl font-extrabold">Coach: why you missed</h3>
          <ul className="mt-2 space-y-4 text-lg font-medium">
            {engine.mistakes.slice(0, 5).map((m, i) => {
              const c = explainMistake(m)
              const title = c.lesson ? lessonTitle(c.lesson) : null
              return (
                <li key={i} className="border-l-8 border-ink pl-3">
                  <p>
                    <span className="font-extrabold">{m.text}</span> <span className="opacity-70">(you: {m.yours})</span>
                  </p>
                  <p>
                    <span className="font-extrabold">Why:</span> {c.why}
                  </p>
                  <p>
                    <span className="font-extrabold">Next time:</span> {c.how}
                  </p>
                  {title && <p className="text-base opacity-80">Practise it in Learn: {title}</p>}
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <button type="button" onClick={onAgain} className={btnPrimary}>
          Go again
        </button>
        <button type="button" onClick={onExit} className={btn}>
          Menu
        </button>
      </div>
    </div>
  )
}
