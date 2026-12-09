export const SOUND_PACKS = [
  { id: 'chip', name: 'Chiptune', price: 0, desc: 'Classic 8-bit blips and buzzes.' },
  { id: 'bell', name: 'Glass bells', price: 150, desc: 'Soft chimes, dull thud on mistakes.' },
  { id: 'laser', name: 'Laser', price: 200, desc: 'Sci-fi zaps going up, zaps going down.' },
  { id: 'boing', name: 'Boing', price: 250, desc: 'Springy boing, sad trombone on mistakes.' },
]

export const POWERUPS = {
  freeze: { id: 'freeze', name: 'Time Freeze', desc: 'Stops the clock for 3 seconds.', price: 60 },
  skip: { id: 'skip', name: 'Skip', desc: 'Swaps the current question, no penalty.', price: 40 },
  hint: { id: 'hint', name: 'Hint', desc: 'Shows a clue for the current question.', price: 30 },
  double: { id: 'double', name: 'Double coins', desc: 'Doubles the coins earned in one round.', price: 100 },
}

export const POWERUP_LIST = Object.values(POWERUPS)

export const DAILY_REWARDS = [
  { coins: 50, label: '50 coins' },
  { coins: 30, freeze: 1, label: '30 coins + Time Freeze' },
  { coins: 100, label: '100 coins' },
  { coins: 50, skip: 1, hint: 1, label: '50 coins + Skip + Hint' },
  { coins: 150, label: '150 coins' },
  { coins: 80, freeze: 2, label: '80 coins + 2 Time Freezes' },
  { coins: 500, freeze: 1, skip: 1, hint: 1, double: 1, label: '500 coins + one of each power-up' },
]

export const ACHIEVEMENTS = [
  { id: 'first', name: 'First round', desc: 'Finish any round.', reward: 20, check: (p) => p.stats.rounds >= 1 },
  { id: 'streak10', name: 'Heating up', desc: 'Reach a streak of 10.', reward: 30, check: (p) => p.stats.bestStreak >= 10 },
  { id: 'streak20', name: 'Unstoppable', desc: 'Reach a streak of 20.', reward: 80, check: (p) => p.stats.bestStreak >= 20 },
  { id: 'streak40', name: 'Machine', desc: 'Reach a streak of 40.', reward: 200, check: (p) => p.stats.bestStreak >= 40 },
  { id: 'correct100', name: 'Century', desc: '100 correct answers in total.', reward: 50, check: (p) => p.stats.correct >= 100 },
  { id: 'correct1000', name: 'Human calculator', desc: '1000 correct answers in total.', reward: 250, check: (p) => p.stats.correct >= 1000 },
  { id: 'flawless', name: 'Flawless', desc: '15+ correct and no mistakes in one round.', reward: 100, check: (p, r) => !!r && r.correct >= 15 && r.wrong === 0 },
  { id: 'explorer', name: 'Explorer', desc: 'Play every game mode at least once.', reward: 60, check: (p) => ['arcade', 'timeattack', 'operator', 'quiz', 'falling', 'zen'].every((m) => (p.stats.played[m] || 0) > 0) },
  { id: 'boss10', name: 'Boss slayer', desc: 'Beat 10 boss questions.', reward: 120, check: (p) => (p.stats.bosses || 0) >= 10 },
  { id: 'mastery', name: 'Fixed it', desc: 'Retire 10 of your own mistakes in Fix My Mistakes.', reward: 120, check: (p) => (p.stats.mastered || 0) >= 10 },
  { id: 'dailystreak3', name: 'Daily habit', desc: 'Play the Daily Challenge 3 days in a row.', reward: 100, check: (p) => p.challenge.streak >= 3 },
  { id: 'level5', name: 'Level 5', desc: 'Reach player level 5.', reward: 100, check: (p) => p.xp >= 60 + 85 + 110 + 135 },
  { id: 'regular', name: 'Regular', desc: 'Complete a full 7-day daily bonus cycle.', reward: 100, check: (p) => p.daily.weeks >= 1 },
]
