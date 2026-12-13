import { useEffect, useState } from 'react'
import { MODE_LIST } from '../data/modes.js'
import { MUSIC_CREDIT, MUSIC_TRACKS } from '../data/music.js'
import { setSetting, rankFor, weakList, claimMission, equip, getDailyStatus, levelInfo, toggleSetting, todaysMissions } from '../state/profile.js'
import { localDate as localDateKey } from '../state/profile.js'
import { play, previewMusic, stopMusic } from '../utils/audio.js'
import { useT } from '../i18n.js'
import Hypno from '../ui/Hypno.jsx'
import { CoinPill } from '../ui/Screen.jsx'
import { btn, btnSmall } from '../ui/styles.js'

const CHAIN = '2 + 3 = 5  →  5 × 4 = 20  →  20 − 7 = 13  →  13 + 6 = 19  →  19 − 4 = 15  →  15 ÷ 3 = 5  →  '

function MusicPicker({ selected }) {
  const t = useT()
  const [previewing, setPreviewing] = useState(null)

  // Stop any preview when leaving the menu
  useEffect(() => () => stopMusic(), [])

  useEffect(() => {
    if (!previewing) return undefined
    const t = setTimeout(() => setPreviewing(null), 9200)
    return () => clearTimeout(t)
  }, [previewing])

  function listen(id) {
    if (previewing === id) {
      stopMusic()
      setPreviewing(null)
    } else {
      previewMusic(id)
      setPreviewing(id)
    }
  }

  return (
    <details className="border-4 border-ink bg-paper text-ink shadow-[5px_5px_0_0_var(--ink)]">
      <summary className="cursor-pointer px-4 py-3 text-xl font-extrabold">{t('Music for your rounds')}</summary>
      <div className="border-t-4 border-ink p-4">
        <ul role="radiogroup" aria-label="Music track" className="flex flex-col gap-3">
          {MUSIC_TRACKS.map((trk) => {
            const isSelected = selected === trk.id
            return (
              <li key={trk.id} className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => equip('music', trk.id)}
                  className={`min-w-0 flex-1 cursor-pointer border-4 border-ink px-3 py-2 text-left ${
                    isSelected ? 'bg-ink text-paper' : 'bg-paper text-ink'
                  }`}
                >
                  <span className="block text-lg font-extrabold">
                    {trk.name} {isSelected && <span className="font-medium">{t('(selected)')}</span>}
                  </span>
                  <span className="block text-base font-medium">{trk.desc}</span>
                </button>
                <button type="button" className={btnSmall} onClick={() => listen(trk.id)}>
                  {previewing === trk.id ? t('Stop') : t('Listen')}
                </button>
              </li>
            )
          })}
        </ul>
        <p className="mt-4 text-base font-medium">
          Tracks except Neon loop: music by {MUSIC_CREDIT.artist}, licensed{' '}
          <a className="font-extrabold underline" href={MUSIC_CREDIT.licenseUrl} target="_blank" rel="noreferrer">
            {MUSIC_CREDIT.license}
          </a>
          , from{' '}
          <a className="font-extrabold underline" href={MUSIC_CREDIT.sourceUrl} target="_blank" rel="noreferrer">
            github.com/tannerhelland/free-music
          </a>
          . Re-encoded and volume-normalized. Music plays only if Music is on above.
        </p>
      </div>
    </details>
  )
}

function LevelBar({ xp }) {
  const t = useT()
  const lv = levelInfo(xp)
  return (
    <div className="border-4 border-ink bg-paper p-3 text-ink shadow-[5px_5px_0_0_var(--ink)]">
      <p className="flex items-baseline justify-between text-xl font-extrabold">
        <span>
          {t('Level {n}', { n: lv.level })} · {rankFor(lv.level)}
        </span>
        <span className="text-base font-medium tabular-nums">
          {lv.into}/{lv.need} XP
        </span>
      </p>
      <div className="mt-2 h-5 border-4 border-ink bg-paper">
        <div className="xpfill h-full bg-ink" style={{ width: `${(lv.into / lv.need) * 100}%` }} />
      </div>
      <p className="mt-1 text-sm font-medium">{t('Every level up pays coins. XP comes from correct answers, streaks and bosses.')}</p>
    </div>
  )
}

