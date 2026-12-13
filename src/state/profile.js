// Tiny external store, persisted in localStorage.
// React components read it through the useProfile() hook.
import { useSyncExternalStore } from 'react'
import { ACHIEVEMENTS, DAILY_REWARDS } from '../data/catalog.js'

const KEY = 'math-arcade:v1'

const DEFAULTS = {
  coins: 100,
  xp: 0,
  weak: {},
  runs: [],
  challenge: { date: null, best: 0, streak: 0, last: null },
  missions: { date: null, progress: {}, claimed: {} },
  inventory: { sounds: ['chip'], themes: ['sunrise'] },
  equipped: { sound: 'chip', theme: 'sunrise', music: 'loop' },
  powerups: { freeze: 1, skip: 1, hint: 1, double: 0 },
  daily: { lastClaim: null, day: 0, weeks: 0 },
  stats: { rounds: 0, correct: 0, wrong: 0, bestStreak: 0, coinsEarned: 0, best: {}, played: {}, bosses: 0, mastered: 0 },
  achievements: {},
  lessons: {},
  ads: { date: null, count: 0 },
  settings: { sfx: true, music: true, haptics: true, lang: typeof navigator !== 'undefined' && /^ro/i.test(navigator.language || '') ? 'ro' : 'en', seenTutorial: false },
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)

function merge(base, saved) {
  if (!isObj(base) || !isObj(saved)) return saved === undefined ? base : saved
  const out = { ...base }
  for (const k of Object.keys(saved)) out[k] = k in base ? merge(base[k], saved[k]) : saved[k]
  return out
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return merge(DEFAULTS, raw ? JSON.parse(raw) : {})
  } catch {
    return DEFAULTS
  }
}

let state = load()
const listeners = new Set()

function set(next) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* storage unavailable (private mode): the game still works, progress just isn't saved */
  }
  listeners.forEach((fn) => fn())
}

export const getState = () => state
const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export const useProfile = () => useSyncExternalStore(subscribe, getState)

