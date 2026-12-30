import { examLibrary } from '../exams/mockExams.js'
import { levels, skills } from '../../core/standards.js'
import { shuffle } from '../../core/practice.js'
import { placementBank } from './placementBank.js'

export const placementLength = 16
const pool = [...placementBank, ...examLibrary({ sets: [], questions: [] }).bank.filter(q => q.type === 'single')]
export const correct = (a, i) => a.items[i].key[0] === a.answers[i]

// Four short rounds. Change level only after sampling all four objective skills.
export function advance(a = { items: [], answers: [], level: 'B1', choice: null }) {
  const answers = a.choice === null ? a.answers : [...a.answers, a.choice]
  const n = answers.length
  let index = levels.indexOf(a.level)
  if (n && n % 4 === 0) {
    const hits = answers.slice(-4).filter((v,i) => a.items[n - 4 + i].key[0] === v).length
    index += hits >= 3 ? 1 : hits < 2 ? -1 : 0
  }
  const level = levels[Math.max(0, Math.min(5, index))]
  const next = { level, answers, items: a.items, choice: null }
  if (n === placementLength) return next
  const [question] = shuffle(pool.filter(q => q.skill === skills[n % 4] && q.level === level &&
    !a.items.some(old => q.id === old.id)))
  next.items = [...a.items, { ...question, options: shuffle(question.options) }]
  return next
}
