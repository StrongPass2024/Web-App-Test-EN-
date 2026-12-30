import seed from '../../../questions.js'
import { course, grammarBank, mocks } from '../../content/curriculum.js'
import { listeningLessons } from '../../content/listening.js'
import { levels, skills } from '../../core/standards.js'
import { readingBank, readingSets } from '../../content/reading.js'
import { writingBank, writingSets } from '../../content/writing.js'

export const examSkills = [...skills, 'Writing', 'Speaking']

// Keep the exam starters independent of the original question bank.
const listeningBank = levels.flatMap(level => {
  const starter = seed.questions.find(q => q.skill === 'Listening' && q.level === level)
  const lessons = listeningLessons.filter(l => l.level === level).slice(0, 4)
  return [
    { ...starter, id: 'listen-starter-' + level },
    ...lessons.map(l => ({
      id: 'listen-' + l.id, level, skill: 'Listening', type: 'single', lessonId: l.lessonId,
      passage: l.text, prompt: l.question, options: l.options, key: [l.options[l.answer]],
      explanation: l.evidence?.[1] || l.text, explanationLo: l.evidence?.[0] || l.text,
      th: l.evidence?.[2],
    })),
  ]
})

const phrases = [
  ['g-be', 1], ['at-the-cafe', 0], ['g-there-be', 0],
  ['g-past-simple', 0], ['g-countability', 0], ['g-comparatives', 1],
  ['g-perfect', 0], ['g-past-progressive', 1], ['g-first-if', 1],
  ['g-third-if', 1], ['read-design', 1], ['g-past-perfect', 0],
  ['read-survey', 0], ['g-mixed-if', 1], ['read-translation', 0],
  ['read-map', 1], ['read-praise', 1], ['read-museum-label', 1],
]
const speakingBank = phrases.map(([lessonId, index]) => {
  const lesson = course.find(l => l.id === lessonId)
  const { text, note } = lesson.examples[index]
  return {
    id: 'speak-' + lessonId + '-' + index, level: lesson.level, skill: 'Speaking',
    type: 'speaking', lessonId, prompt: text, options: [], key: [text],
    explanation: note[1], explanationLo: note[0], th: note[2],
  }
})

function timedSets(bank, skill, title, en, minutes, pass) {
  return levels.map(level => ({
    id: skill.toLowerCase() + '-' + level, level, skill, title: title + ' ' + level,
    en: level + ' ' + en, ids: bank.filter(q => q.level === level).map(q => q.id),
    minutes, pass, shuffle: true, log: false, limit: 0,
  }))
}

const builtInSets = [
  ...mocks, ...readingSets, ...writingSets,
  ...timedSets(listeningBank, 'Listening', 'ຝຶກຟັງ', 'Listening comprehension', 10, 70),
  ...timedSets(speakingBank, 'Speaking', 'ຝຶກອ່ານອອກສຽງ', 'Speaking · Read aloud', 5, 65),
]

const builtInQuestions = [...grammarBank, ...readingBank, ...writingBank, ...listeningBank, ...speakingBank]
const indexById = items => new Map(items.map(item => [item.id, item]))
const originalSets = indexById([...builtInSets, ...seed.sets])
const thaiSetNames = {
  Grammar: 'แบบทดสอบไวยากรณ์', Reading: 'อ่านจับใจความ', Vocabulary: 'คำศัพท์ในบริบท',
  Writing: 'ฝึกเขียน', Listening: 'ฟังจับใจความ', Speaking: 'ฝึกพูดและอ่านออกเสียง',
}

// Results keep the name used at exam time. Preserve custom names and teacher edits.
export function thaiSetTitle(set) {
  const original = originalSets.get(set.setId || set.id)
  if (!original || set.en !== original.en ||
      (set.title !== original.title && set.title !== original.legacyTitle)) return set.en || set.title
  return original.legacyTitle || original.level + ' ' + thaiSetNames[original.skill]
}

export function examLibrary(catalog, level = '', skill = '') {
  // Saved edits take precedence in both studios. Never mutate the course or seed data.
  const questions = indexById([...builtInQuestions, ...catalog.questions])
  const allSets = indexById([...builtInSets, ...catalog.sets])
  const sets = [...allSets.values()].filter(set => set.ids.some(id => {
    const q = questions.get(id)
    return q && (!level || q.level === level) && (!skill || q.skill === skill)
  }))
  return { bank: [...questions.values()], sets }
}

export function testQuestions(catalog, set) {
  const questions = indexById([...builtInQuestions, ...catalog.questions])
  return set.ids.map(id => questions.get(id))
}

// Writing has its own rubric and speaking uses word matching. Keep those sets homogeneous.
export function gradingMode(q) {
  return ['writing', 'speaking'].includes(q.type) ? q.type : 'objective'
}

function setMeta(selected) {
  const ranges = levels.filter(level => selected.some(q => q.level === level))
  const distinct = new Set(selected.map(q => q.skill))
  return {
    skill: distinct.size === 1 ? selected[0].skill : 'Mixed',
    level: ranges.length > 1 ? ranges[0] + '–' + ranges.at(-1) : ranges[0],
  }
}

export function withTest(catalog, set) {
  const selected = testQuestions(catalog, set)
  if (!selected.length || selected.some(q => !q || gradingMode(q) !== gradingMode(selected[0]) ||
      (q.skill === 'Listening' && !q.passage?.trim()))) return null
  const saved = { ...set, ...setMeta(selected) }
  // Store the referenced questions too so backups are self-contained.
  const questions = indexById([...catalog.questions, ...selected])
  const sets = catalog.sets.some(s => s.id === set.id)
    ? catalog.sets.map(s => s.id === set.id ? saved : s)
    : [saved, ...catalog.sets]
  return { sets, questions: [...questions.values()] }
}

export function withQuestion(catalog, question) {
  const { sets } = examLibrary(catalog)
  let next = { ...catalog, questions: [...indexById([...catalog.questions, question]).values()] }
  for (const set of sets) {
    if (!set.ids.includes(question.id)) continue
    next = withTest(next, set)
    if (!next) return null
  }
  return next
}