// ---------- helpers ----------
export function localDate(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function withAchievements(s, round) {
  const unlocked = []
  let next = s
  for (const a of ACHIEVEMENTS) {
    if (!next.achievements[a.id] && a.check(next, round)) {
      unlocked.push(a)
      next = {
        ...next,
        coins: next.coins + a.reward,
        achievements: { ...next.achievements, [a.id]: localDate() },
      }
    }
  }
  return { state: next, unlocked }
}

// ---------- actions ----------
export function addCoins(n) {
  set({ ...state, coins: state.coins + n })
}

// Marks a Learn lesson as passed. The coin reward is paid only the first time. Returns true if it was the first time.
export function completeLesson(id, reward) {
  if (state.lessons[id]) return false
  set({ ...state, coins: state.coins + reward, lessons: { ...state.lessons, [id]: true } })
  return true
}

export function buyItem(kind, id, price) {
  // kind: 'sounds' | 'themes'
  if (state.inventory[kind].includes(id)) return true
  if (state.coins < price) return false
  set({
    ...state,
    coins: state.coins - price,
    inventory: { ...state.inventory, [kind]: [...state.inventory[kind], id] },
  })
  return true
}

export function equip(kind, id) {
  // kind: 'sound' | 'theme'
  set({ ...state, equipped: { ...state.equipped, [kind]: id } })
}

export function buyPowerup(id, price) {
  if (state.coins < price) return false
  set({
    ...state,
    coins: state.coins - price,
    powerups: { ...state.powerups, [id]: (state.powerups[id] || 0) + 1 },
  })
  return true
}

export function consumePowerup(id) {
  if ((state.powerups[id] || 0) <= 0) return false
  set({ ...state, powerups: { ...state.powerups, [id]: state.powerups[id] - 1 } })
  return true
}

export function setSetting(key, value) {
  set({ ...state, settings: { ...state.settings, [key]: value } })
}

export function toggleSetting(key) {
  set({ ...state, settings: { ...state.settings, [key]: !state.settings[key] } })
}

export function getDailyStatus(s = state) {
  const today = localDate()
  if (s.daily.lastClaim === today) return { canClaim: false, nextDay: s.daily.day }
  const y = new Date()
  y.setDate(y.getDate() - 1)
  const continues = s.daily.lastClaim === localDate(y)
  const nextDay = continues ? (s.daily.day % 7) + 1 : 1
  return { canClaim: true, nextDay }
}

export function claimDaily() {
  const status = getDailyStatus()
  if (!status.canClaim) return null
  const reward = DAILY_REWARDS[status.nextDay - 1]
  let next = {
    ...state,
    coins: state.coins + (reward.coins || 0),
    powerups: { ...state.powerups },
    daily: {
      lastClaim: localDate(),
      day: status.nextDay,
      weeks: state.daily.weeks + (status.nextDay === 7 ? 1 : 0),
    },
  }
  for (const id of ['freeze', 'skip', 'hint', 'double']) {
    if (reward[id]) next.powerups[id] = (next.powerups[id] || 0) + reward[id]
  }
  const res = withAchievements(next, null)
  set(res.state)
  return { reward, day: status.nextDay, unlocked: res.unlocked }
}

// ---------- Weak spots (facts you got wrong; they come back in "Fix My Mistakes") ----------
export const factKey = (q) => `${q.a}|${q.op === '-' ? '−' : q.op}|${q.b}`
export function noteFact(q, ok) {
  if (!q || !['+', '-', '×', '÷'].includes(q.op)) return
  const key = `${q.a}|${q.op}|${q.b}`
  const cur = state.weak[key]
  if (ok) {
    if (!cur) return
    const next = { ...state.weak }
    let stats = state.stats
    if (cur.c + 1 >= 3) {
      delete next[key] // answered right 3 times in a row: mastered
      stats = { ...stats, mastered: (stats.mastered || 0) + 1 }
    } else next[key] = { ...cur, c: cur.c + 1 }
    set({ ...state, weak: next, stats })
  } else {
    const missed = cur ? cur.m + 1 : 1
    const weak = { ...state.weak, [key]: { m: missed, c: 0, t: Date.now() } }
    // keep the list small: drop the least-missed oldest facts
    const keys = Object.keys(weak)
    if (keys.length > 60) {
      keys.sort((x, y) => weak[x].m - weak[y].m || weak[x].t - weak[y].t)
      delete weak[keys[0]]
    }
    set({ ...state, weak })
  }
}
export const weakList = (s = state) =>
  Object.entries(s.weak)
    .map(([key, v]) => ({ key, ...v }))
    .sort((a, b) => b.m - a.m || b.t - a.t)

// ---------- Rank titles ----------
const RANKS = ['Rookie', 'Counter', 'Adder', 'Multiplier', 'Calculator', 'Wizard', 'Mathlete', 'Grandmaster', 'Legend']
export const rankFor = (lvl) => RANKS[Math.min(Math.floor((lvl - 1) / 3), RANKS.length - 1)]

// ---------- XP and player level ----------
// Level n needs XP_PER_LEVEL(n) more XP than level n-1; it grows a little each level.
export const xpForLevel = (lvl) => 60 + 25 * (lvl - 1)
export function levelInfo(xp) {
  let lvl = 1
  let left = xp
  while (left >= xpForLevel(lvl)) {
    left -= xpForLevel(lvl)
    lvl++
  }
  return { level: lvl, into: left, need: xpForLevel(lvl) }
}
export const roundXp = (r) => r.correct * 2 + r.maxStreak * 3 + (r.bosses || 0) * 15
export const levelReward = (lvl) => 25 + lvl * 10

// ---------- Daily missions (3 per day, same for everyone on a given date) ----------
export const MISSION_POOL = [
  { id: 'correct', text: 'Answer {n} questions correctly', targets: [30, 40, 60], reward: 40, stat: 'correct' },
  { id: 'streak', text: 'Reach a streak of {n}', targets: [10, 15, 20], reward: 60, stat: 'maxStreak', max: true },
  { id: 'rounds', text: 'Play {n} rounds', targets: [3, 4, 5], reward: 30, stat: 'rounds' },
  { id: 'boss', text: 'Beat {n} boss questions', targets: [2, 3, 5], reward: 70, stat: 'bosses' },
  { id: 'score', text: 'Score {n} points in one round', targets: [250, 400, 600], reward: 60, stat: 'score', max: true },
]
export function todaysMissions(date = localDate()) {
  const seed = [...date].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
  const order = MISSION_POOL.map((m, i) => [(seed * (i + 3) * 2654435761) % 997, m]).sort((a, b) => a[0] - b[0])
  return order.slice(0, 3).map(([, m], i) => {
    const target = m.targets[(seed + i) % 3]
    return { ...m, target, label: m.text.replace('{n}', target) }
  })
}
function missionsFor(s) {
  const today = localDate()
  return s.missions.date === today ? s.missions : { date: today, progress: {}, claimed: {} }
}
export function claimMission(id) {
  const m = todaysMissions().find((x) => x.id === id)
  const cur = missionsFor(state)
  if (!m || cur.claimed[id] || (cur.progress[id] || 0) < m.target) return false
  set({
    ...state,
    coins: state.coins + m.reward,
    missions: { ...cur, claimed: { ...cur.claimed, [id]: true } },
  })
  return true
}

export function recordRound(r) {
  const prev = state
  const cur = missionsFor(prev)
  const progress = { ...cur.progress }
  for (const m of todaysMissions()) {
    const v = { correct: r.correct, maxStreak: r.maxStreak, rounds: 1, bosses: r.bosses || 0, score: r.score }[m.stat]
    progress[m.id] = m.max ? Math.max(progress[m.id] || 0, v) : (progress[m.id] || 0) + v
  }
  const xpBefore = levelInfo(prev.xp)
  const xpAfter = levelInfo(prev.xp + roundXp(r))
  let levelCoins = 0
  for (let l = xpBefore.level + 1; l <= xpAfter.level; l++) levelCoins += levelReward(l)
  const prevBest = prev.stats.best[r.modeId] || 0
  const s = {
    ...prev,
    coins: prev.coins + r.coins + levelCoins,
    xp: prev.xp + roundXp(r),
    runs: r.score > 0 ? [...prev.runs, { mode: r.modeId, score: r.score, date: localDate() }].sort((a, b) => b.score - a.score).slice(0, 60) : prev.runs,
    missions: { ...cur, progress },
    stats: {
      ...prev.stats,
      rounds: prev.stats.rounds + 1,
      correct: prev.stats.correct + r.correct,
      wrong: prev.stats.wrong + r.wrong,
      bestStreak: Math.max(prev.stats.bestStreak, r.maxStreak),
      coinsEarned: prev.stats.coinsEarned + r.coins,
      bosses: (prev.stats.bosses || 0) + (r.bosses || 0),
      best: { ...prev.stats.best, [r.modeId]: Math.max(prevBest, r.score) },
      played: { ...prev.stats.played, [r.modeId]: (prev.stats.played[r.modeId] || 0) + 1 },
    },
  }
  let s2 = s
  let challengeCoins = 0
  if (r.modeId === 'daily') {
    const today = localDate()
    const ch = prev.challenge
    const y = new Date()
    y.setDate(y.getDate() - 1)
    const first = ch.date !== today
    if (first) challengeCoins = 50
    s2 = {
      ...s,
      coins: s.coins + challengeCoins,
      challenge: {
        date: today,
        best: first ? r.score : Math.max(ch.best, r.score),
        streak: first ? (ch.last === localDate(y) ? ch.streak + 1 : 1) : ch.streak,
        last: today,
      },
    }
  }
  const res = withAchievements(s2, r)
  set(res.state)
  return {
    challengeCoins,
    newBest: r.score > prevBest && r.score > 0,
    unlocked: res.unlocked,
    xp: roundXp(r),
    leveledUp: xpAfter.level > xpBefore.level ? xpAfter.level : 0,
    levelCoins,
  }
}

export const AD_LIMIT = 3

export function getAdsLeft(s = state) {
  return s.ads.date === localDate() ? Math.max(0, AD_LIMIT - s.ads.count) : AD_LIMIT
}

export function claimAdReward() {
  if (getAdsLeft() <= 0) return false
  const today = localDate()
  const count = state.ads.date === today ? state.ads.count + 1 : 1
  set({ ...state, coins: state.coins + 100, ads: { date: today, count } })
  return true
}

export function resetProgress() {
  set(DEFAULTS)
}
