import { useEffect, useState } from 'react'
import { THEMES } from './data/themes.js'
import GameScreen from './game/GameScreen.jsx'
import Leaderboard from './screens/Leaderboard.jsx'
import Learn from './screens/Learn.jsx'
import Daily from './screens/Daily.jsx'
import Menu from './screens/Menu.jsx'
import Shop from './screens/Shop.jsx'
import Stats from './screens/Stats.jsx'
import Tutorial from './ui/Tutorial.jsx'
import { setSetting, useProfile } from './state/profile.js'
import { configureAudio, preloadAudio } from './utils/audio.js'

export default function App() {
  const profile = useProfile()
  const [screen, setScreen] = useState({ name: 'menu' })
  const [help, setHelp] = useState(false)
  const showTutorial = help || !profile.settings.seenTutorial
  const closeTutorial = () => {
    setHelp(false)
    setSetting('seenTutorial', true)
  }
  const theme = THEMES[profile.equipped.theme] ?? THEMES.sunrise

  useEffect(() => {
    configureAudio(profile.settings)
  }, [profile.settings])

  useEffect(() => {
    preloadAudio(profile.equipped.sound)
  }, [profile.equipped.sound])

  useEffect(() => {
    document.body.style.background = theme.bgs[0]
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.bgs[0])
  }, [theme])

  const toMenu = () => setScreen({ name: 'menu' })
  const vars = {
    '--ink': theme.ink,
    '--paper': theme.paper,
    '--danger': theme.danger,
    '--tier': theme.bgs[0],
  }

  let view
  switch (screen.name) {
    case 'game':
      view = <GameScreen key={screen.modeId} modeId={screen.modeId} theme={theme} onExit={toMenu} />
      break
    case 'shop':
      view = <Shop onBack={toMenu} />
      break
    case 'daily':
      view = <Daily onBack={toMenu} />
      break
    case 'learn':
      view = <Learn onBack={toMenu} />
      break
    case 'board':
      view = <Leaderboard onBack={toMenu} />
      break
    case 'stats':
      view = <Stats onBack={toMenu} />
      break
    default:
      view = (
        <Menu
          profile={profile}
          theme={theme}
          onPlay={(modeId) => setScreen({ name: 'game', modeId })}
          onNav={(name) => setScreen({ name })}
          onHelp={() => setHelp(true)}
        />
      )
  }

  return (
    <div style={vars} className="min-h-screen bg-tier">
      {view}
      {screen.name !== 'game' && (
        <a
          href="https://sahistuu17-sketch.github.io/arcade-portal/"
          className="fixed bottom-3 left-3 z-30 rounded-lg border-4 px-3 py-1.5 text-sm font-extrabold"
          style={{ background: 'var(--paper)', color: 'var(--ink)', borderColor: 'var(--ink)', boxShadow: '4px 4px 0 0 var(--ink)' }}
        >
          ← Arcade
        </a>
      )}
      {showTutorial && <Tutorial lang={profile.settings.lang} onClose={closeTutorial} />}
    </div>
  )
}
