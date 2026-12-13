// A simulated opponent for Rival Duel: answers at a steady pace with a little randomness.
import { useEffect, useRef, useState } from 'react'

export const RIVALS = [
  { name: 'Nina', rate: 0.35, reward: 30 },
  { name: 'Bogdan', rate: 0.55, reward: 50 },
  { name: 'Ada', rate: 0.8, reward: 80 },
  { name: 'Max', rate: 1.1, reward: 130 },
]

export function useRival(active, rival) {
  const [score, setScore] = useState(0)
  const scoreRef = useRef(0)
  useEffect(() => {
    if (!active || !rival) return undefined
    const id = setInterval(() => {
      if (Math.random() < rival.rate * 0.1 * (0.7 + Math.random() * 0.6)) {
        scoreRef.current += 12
        setScore(scoreRef.current)
      }
    }, 100)
    return () => clearInterval(id)
  }, [active, rival])
  return score
}
