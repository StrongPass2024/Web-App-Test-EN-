import { lessons } from './lessons.js'
import { grammar } from './grammar.js'
import { transferItems } from './transferItems.js'
import { readings } from './reading.js'
import { lessonThai } from '../i18n/lessonThai.js'
import { thai } from '../i18n/thai.js'

// Use the same localized text for lesson search, study, speaking and cards.
const units = [...grammar, ...lessons].map(l => ({
  ...l,
  title: [l.title[0], l.title[1], l.title[2] ?? thai[l.title[1]]],
  intro: [l.intro[0], l.intro[1], l.intro[2] ?? l.th ?? lessonThai[l.id]],
  examples: l.examples.map((ex, i) => ({
    ...ex,
    note: [ex.note[0], ex.note[1], ex.note[2] ?? l.checks[i]?.th ?? lessonThai[l.id]],
  })),
}))
export const course = [...units, ...readings]

// Fold Latin accents (cafe/café) without stripping Lao or Thai vowel and tone marks.
const searchable = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[’‘]/g, "'").toLowerCase().trim().replace(/\s+/g, ' ')

let lessonIndex
export function searchLessons(query) {
  const phrase = searchable(query)
  if (!phrase) return course
  lessonIndex ??= course.map(lesson => {
    const titles = lesson.title.filter(Boolean).map(searchable)
    const content = searchable([
      lesson.level, lesson.track, ...titles, ...lesson.intro, lesson.form, lesson.write,
      ...lesson.examples.map(example => example.text),
    ].join(' '))
    return { lesson, titles, content }
  })
  const words = phrase.split(' ')
  const matches = []
  for (const { lesson, titles, content } of lessonIndex) {
    if (!words.every(word => content.includes(word))) continue
    const rank = titles.includes(phrase) ? 0
      : titles.some(title => title.includes(phrase)) ? 1
      : content.includes(phrase) ? 2 : 3
    matches.push({ lesson, rank })
  }
  return matches.sort((a, b) => a.rank - b.rank).map(match => match.lesson)
}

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
    th: q.th ?? lessonThai[unit.id],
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
