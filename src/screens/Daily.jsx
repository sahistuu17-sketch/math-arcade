import { useState } from 'react'
import confetti from 'canvas-confetti'
import { DAILY_REWARDS } from '../data/catalog.js'
import { claimDaily, getDailyStatus, useProfile } from '../state/profile.js'
import { play } from '../utils/audio.js'
import Screen from '../ui/Screen.jsx'
import { btnPrimary } from '../ui/styles.js'

export default function Daily({ onBack }) {
  const profile = useProfile()
  const [claimed, setClaimed] = useState(null)
  const status = getDailyStatus(profile)

  const doneUpTo = status.canClaim ? status.nextDay - 1 : profile.daily.day
  const highlight = status.canClaim ? status.nextDay : null

  function claim() {
    const res = claimDaily()
    if (!res) return
    play('coin')
    confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 }, disableForReducedMotion: true })
    setClaimed(res)
  }

  return (
    <Screen title="Daily bonus" onBack={onBack} coins={profile.coins}>
      <p className="text-xl font-medium">
        Come back every day. Seven days in a row finishes the cycle with the big prize. Miss a day and it starts over.
      </p>

      <ol className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {DAILY_REWARDS.map((reward, i) => {
          const day = i + 1
          const done = day <= doneUpTo
          const isNext = day === highlight
          return (
            <li
              key={day}
              className={`flex min-h-32 flex-col justify-between border-4 border-ink p-3 shadow-[5px_5px_0_0_var(--ink)] ${
                isNext ? 'bg-ink text-paper' : 'bg-paper text-ink'
              } ${day === 7 ? 'col-span-2 sm:col-span-1' : ''}`}
              aria-current={isNext ? 'step' : undefined}
            >
              <p className="text-xl font-extrabold">Day {day}</p>
              <p className="text-base font-medium leading-snug">{reward.label}</p>
              <p className="text-sm font-extrabold">{done ? 'Claimed' : isNext ? 'Today' : ''}</p>
            </li>
          )
        })}
      </ol>

      {status.canClaim ? (
        <div>
          <button type="button" className={btnPrimary} onClick={claim}>
            Claim day {status.nextDay}
          </button>
        </div>
      ) : (
        <p className="text-xl font-extrabold" aria-live="polite">
          {claimed
            ? `Day ${claimed.day} claimed: ${claimed.reward.label}.`
            : 'Already claimed today. See you tomorrow.'}
        </p>
      )}

      {claimed?.unlocked?.length > 0 && (
        <p className="text-lg font-extrabold">
          Achievement unlocked: {claimed.unlocked.map((a) => `${a.name} (+${a.reward} coins)`).join(', ')}
        </p>
      )}
    </Screen>
  )
}