function Missions({ profile }) {
  const t = useT()
  const list = todaysMissions()
  const cur = profile.missions.date === localDateKey() ? profile.missions : { progress: {}, claimed: {} }
  return (
    <section aria-label="Daily missions" className="border-4 border-ink bg-paper p-3 text-ink shadow-[5px_5px_0_0_var(--ink)]">
      <h2 className="text-xl font-extrabold">{t("Today's missions")}</h2>
      <ul className="mt-2 flex flex-col gap-3">
        {list.map((m) => {
          const prog = Math.min(cur.progress[m.id] || 0, m.target)
          const done = prog >= m.target
          const claimed = cur.claimed[m.id]
          return (
            <li key={m.id} className="border-2 border-ink p-2">
              <p className="text-base font-extrabold leading-tight">{t(m.text, { n: m.target })}</p>
              <div className="mt-1 flex items-center gap-2">
                <div className="h-3 flex-1 border-2 border-ink bg-paper">
                  <div className="h-full bg-ink" style={{ width: `${(prog / m.target) * 100}%` }} />
                </div>
                <span className="text-sm font-extrabold tabular-nums">
                  {prog}/{m.target}
                </span>
              </div>
              {claimed ? (
                <p className="mt-1 text-sm font-extrabold">{t('Claimed')}</p>
              ) : done ? (
                <button type="button" className={`${btnSmall} mt-2 bg-danger! text-paper!`} onClick={() => { play('fever'); claimMission(m.id) }}>
                  {t('Claim +{n} coins', { n: m.reward })}
                </button>
              ) : (
                <p className="mt-1 text-sm font-medium">{t('Reward: {n} coins', { n: m.reward })}</p>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default function Menu({ profile, theme, onPlay, onNav, onHelp }) {
  const t = useT()
  const daily = getDailyStatus(profile)
  const press = (fn) => () => {
    play('click')
    fn()
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-tier font-sans text-ink">
      <Hypno tier={4} />
      <div className="relative z-10 mx-auto flex max-w-6xl flex-col gap-7 px-5 py-6 lg:px-10">
        <header className="flex items-start justify-between gap-4">
          <h1 className="font-extrabold leading-[0.9] tracking-tight">
            <span className="block text-6xl sm:text-8xl">Math</span>
            <span className="-mt-1 inline-block -rotate-2 border-4 border-ink bg-ink px-3 pb-1 text-6xl text-paper shadow-[6px_6px_0_0_var(--danger)] sm:text-8xl">
              Arcade
            </span>
          </h1>
          <CoinPill coins={profile.coins} />
        </header>

        {/* The core idea of the game: every answer starts the next question */}
        <div className="overflow-hidden border-y-4 border-ink bg-paper py-2" aria-hidden="true">
          <div className="marquee-track text-2xl font-extrabold">
            <span className="whitespace-pre pr-6">{CHAIN}</span>
            <span className="whitespace-pre pr-6">{CHAIN}</span>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
        <div className="flex flex-col gap-7">
        <section aria-label="Game modes" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {MODE_LIST.map((mode, i) => (
            <button
              key={mode.id}
              type="button"
              onClick={press(() => onPlay(mode.id))}
              className="flex cursor-pointer flex-col items-stretch justify-start border-4 border-ink bg-paper text-left text-ink shadow-[6px_6px_0_0_var(--ink)] transition active:translate-x-[3px] active:translate-y-[3px] active:shadow-[2px_2px_0_0_var(--ink)]"
            >
              <span
                className="block border-b-4 border-ink px-4 py-3 text-3xl font-extrabold tracking-tight"
                style={{ background: theme.bgs[(i + 1) % theme.bgs.length], color: theme.id === 'midnight' || theme.id === 'terminal' ? 'var(--ink)' : '#000' }}
              >
                {t(mode.name)}
              </span>
              <span className="block px-4 pb-1 pt-3 text-lg font-medium leading-snug">{t(mode.tagline)}</span>
              <span className="block px-4 pb-4 pt-1 text-base font-extrabold">
                {mode.id === 'review'
                  ? t('Weak spots: {n}', { n: weakList(profile).length })
                  : mode.id === 'daily'
                    ? profile.challenge.date === localDateKey()
                      ? t('Today: {a} · Day streak {b}', { a: profile.challenge.best, b: profile.challenge.streak })
                      : t('Not played today · Day streak {n}', { n: profile.challenge.last ? profile.challenge.streak : 0 })
                    : t('Best: {n}', { n: profile.stats.best[mode.id] || 0 })}
              </span>
            </button>
          ))}
        </section>
        </div>
        <div className="flex flex-col gap-5">
          <LevelBar xp={profile.xp} />
          <Missions profile={profile} />
        </div>
        </div>

        <nav aria-label="More" className="flex flex-wrap gap-3">
          <button type="button" className={btn} onClick={press(() => onNav('shop'))}>
            {t('Shop')}
          </button>
          <button type="button" className={`${btn} relative`} onClick={press(() => onNav('daily'))}>
            {t('Daily bonus')}
            {daily.canClaim && (
              <span className="absolute -right-3 -top-3 rotate-6 border-4 border-ink bg-danger px-2 text-sm font-extrabold text-paper">
                {t('Ready')}
              </span>
            )}
          </button>
          <button type="button" className={btn} onClick={press(() => onNav('learn'))}>
            {t('Learn')}
          </button>
          <button type="button" className={btn} onClick={press(() => onNav('stats'))}>
            {t('Stats')}
          </button>
          <button type="button" className={btn} onClick={press(() => onNav('board'))}>
            {t('Leaderboard')}
          </button>
        </nav>

        <section aria-label="Settings" className="flex flex-wrap items-center gap-3">
          <span className="text-lg font-extrabold">{t('Settings')}</span>
          {[
            ['sfx', t('Sound effects')],
            ['music', t('Music')],
            ['haptics', t('Vibration')],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={profile.settings[key]}
              onClick={() => toggleSetting(key)}
              className={`${btnSmall} ${profile.settings[key] ? 'bg-ink! text-paper!' : ''}`}
            >
              {label}: {profile.settings[key] ? t('on') : t('off')}
            </button>
          ))}
          <button type="button" className={btnSmall} onClick={() => setSetting('lang', profile.settings.lang === 'ro' ? 'en' : 'ro')}>
            {t('Language')}: {profile.settings.lang === 'ro' ? 'Română' : 'English'}
          </button>
          <button type="button" className={btnSmall} onClick={onHelp}>
            {t('How to play')}
          </button>
        </section>

        <MusicPicker selected={profile.equipped.music} />
      </div>
    </div>
  )
}
