import { useT } from '../i18n.js'
import { btnSmall, tag } from './styles.js'

export function CoinPill({ coins }) {
  return (
    <div className={`${tag} flex items-center gap-2 rotate-2`} aria-label={`${coins} coins`}>
      <span className="inline-block h-5 w-5 rounded-full border-4 border-ink bg-danger" aria-hidden="true" />
      <span className="text-2xl font-extrabold tabular-nums leading-none">{coins}</span>
    </div>
  )
}

// Frame for the secondary screens (shop, daily bonus, stats ...)
export default function Screen({ title, onBack, coins, children }) {
  const t = useT()
  return (
    <div className="min-h-screen bg-tier font-sans text-ink">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-5 py-6">
        <header className="flex items-center justify-between gap-3">
          <button type="button" onClick={onBack} className={btnSmall}>
            {t('Back')}
          </button>
          <h1 className="flex-1 text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
          {coins !== undefined && <CoinPill coins={coins} />}
        </header>
        {children}
      </div>
    </div>
  )
}
