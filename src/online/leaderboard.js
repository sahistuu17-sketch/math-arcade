// Optional online leaderboard on Supabase (free plan is enough).
// It stays OFF until you create a .env file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (see README).
// Without those keys the game works exactly the same, only the "online" part is hidden.
const URL = import.meta.env.VITE_SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

export const onlineEnabled = Boolean(URL && KEY)

const headers = () => ({ apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' })

export async function submitScore({ name, mode, score, day }) {
  if (!onlineEnabled) return false
  const clean = String(name).trim().slice(0, 20)
  if (!clean) return false
  const res = await fetch(`${URL}/rest/v1/scores`, {
    method: 'POST',
    headers: { ...headers(), Prefer: 'return=minimal' },
    body: JSON.stringify({ name: clean, mode, score, day }),
  })
  return res.ok
}

// scope: 'today' (only today's scores of that mode) or 'all'
export async function topScores(mode, scope = 'all', day = null) {
  if (!onlineEnabled) return []
  const filter = scope === 'today' && day ? `&day=eq.${day}` : ''
  const res = await fetch(`${URL}/rest/v1/scores?mode=eq.${encodeURIComponent(mode)}${filter}&select=name,score,day&order=score.desc&limit=10`, { headers: headers() })
  if (!res.ok) throw new Error('leaderboard unavailable')
  return res.json()
}
