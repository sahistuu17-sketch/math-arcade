import { ACHIEVEMENTS } from '../data/catalog.js'
import { MODE_LIST } from '../data/modes.js'
import { resetProgress, useProfile, weakList } from '../state/profile.js'
import Badge from '../ui/Badge.jsx'
import Screen from '../ui/Screen.jsx'
import { box, btnSmall } from '../ui/styles.js'

export default function Stats({ onBack }) {
  const profile = useProfile()
  const { stats } = profile
  const total = stats.correct + stats.wrong
  const accuracy = total ? Math.round((stats.correct / total) * 100) : null

  const numbers = [
    ['Rounds played', stats.rounds],
    ['Correct answers', stats.correct],
    ['Mistakes', stats.wrong],
    ['Accuracy', accuracy === null ? '-' : `${accuracy}%`],
    ['Best streak', stats.bestStreak],
    ['Coins earned', stats.coinsEarned],
  ]

  return (
    <Screen title="Stats" onBack={onBack} coins={profile.coins}>
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {numbers.map(([label, value]) => (
          <div key={label} className={`${box} p-4 shadow-[5px_5px_0_0_var(--ink)]`}>
            <dt className="text-base font-medium">{label}</dt>
            <dd className="text-4xl font-extrabold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="best-heading" className="flex flex-col gap-3">
        <h2 id="best-heading" className="text-2xl font-extrabold">
          Best scores
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {MODE_LIST.map((m) => (
            <li key={m.id} className={`${box} flex items-baseline justify-between p-3`}>
              <span className="text-lg font-extrabold">{m.name}</span>
              <span className="text-2xl font-extrabold tabular-nums">{stats.best[m.id] || 0}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="weak-heading" className="flex flex-col gap-3">
        <h2 id="weak-heading" className="text-2xl font-extrabold">
          Your weak spots
        </h2>
        {weakList(profile).length === 0 ? (
          <p className="text-lg font-medium">Nothing here yet. Mistakes you make in Arcade or Time Attack are saved so you can fix them in "Fix My Mistakes".</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-3">
            {weakList(profile).slice(0, 9).map((f) => {
              const [a, op, b] = f.key.split('|')
              return (
                <li key={f.key} className={`${box} flex items-baseline justify-between p-3`}>
                  <span className="text-xl font-extrabold">{a} {op} {b}</span>
                  <span className="text-base font-medium">missed ×{f.m}</span>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="ach-heading" className="flex flex-col gap-3">
        <h2 id="ach-heading" className="text-2xl font-extrabold">
          Achievements ({Object.keys(profile.achievements).length}/{ACHIEVEMENTS.length})
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {ACHIEVEMENTS.map((a) => {
            const unlocked = Boolean(profile.achievements[a.id])
            return (
              <li
                key={a.id}
                className={`border-4 border-ink p-3 ${unlocked ? 'bg-paper text-ink shadow-[4px_4px_0_0_var(--ink)]' : 'border-dashed opacity-60'}`}
              >
                <div className="flex items-center gap-3">
                  <Badge id={a.id} reward={a.reward} unlocked={unlocked} size={56} />
                  <div>
                    <p className="text-lg font-extrabold">
                      {a.name} <span className="text-base font-medium">{unlocked ? '(unlocked)' : `(+${a.reward} coins)`}</span>
                    </p>
                    <p className="text-base font-medium">{a.desc}</p>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <div>
        <button
          type="button"
          className={btnSmall}
          onClick={() => {
            if (window.confirm('Reset all progress, coins and purchases on this device? This cannot be undone.')) {
              resetProgress()
            }
          }}
        >
          Reset progress
        </button>
      </div>
    </Screen>
  )
}
