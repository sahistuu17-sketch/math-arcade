# Math Arcade

A fast, neo-brutalist math game built with React + Vite + Tailwind CSS.

## Features
- 4 modes: Arcade (chained operations), Time Attack, Missing Operator, Falling Numbers
- Streak multiplier (x1..x5) and Fever Mode (streak >= 10)
- Sound packs, selectable free music (CC BY 4.0), adaptive 8-bit loop
- Coins, shop (sounds, themes, power-ups), daily bonus, achievements, stats
- Power-ups: Time Freeze, Skip, Hint, Double coins (keys F / S / H)
- Progress saved in localStorage

## Run
```
npm install
npm run dev
```
Build for production: `npm run build` (output in `dist/`).

## Tech
React 19, Vite, Tailwind CSS v4, Howler.js, canvas-confetti.

## Notes
- Rewarded ads are a demo stub (`src/utils/ads.js`); plug a real SDK there.
- Fonts load from Google Fonts (needs internet).
- Music credits: see `CREDITS.md`.

## Coach
After a round, the game-over screen explains each mistake (off by one, forgotten carry, wrong sign...) and points to the matching Learn lesson. Tests: `node tests/coach.test.mjs`.

## Learn
Nine mental-math lessons (src/data/lessons.js) with a worked example and 5 generated questions each. Passing earns coins. Tests: `node tests/lessons.test.mjs`.

- Quiz Mix: mixed questions with 4 answer choices (keys 1-4)

## New in this version
- Full-screen game layout with a side panel; hypnotic animated backgrounds (src/ui/Hypno.jsx) that intensify with the streak
- Streak banners (HOT / FEVER / UNSTOPPABLE ...), screen shake, confetti, live NEW BEST
- Boss questions every 10th answer (x3 points, +3s), 7 difficulty levels
- Player XP + levels (coins per level up) and 3 daily missions
- Special sounds: every 10 correct answers, streak milestones (5/10/20/30), boss, level up, new best, big streak lost
- Fix My Mistakes: weak facts are saved and come back until you answer them right 3 times in a row
- Daily Challenge: same seeded questions for everyone each day, 50 coins on the first run, day streak
- Zen mode (no penalties), rank titles, 4 new achievements
