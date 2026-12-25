import { lessons } from './lessons.js'
import { grammar } from './grammar.js'
import { transferItems } from './transferItems.js'
import { readings } from './reading.js'
export const course = [...grammar, ...lessons, ...readings]
export const grammarBank = grammar.flatMap((unit) =>
  (unit.transfer ? [...unit.checks, unit.transfer] : unit.checks).map((q, i) => ({
    id: unit.id + '-' + (q === unit.transfer ? 'exam' : i),
    lessonId: unit.id,
    skill: 'Grammar',
    type: 'single',
    level: unit.level,
    prompt: q.prompt,
    options: q.options,
    key: [q.options[q.answer]],
    explanation: q.why[1],
    explanationLo: q.why[0],
    th: q.th,
  })),
)
for (const [slug, prompt, choices, explanation, th] of transferItems) {
  const lessonId = 'g-' + slug,
    unit = grammar.find((l) => l.id === lessonId)
  const options = choices.split(';')
  grammarBank.push({
    id: lessonId + '-exam',
    lessonId,
    skill: 'Grammar',
    type: 'single',
    level: unit.level,
    prompt,
    options,
    key: [options[0]],
    explanation,
    explanationLo: unit.intro[0],
    th,
  })
}
export const mocks = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((level) => ({
  id: 'mock-' + level,
  title: 'ຝຶກໄວຍາກອນ ' + level,
  en: level + ' Grammar checkpoint',
  skill: 'Grammar',
  level,
  ids: grammarBank.filter((q) => q.level === level && !q.id.endsWith('-0')).map((q) => q.id),
  minutes: 12,
  pass: 70,
  shuffle: true,
  log: false,
  limit: 0,
}))
export function missedQuestions(results,includeUnsure=false) {
  const latest = new Map()
  for (const result of results)
    for (const row of result.rows) if (!latest.has(row.q.id)) latest.set(row.q.id, row)
  return [...latest.values()].filter((row) => row.q.type !== 'writing' && (!row.ok || includeUnsure && row.unsure))
}
