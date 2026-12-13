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

## Version 4 additions
- PWA: installable (Chrome/Edge/Android "Install app"), works offline after the first visit. `public/sw.js`: change VERSION when you publish a new build.
- Language switch RO/EN (menu, game, tutorial, modes). The Coach texts and the Learn lessons are still English only. Translations live in `src/i18n.js` (the English text is the key).
- First-run tutorial (`src/ui/Tutorial.jsx`), reopen with "How to play".
- School pack modes: Fractions & Percents, Equations, Geometry (figures drawn in `src/ui/ShapeSvg.jsx`).
- Rival Duel: race a simulated rival (`src/game/useRival.js`), coins for winning.
- Badges drawn in SVG (`src/ui/Badge.jsx`), 3 new themes (Ocean, Retro, Mono).
- Leaderboard screen: your best runs (local) + optional online board.

## Online leaderboard (Supabase, optional)
1. Create a free project at supabase.com, open the SQL editor and run:

```sql
create table scores (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 20),
  mode text not null,
  score int not null check (score between 0 and 5000),
  day date not null default current_date,
  created_at timestamptz not null default now()
);
alter table scores enable row level security;
create policy "anyone can read" on scores for select using (true);
create policy "anyone can add" on scores for insert with check (true);
```

2. Project Settings > API: copy the Project URL and the `anon public` key into a `.env` file (see `.env.example`), then restart `npm run dev`.
3. Note: scores are sent by the browser, so a determined cheater could send fake ones. For a CV project this is fine; a real product would validate scores on a server.
4. On GitHub Pages / Vercel / Netlify add the same two variables in the build settings.
