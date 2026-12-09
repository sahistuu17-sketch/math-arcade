// Mental-math lessons for the Learn screen.
// Each lesson explains one trick, shows a worked example, then asks 5 generated questions.
// make() returns { text, answer, steps } where steps shows the trick applied to that question.
const ri = (min, max) => min + Math.floor(Math.random() * (max - min + 1))
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

export const LESSONS = [
  {
    id: 'round-up',
    title: 'Round up and fix',
    trick: 'Adding 9, 19 or 29? Add the next round number and take 1 back.',
    explain: [
      'Round numbers are easy to add. 37 + 20 is much easier than 37 + 19.',
      'So add the round number first, then correct the tiny difference. Adding 19 is the same as adding 20 and subtracting 1.',
    ],
    example: { text: '47 + 29', steps: '29 is 30 − 1. So 47 + 30 = 77, then 77 − 1 = 76.', answer: 76 },
    make() {
      const a = ri(21, 78)
      const b = pick([9, 19, 29, 39, 49, 8, 18, 28, 38])
      const up = Math.ceil(b / 10) * 10
      return { text: `${a} + ${b}`, answer: a + b, steps: `${b} is ${up} − ${up - b}. So ${a} + ${up} = ${a + up}, then ${a + up} − ${up - b} = ${a + b}.` }
    },
  },
  {
    id: 'count-up',
    title: 'Subtract by counting up',
    trick: 'To find 100 − 37, count how far it is from 37 up to 100.',
    explain: [
      'Subtraction is the distance between two numbers. You can walk that distance in easy steps: first to the next ten, then to the target.',
      'Add up the steps. That total is the answer, with no borrowing.',
    ],
    example: { text: '100 − 37', steps: '37 → 40 is 3. 40 → 100 is 60. 3 + 60 = 63.', answer: 63 },
    make() {
      const target = pick([100, 100, 200, 300, 500])
      const n = ri(11, 89) + (target > 100 ? pick([0, 100]) : 0)
      const b = Math.min(n, target - 3)
      const toTen = Math.ceil(b / 10) * 10 - b
      const nextTen = b + toTen
      return { text: `${target} − ${b}`, answer: target - b, steps: `${b} → ${nextTen} is ${toTen}. ${nextTen} → ${target} is ${target - nextTen}. ${toTen} + ${target - nextTen} = ${target - b}.` }
    },
  },
  {
    id: 'times-11',
    title: 'Times 11 in a blink',
    trick: 'For a two-digit number times 11: write the digits with their sum in the middle.',
    explain: [
      'Take 34 × 11. Split the digits 3 and 4. Put their sum, 7, between them: 374.',
      'If the sum is 10 or more, carry the 1 to the left digit. For 78 × 11: 7 + 8 = 15, so write 7, then 5, then 8, and add the carry: 858.',
    ],
    example: { text: '78 × 11', steps: '7 and 8, sum 15. Middle digit 5, carry 1 into the 7: 8, 5, 8 → 858.', answer: 858 },
    make() {
      const a = ri(1, 9)
      const b = ri(0, 9)
      const n = a * 10 + b
      const s = a + b
      return {
        text: `${n} × 11`,
        answer: n * 11,
        steps: s < 10 ? `Digits ${a} and ${b}, sum ${s}. Write ${a}, ${s}, ${b} → ${n * 11}.` : `Digits ${a} and ${b}, sum ${s}. Middle digit ${s % 10}, carry 1 into the ${a}: ${a + 1}, ${s % 10}, ${b} → ${n * 11}.`,
      }
    },
  },
  {
    id: 'squares-5',
    title: 'Squaring numbers ending in 5',
    trick: 'Multiply the front digit by the next number up, then write 25 after it.',
    explain: [
      'To square 35: the front digit is 3. Multiply 3 by the next number, 4. That is 12. Then write 25 after it: 1225.',
      'It works for every number ending in 5. For 85: 8 × 9 = 72, so 85² = 7225.',
    ],
    example: { text: '65²', steps: 'Front digit 6, next number 7. 6 × 7 = 42. Write 25 after it: 4225.', answer: 4225 },
    make() {
      const f = ri(1, 9)
      const n = f * 10 + 5
      return { text: `${n}²`, answer: n * n, steps: `Front digit ${f}, next number ${f + 1}. ${f} × ${f + 1} = ${f * (f + 1)}. Write 25 after it: ${n * n}.` }
    },
  },
  {
    id: 'times-9',
    title: 'Times 9 and 99',
    trick: 'Times 9 is times 10 minus the number. Times 99 is times 100 minus the number.',
    explain: [
      'Multiplying by 10 or 100 just adds zeros. Then subtract the number once.',
      '7 × 9 = 70 − 7 = 63. And 46 × 99 = 4600 − 46 = 4554.',
    ],
    example: { text: '46 × 99', steps: '46 × 100 = 4600. Minus 46: 4600 − 46 = 4554.', answer: 4554 },
    make() {
      const big = Math.random() < 0.5
      const n = big ? ri(12, 68) : ri(12, 99)
      const f = big ? 100 : 10
      const m = big ? 99 : 9
      return { text: `${n} × ${m}`, answer: n * m, steps: `${n} × ${f} = ${n * f}. Minus ${n}: ${n * f} − ${n} = ${n * m}.` }
    },
  },
  {
    id: 'halve-double',
    title: 'Halve and double',
    trick: 'Halve one number and double the other. The product does not change.',
    explain: [
      '16 × 35 looks hard. But 16 × 35 is the same as 8 × 70, and that is the same as 4 × 140. Each time you halve one side and double the other.',
      'Keep going until it becomes easy. It works best when one number is even and the other ends in 5.',
    ],
    example: { text: '16 × 35', steps: '16 × 35 = 8 × 70 = 560.', answer: 560 },
    make() {
      const a = pick([12, 14, 16, 18, 22, 24, 26, 28, 32, 36, 44])
      const b = pick([15, 25, 35, 45, 55, 65, 75])
      return { text: `${a} × ${b}`, answer: a * b, steps: `Halve ${a} to ${a / 2} and double ${b} to ${b * 2}: ${a / 2} × ${b * 2} = ${a * b}.` }
    },
  },
  {
    id: 'percent',
    title: 'Percentages from 10%',
    trick: 'Find 10% by moving the decimal point. Build any other percentage from it.',
    explain: [
      '10% of a number is the number divided by 10. 5% is half of that. 20% is double it. 15% is 10% plus 5%.',
      'So 15% of 80: 10% is 8, 5% is 4, and 8 + 4 = 12.',
    ],
    example: { text: '15% of 80', steps: '10% of 80 is 8. 5% is half: 4. 8 + 4 = 12.', answer: 12 },
    make() {
      const n = pick([40, 60, 80, 120, 140, 160, 180, 200, 240, 300])
      const p = pick([5, 15, 20, 25, 30])
      const ten = n / 10
      const how = { 5: `5% is half of 10%: ${ten / 2}.`, 15: `15% = 10% + 5% = ${ten} + ${ten / 2}.`, 20: `20% is double 10%: ${ten} × 2.`, 25: `25% is a quarter: ${n} ÷ 4.`, 30: `30% is three times 10%: ${ten} × 3.` }[p]
      return { text: `${p}% of ${n}`, answer: (n * p) / 100, steps: `10% of ${n} is ${ten}. ${how} Answer ${(n * p) / 100}.` }
    },
  },
  {
    id: 'near-100',
    title: 'Multiplying near 100',
    trick: 'Cross-subtract the gaps from 100, then multiply the gaps.',
    explain: [
      '96 × 97: the gaps from 100 are 4 and 3. Subtract one gap from the other number: 96 − 3 = 93 (or 97 − 4). That is the front of the answer.',
      'Multiply the gaps: 4 × 3 = 12. That is the back. Put them together: 9312.',
    ],
    example: { text: '96 × 97', steps: 'Gaps 4 and 3. Front: 96 − 3 = 93. Back: 4 × 3 = 12. Answer 9312.', answer: 9312 },
    make() {
      const a = ri(90, 99)
      let b = ri(90, 99)
      if (a * b === 0) b = 97
      const ga = 100 - a
      const gb = 100 - b
      return { text: `${a} × ${b}`, answer: a * b, steps: `Gaps ${ga} and ${gb}. Front: ${a} − ${gb} = ${a - gb}. Back: ${ga} × ${gb} = ${ga * gb}. Answer ${a * b}.` }
    },
  },
  {
    id: 'divisible',
    title: 'Is it divisible?',
    trick: 'Add the digits: if the sum divides by 3 (or 9), so does the number.',
    explain: [
      'No division needed. For 3: add the digits and check the sum. 462 → 4 + 6 + 2 = 12, and 12 is in the 3 times table, so 462 divides by 3.',
      'For 9 the digit sum must divide by 9. A number divides by 4 if its last two digits do. By 5 if it ends in 0 or 5.',
    ],
    example: { text: 'Is 462 divisible by 3?', steps: '4 + 6 + 2 = 12. 12 divides by 3, so yes.', answer: 'yes' },
    kind: 'yesno',
    make() {
      const k = pick([3, 3, 9, 4])
      let n = ri(120, 990)
      if (Math.random() < 0.5) n -= n % k
      else if (n % k === 0) n += 1
      const digits = String(n).split('').map(Number)
      const sum = digits.reduce((a, b) => a + b, 0)
      const yes = n % k === 0
      const steps =
        k === 4
          ? `Look at the last two digits: ${String(n).slice(-2)}. ${yes ? `It divides by 4, so yes.` : `It does not divide by 4, so no.`}`
          : `${digits.join(' + ')} = ${sum}. ${yes ? `${sum} divides by ${k}, so yes.` : `${sum} does not divide by ${k}, so no.`}`
      return { text: `Is ${n} divisible by ${k}?`, answer: yes ? 'yes' : 'no', steps }
    },
  },
]

export const LESSON_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.id, l]))
export const QUESTIONS_PER_LESSON = 5
export const PASS_MARK = 4
export const LESSON_REWARD = 25
