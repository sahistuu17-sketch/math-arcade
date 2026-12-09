const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

// Generează un exercițiu. Rezultatul anterior devine primul număr (lanț).
export function generateQuestion(previous = null) {
  const num1 = previous ?? rand(1, 9)
  let operator = Math.random() < 0.5 ? '+' : '-'
  if (num1 > 15) operator = '-'   // nu lăsăm numerele să crească prea mult
  if (num1 === 0) operator = '+'  // evităm rezultate negative
  const num2 = operator === '-' ? rand(1, Math.min(num1, 9)) : rand(1, 9)
  const answer = operator === '+' ? num1 + num2 : num1 - num2
  return { text: `${num1} ${operator} ${num2}`, answer }
}