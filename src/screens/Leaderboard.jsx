import { useEffect, useState } from 'react'
import { MODES } from '../data/modes.js'
import { onlineEnabled, topScores } from '../online/leaderboard.js'
import { localDate, setSetting, useProfile } from '../state/profile.js'
import { useT } from '../i18n.js'
import Screen from '../ui/Screen.jsx'
import { box, btnSmall } from '../ui/styles.js'

const BOARD_MODES = ['daily', 'arcade', 'timeattack', 'quiz']

export default function Leaderboard({ onBack }) {
  const t = useT()
  const profile = useProfile()
  const [mode, setMode] = useState('daily')
  const [rows, setRows] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!onlineEnabled) return undefined
    let alive = true
    setRows(null)
    setError(false)
    topScores(mode, mode === 'daily' ? 'today' : 'all', localDate())
      .then((r) => alive && setRows(r))
      .catch(() => alive && setError(true))
    return () => {
      alive = false
    }
  }, [mode])

  const mine = (profile.runs || []).filter((r) => r.mode === mode).sort((a, b) => b.score - a.score).slice(0, 10)

  return (
    <Screen title={t('Leaderboard')} onBack={onBack} coins={profile.coins}>
      <div className="flex flex-wrap gap-3" role="tablist">
        {BOARD_MODES.map((m) => (
          <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`${btnSmall} ${mode === m ? 'bg-ink! text-paper!' : ''}`}>
            {t(MODES[m].name)}
          </button>
        ))}
      </div>

      <label className="flex flex-wrap items-center gap-3 text-lg font-extrabold">
        {t('Your name')}
        <input
          value={profile.settings.name || ''}
          maxLength={20}
          onChange={(e) => setSetting('name', e.target.value)}
          placeholder="Vlad"
          className="border-4 border-ink bg-paper px-3 py-2 text-xl font-extrabold text-ink outline-none"
        />
      </label>

      <section aria-label={t('My best runs')}>
        <h2 className="text-2xl font-extrabold">{t('My best runs')}</h2>
        <ol className="mt-3 flex flex-col gap-2">
          {mine.length === 0 && <li className="text-lg font-medium">{t('No runs yet.')}</li>}
          {mine.map((r, i) => (
            <li key={i} className={`${box} flex items-baseline justify-between p-3`}>
              <span className="text-lg font-extrabold">#{i + 1} · {r.date}</span>
              <span className="text-2xl font-extrabold tabular-nums">{r.score}</span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-label={t('Online')}>
        <h2 className="text-2xl font-extrabold">{t('Online')}</h2>
        {!onlineEnabled ? (
          <p className="mt-3 text-lg font-medium">{t('The online leaderboard is not switched on in this build. See README (Supabase) to enable it.')}</p>
        ) : error ? (
          <p className="mt-3 text-lg font-medium">{t('Could not load the leaderboard. Check your connection.')}</p>
        ) : rows === null ? (
          <p className="mt-3 text-lg font-medium">…</p>
        ) : rows.length === 0 ? (
          <p className="mt-3 text-lg font-medium">{t('Nobody here yet. Be the first!')}</p>
        ) : (
          <ol className="mt-3 flex flex-col gap-2">
            {rows.map((r, i) => (
              <li key={i} className={`${box} flex items-baseline justify-between p-3`}>
                <span className="text-lg font-extrabold">#{i + 1} · {r.name}</span>
                <span className="text-2xl font-extrabold tabular-nums">{r.score}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </Screen>
  )
}
