// First-run tutorial (also opened from the menu: "How to play").
import { useEffect, useState } from 'react'
import { btn, btnPrimary, slab } from './styles.js'

const STEPS = [
  {
    title: { en: 'Welcome to Math Arcade', ro: 'Bun venit în Math Arcade' },
    text: {
      en: 'Solve as many questions as you can before the time runs out. Just type the answer: no Enter needed. Every correct answer is instantly followed by the next question.',
      ro: 'Rezolvă cât mai multe întrebări până expiră timpul. Scrii doar răspunsul, fără Enter. După fiecare răspuns corect vine imediat următoarea întrebare.',
    },
    demo: () => (
      <div className="border-4 border-ink bg-paper px-6 py-4 text-5xl font-extrabold shadow-[6px_6px_0_0_var(--ink)]">7 × 8 = <span className="opacity-40">?</span></div>
    ),
  },
  {
    title: { en: 'Time is life', ro: 'Timpul e viața ta' },
    text: {
      en: 'The bar on top is your time. A correct answer can add time, a mistake costs time. When it reaches zero, the round is over.',
      ro: 'Bara de sus e timpul tău. Un răspuns corect poate adăuga timp, o greșeală costă timp. Când ajunge la zero, runda se termină.',
    },
    demo: () => (
      <div className="w-full max-w-sm">
        <div className="h-8 border-4 border-ink bg-paper"><div className="h-full w-2/3 bg-ink" /></div>
        <p className="mt-2 flex justify-between text-xl font-extrabold"><span>+1s ✓</span><span className="text-danger">−3s ✗</span></p>
      </div>
    ),
  },
  {
    title: { en: 'Build a streak', ro: 'Construiește un streak' },
    text: {
      en: 'Answers in a row raise your multiplier: every 5 in a row gives ×2, ×3, ×4, ×5. At 10 you enter FEVER mode. One mistake resets it, so stay calm.',
      ro: 'Răspunsurile la rând îți cresc multiplicatorul: la fiecare 5 primești ×2, ×3, ×4, ×5. La 10 intri în modul FEVER. O singură greșeală îl resetează, deci păstrează-ți calmul.',
    },
    demo: () => (
      <div className="flex items-center gap-3">
        {['×1', '×2', '×3', '×4', '×5'].map((x, i) => (
          <span key={x} className="border-4 border-ink bg-paper px-2 py-1 text-2xl font-extrabold shadow-[3px_3px_0_0_var(--ink)]" style={{ transform: `scale(${1 + i * 0.12})` }}>{x}</span>
        ))}
      </div>
    ),
  },
  {
    title: { en: 'Beat the boss', ro: 'Învinge bossul' },
    text: {
      en: 'Every 10th question is a golden BOSS: harder, but worth triple points and +3 seconds. Rounds also give XP, so you level up and earn coins.',
      ro: 'Fiecare a 10-a întrebare e un BOSS auriu: mai grea, dar valorează triplu și dă +3 secunde. Rundele dau și XP, așa că urci de nivel și câștigi monede.',
    },
    demo: () => (
      <div className="boss-card border-4 border-ink px-6 py-4 text-5xl font-extrabold shadow-[6px_6px_0_0_var(--ink)]">17 × 6</div>
    ),
  },
  {
    title: { en: 'Tools and modes', ro: 'Unelte și moduri' },
    text: {
      en: 'Keys during a round: F freezes time, S skips a question, H gives a hint. Try Quiz Mix (4 choices), Daily Challenge (same questions for everyone), and Fix My Mistakes, which trains exactly what you got wrong.',
      ro: 'Taste în timpul rundei: F oprește timpul, S sare peste o întrebare, H dă un indiciu. Încearcă Quiz Mix (4 variante), Provocarea zilei (aceleași întrebări pentru toți) și Repară-mi greșelile, care exersează exact ce ai greșit.',
    },
    demo: () => (
      <div className="flex gap-3">
        {['F', 'S', 'H'].map((k) => (
          <span key={k} className="border-4 border-ink bg-paper px-4 py-2 text-3xl font-extrabold shadow-[4px_4px_0_0_var(--ink)]">{k}</span>
        ))}
      </div>
    ),
  },
]

export default function Tutorial({ lang, onClose }) {
  const [i, setI] = useState(0)
  const step = STEPS[i]
  const last = i === STEPS.length - 1
  const L = (o) => o[lang === 'ro' ? 'ro' : 'en']

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Enter' || e.key === 'ArrowRight') last ? onClose() : setI((n) => n + 1)
      if (e.key === 'ArrowLeft') setI((n) => Math.max(0, n - 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [last, onClose])

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/60 p-4" role="dialog" aria-modal="true" aria-label={L(step.title)}>
      <div className={`${slab} pop w-full max-w-xl p-6 text-ink sm:p-8`}>
        <p className="text-sm font-extrabold">{i + 1} / {STEPS.length}</p>
        <h2 className="mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl">{L(step.title)}</h2>
        <div key={i} className="stamp my-6 flex min-h-24 items-center justify-center">{step.demo()}</div>
        <p className="text-xl font-medium leading-snug">{L(step.text)}</p>
        <div className="mt-6 flex items-center gap-2" aria-hidden="true">
          {STEPS.map((_, k) => (
            <span key={k} className={`h-3 flex-1 border-2 border-ink ${k <= i ? 'bg-ink' : 'bg-paper'}`} />
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" autoFocus onClick={() => (last ? onClose() : setI(i + 1))} className={`${btnPrimary} flex-1`}>
            {last ? (lang === 'ro' ? 'Să jucăm' : 'Let me play') : lang === 'ro' ? 'Înainte' : 'Next'}
          </button>
          {!last && (
            <button type="button" onClick={onClose} className={btn}>
              {lang === 'ro' ? 'Sari peste' : 'Skip'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
