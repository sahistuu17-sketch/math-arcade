// The shared game engine: timer, score, streak, multiplier, fever mode, power-ups.
// Modes (src/modes) only decide what a "question" is and call onCorrect / onWrong.
import { useCallback, useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { consumePowerup } from '../state/profile.js'
import { buzz, play, playCorrect, playWrong, setMusicRate, startMusic, stopMusic } from '../utils/audio.js'

export const FEVER_STREAK = 10
// Streak milestones: a big banner appears when the streak reaches one of these.
export const MILESTONES = {
  5: 'HOT!',
  10: 'FEVER!',
  15: 'ON FIRE!',
  20: 'UNSTOPPABLE!',
  30: 'LEGENDARY!',
  40: 'GODLIKE!',
  50: 'IMPOSSIBLE!',
}
export const getMultiplier = (streak) => Math.min(1 + Math.floor(streak / 5), 5)

export function useGameEngine({ config, soundPack, musicTrack, bestScore = 0 }) {
  const [timeLeft, setTimeLeft] = useState(config.startTime)
  const [frozenLeft, setFrozenLeft] = useState(0)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [maxStreak, setMaxStreak] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [wrong, setWrong] = useState(0)
  const [bonusCoins, setBonusCoins] = useState(0)
  const [mistakes, setMistakes] = useState([])
  const [isOver, setIsOver] = useState(false)
  const [shakeKey, setShakeKey] = useState(0)
  const [popups, setPopups] = useState([])
  const [skipTick, setSkipTick] = useState(0)
  const [hintTick, setHintTick] = useState(0)
  const [bosses, setBosses] = useState(0)
  const [milestone, setMilestone] = useState(null)
  const [hitKey, setHitKey] = useState(0)
  const [newBestLive, setNewBestLive] = useState(false)

  // Mutable mirror of the values that callbacks need to read synchronously
  const live = useRef({ correct: 0, score: 0, streak: 0, over: false, frozen: 0, popupId: 0 })

  const pushPopup = useCallback((text, kind) => {
    const id = ++live.current.popupId
    setPopups((p) => [...p.slice(-3), { id, text, kind }])
    setTimeout(() => setPopups((p) => p.filter((x) => x.id !== id)), 900)
  }, [])

  // Clock (based on real timestamps so a busy tab can't stretch time)
  useEffect(() => {
    if (isOver) return undefined
    let last = performance.now()
    const id = setInterval(() => {
      const now = performance.now()
      const dt = Math.min((now - last) / 1000, 0.25)
      last = now
      if (live.current.frozen > 0) {
        live.current.frozen = Math.max(0, live.current.frozen - dt)
        setFrozenLeft(live.current.frozen)
        return
      }
      setTimeLeft((t) => Math.max(0, t - dt))
    }, 100)
    return () => clearInterval(id)
  }, [isOver])

  useEffect(() => {
    if (timeLeft <= 0 && !isOver) {
      live.current.over = true
      setIsOver(true)
    }
  }, [timeLeft, isOver])

  // Music: starts with the round, speeds up in fever mode and in the last seconds
  useEffect(() => {
    startMusic(musicTrack)
    return () => stopMusic()
    // the track is chosen in the menu, it does not change during a round
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fever = streak >= FEVER_STREAK
  const low = timeLeft < 5
  useEffect(() => {
    setMusicRate(isOver ? 1 : fever ? 1.2 : low ? 1.15 : 1)
  }, [fever, low, isOver])

  const secondsLeft = Math.ceil(timeLeft)
  useEffect(() => {
    if (!isOver && secondsLeft > 0 && secondsLeft <= 5 && live.current.frozen === 0) play('tick')
  }, [secondsLeft, isOver])

  useEffect(() => {
    if (isOver) {
      stopMusic()
      play('gameover')
      buzz([100, 60, 200])
    }
  }, [isOver])

  const onCorrect = useCallback((opts = {}) => {
    if (live.current.over) return
    const boss = Boolean(opts.boss)
    const newStreak = live.current.streak + 1
    live.current.streak = newStreak
    const multiplier = getMultiplier(newStreak)
    const inFever = newStreak >= FEVER_STREAK
    const bonus = config.bonus > 0 ? config.bonus + (inFever ? 0.5 : 0) : 0

    setStreak(newStreak)
    setMaxStreak((m) => Math.max(m, newStreak))
    const points = 10 * multiplier * (boss ? 3 : 1)
    const prevScore = live.current.score
    const ns = prevScore + points
    live.current.score = ns
    setScore(ns)
    if (bestScore > 0 && prevScore <= bestScore && ns > bestScore) {
      setNewBestLive(true)
      pushPopup('NEW BEST!', 'coin')
      play('newbest')
      confetti({ particleCount: 90, spread: 100, origin: { y: 0.5 }, disableForReducedMotion: true })
    }
    setHitKey((k) => k + 1)
    if (boss) {
      setBosses((b) => b + 1)
      setTimeLeft((t) => Math.min(t + 3, config.maxTime))
      pushPopup(`BOSS +${points}`, 'coin')
      play('boss')
    }
    setCorrect((c) => c + 1)
    const totalCorrect = ++live.current.correct
    if (bonus > 0) {
      setTimeLeft((t) => Math.min(t + bonus, config.maxTime))
      pushPopup(`+${bonus}s`, 'good')
    }
    if (newStreak % 5 === 0) {
      setBonusCoins((b) => b + 5)
      pushPopup('+5 coins', 'coin')
    }
    playCorrect(soundPack, newStreak)
    buzz(15)
    if (MILESTONES[newStreak]) {
      setMilestone({ id: newStreak, streak: newStreak, text: MILESTONES[newStreak] })
      setTimeout(() => setMilestone((m) => (m && m.streak === newStreak ? null : m)), 1500)
      play(newStreak >= 30 ? 'streak30' : newStreak >= 20 ? 'streak20' : newStreak >= 10 ? 'ten' : 'streak5')
      const big = newStreak >= 20
      confetti({
        particleCount: Math.min(60 + newStreak * 6, 320),
        spread: big ? 160 : 90,
        startVelocity: big ? 55 : 40,
        origin: { y: 0.6 },
        disableForReducedMotion: true,
      })
      if (big) {
        confetti({ particleCount: 80, angle: 60, spread: 70, origin: { x: 0, y: 0.8 }, disableForReducedMotion: true })
        confetti({ particleCount: 80, angle: 120, spread: 70, origin: { x: 1, y: 0.8 }, disableForReducedMotion: true })
      }
      setShakeKey((k) => k + 1)
    } else if (totalCorrect % 10 === 0 && !boss) {
      play('ten')
      confetti({ particleCount: 50, spread: 70, startVelocity: 30, origin: { y: 0.7 }, disableForReducedMotion: true })
    } else if (newStreak > 5) {
      confetti({ particleCount: 6 + newStreak, spread: 50, startVelocity: 22, ticks: 60, origin: { y: 0.75 }, disableForReducedMotion: true })
    }
  }, [config, soundPack, pushPopup, bestScore])

  const onWrong = useCallback(
    (info) => {
      if (live.current.over) return
      const lost = live.current.streak
      live.current.streak = 0
      setStreak(0)
      setWrong((w) => w + 1)
      setTimeLeft((t) => Math.max(0, t - config.penalty))
      if (config.penalty > 0) pushPopup(`-${config.penalty}s`, 'bad')
      setShakeKey((k) => k + 1)
      if (info) setMistakes((m) => [...m, info].slice(0, 40))
      playWrong(soundPack)
      if (lost >= 10) {
        play('broken')
        pushPopup(`${lost} STREAK LOST`, 'bad')
      }
      buzz([40, 40, 40])
    },
    [config, soundPack, pushPopup],
  )

  const activateFreeze = useCallback(() => {
    if (live.current.over || live.current.frozen > 0) return
    if (!consumePowerup('freeze')) return
    live.current.frozen = 3
    setFrozenLeft(3)
    play('freeze')
  }, [])

  const activateSkip = useCallback(() => {
    if (live.current.over) return
    if (!consumePowerup('skip')) return
    setSkipTick((t) => t + 1)
    play('skip')
  }, [])

  const activateHint = useCallback(() => {
    if (live.current.over) return
    if (!consumePowerup('hint')) return
    setHintTick((t) => t + 1)
    play('click')
  }, [])

  return {
    timeLeft,
    frozenLeft,
    frozen: frozenLeft > 0,
    score,
    streak,
    maxStreak,
    correct,
    wrong,
    bonusCoins,
    mistakes,
    isOver,
    shakeKey,
    popups,
    skipTick,
    hintTick,
    bosses,
    milestone,
    hitKey,
    newBestLive,
    fever,
    multiplier: getMultiplier(streak),
    onCorrect,
    onWrong,
    activateFreeze,
    activateSkip,
    activateHint,
  }
}
