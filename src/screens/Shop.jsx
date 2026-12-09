import { useState } from 'react'
import { POWERUP_LIST, SOUND_PACKS } from '../data/catalog.js'
import { THEME_LIST } from '../data/themes.js'
import { AD_LIMIT, buyItem, buyPowerup, claimAdReward, equip, getAdsLeft, useProfile } from '../state/profile.js'
import { play } from '../utils/audio.js'
import { showRewardedAd } from '../utils/ads.js'
import Screen from '../ui/Screen.jsx'
import { box, btn, btnSmall } from '../ui/styles.js'

const TABS = [
  ['sounds', 'Sounds'],
  ['themes', 'Themes'],
  ['powerups', 'Power-ups'],
  ['free', 'Free coins'],
]

export default function Shop({ onBack }) {
  const profile = useProfile()
  const [tab, setTab] = useState('sounds')
  const [message, setMessage] = useState('')
  const [watching, setWatching] = useState(false)

  const notEnough = () => setMessage('Not enough coins yet. Play a round or claim your daily bonus.')

  function buy(kind, item) {
    if (buyItem(kind, item.id, item.price)) {
      play('coin')
      setMessage(`${item.name} unlocked.`)
    } else notEnough()
  }

  function preview(packId) {
    play(`${packId}_correct`)
    setTimeout(() => play(`${packId}_wrong`), 600)
  }

  async function watchAd() {
    setWatching(true)
    const finished = await showRewardedAd()
    setWatching(false)
    if (finished && claimAdReward()) {
      play('coin')
      setMessage('+100 coins')
    }
  }

  const adsLeft = getAdsLeft(profile)

  return (
    <Screen title="Shop" onBack={onBack} coins={profile.coins}>
      <div role="tablist" aria-label="Shop sections" className="flex flex-wrap gap-3">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => {
              setTab(id)
              setMessage('')
            }}
            className={`${btnSmall} ${tab === id ? 'bg-ink! text-paper!' : ''}`}
          >
            {label}
          </button>
        ))}
      </div>

      <p className="min-h-7 text-lg font-extrabold" aria-live="polite">
        {message}
      </p>

      {tab === 'sounds' && (
        <ul className="grid gap-4 sm:grid-cols-2">
          {SOUND_PACKS.map((pack) => {
            const owned = profile.inventory.sounds.includes(pack.id)
            const equipped = profile.equipped.sound === pack.id
            return (
              <li key={pack.id} className={`${box} flex flex-col gap-3 p-4 shadow-[6px_6px_0_0_var(--ink)]`}>
                <h2 className="text-2xl font-extrabold">{pack.name}</h2>
                <p className="text-lg font-medium">{pack.desc}</p>
                <div className="mt-auto flex flex-wrap gap-3">
                  <button type="button" className={btnSmall} onClick={() => preview(pack.id)}>
                    Preview
                  </button>
                  {owned ? (
                    <button
                      type="button"
                      className={btnSmall}
                      disabled={equipped}
                      onClick={() => {
                        equip('sound', pack.id)
                        setMessage(`${pack.name} equipped.`)
                      }}
                    >
                      {equipped ? 'Equipped' : 'Equip'}
                    </button>
                  ) : (
                    <button type="button" className={btnSmall} onClick={() => buy('sounds', pack)}>
                      Buy for {pack.price}
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {tab === 'themes' && (
        <ul className="grid gap-4 sm:grid-cols-2">
          {THEME_LIST.map((theme) => {
            const owned = profile.inventory.themes.includes(theme.id)
            const equipped = profile.equipped.theme === theme.id
            return (
              <li key={theme.id} className={`${box} flex flex-col gap-3 p-4 shadow-[6px_6px_0_0_var(--ink)]`}>
                <h2 className="text-2xl font-extrabold">{theme.name}</h2>
                <div className="flex border-4 border-ink" aria-hidden="true">
                  {theme.bgs.map((c) => (
                    <span key={c} className="h-10 flex-1" style={{ background: c }} />
                  ))}
                </div>
                <div className="mt-auto flex flex-wrap gap-3">
                  {owned ? (
                    <button
                      type="button"
                      className={btnSmall}
                      disabled={equipped}
                      onClick={() => {
                        equip('theme', theme.id)
                        setMessage(`${theme.name} equipped.`)
                      }}
                    >
                      {equipped ? 'Equipped' : 'Equip'}
                    </button>
                  ) : (
                    <button type="button" className={btnSmall} onClick={() => buy('themes', theme)}>
                      Buy for {theme.price}
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {tab === 'powerups' && (
        <ul className="grid gap-4 sm:grid-cols-2">
          {POWERUP_LIST.map((p) => (
            <li key={p.id} className={`${box} flex flex-col gap-3 p-4 shadow-[6px_6px_0_0_var(--ink)]`}>
              <h2 className="text-2xl font-extrabold">
                {p.name} <span className="text-lg font-medium">(you have {profile.powerups[p.id] || 0})</span>
              </h2>
              <p className="text-lg font-medium">{p.desc}</p>
              <div className="mt-auto">
                <button
                  type="button"
                  className={btnSmall}
                  onClick={() => {
                    if (buyPowerup(p.id, p.price)) {
                      play('coin')
                      setMessage(`${p.name} added.`)
                    } else notEnough()
                  }}
                >
                  Buy for {p.price}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {tab === 'free' && (
        <div className={`${box} flex flex-col gap-4 p-5 shadow-[6px_6px_0_0_var(--ink)]`}>
          <h2 className="text-2xl font-extrabold">Watch a short ad, get 100 coins</h2>
          <p className="text-lg font-medium">
            Demo: the ad is simulated for now (3 seconds). Real rewarded ads plug in later through one function.
            You can claim {AD_LIMIT} per day. Left today: {adsLeft}.
          </p>
          <div>
            <button type="button" className={btn} disabled={watching || adsLeft <= 0} onClick={watchAd}>
              {watching ? 'Watching...' : adsLeft > 0 ? 'Watch ad' : 'Come back tomorrow'}
            </button>
          </div>
        </div>
      )}
    </Screen>
  )
}
