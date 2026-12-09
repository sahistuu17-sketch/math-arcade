// Shared Tailwind class strings (neo-brutalist kit).
// Colors come from the theme variables set in App.jsx: ink, paper, danger, tier.
export const box = 'border-4 border-ink bg-paper text-ink'
export const slab = 'border-4 border-ink bg-paper text-ink shadow-[10px_10px_0_0_var(--ink)]'
export const tag = 'border-4 border-ink bg-paper text-ink px-3 py-1 shadow-[4px_4px_0_0_var(--ink)]'

export const btn =
  'cursor-pointer border-4 border-ink bg-paper px-5 py-3 text-lg font-extrabold text-ink shadow-[4px_4px_0_0_var(--ink)] transition active:translate-x-[3px] active:translate-y-[3px] active:shadow-[1px_1px_0_0_var(--ink)] disabled:cursor-not-allowed disabled:opacity-40 disabled:active:translate-x-0 disabled:active:translate-y-0 disabled:active:shadow-[4px_4px_0_0_var(--ink)]'

export const btnPrimary =
  'cursor-pointer border-4 border-ink bg-ink px-6 py-4 text-xl font-extrabold text-paper shadow-[6px_6px_0_0_var(--danger)] transition active:translate-x-[3px] active:translate-y-[3px] active:shadow-[3px_3px_0_0_var(--danger)] disabled:cursor-not-allowed disabled:opacity-40'

export const btnSmall =
  'cursor-pointer border-4 border-ink bg-paper px-3 py-1.5 text-base font-extrabold text-ink shadow-[3px_3px_0_0_var(--ink)] transition active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_0_var(--ink)] disabled:cursor-not-allowed disabled:opacity-40'
