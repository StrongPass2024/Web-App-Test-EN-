import seed from '../questions.js'
import { course, grammarBank, mocks } from './curriculum.js'
import { listeningLessons } from './listening.js'
import { levels, skills } from './practice.js'
import { readingBank, readingSets } from './reading.js'
import { writingBank, writingSets } from './writing.js'

export const examSkills = [...skills, 'Writing', 'Speaking']

// Use separate IDs so edits to the teacher's saved catalog never change the built-in tests.
const listeningBank = levels.flatMap(level => {
  const starter = seed.questions.find(q => q.skill === 'Listening' && q.level === level)
  const lessons = listeningLessons.filter(l => l.level === level).slice(0, 4)
  return [
    { ...starter, id: 'listen-starter-' + level },
    ...lessons.map(l => ({
      id: 'listen-' + l.id, level, skill: 'Listening', type: 'single', lessonId: l.lessonId,
      passage: l.text, prompt: l.question, options: l.options, key: [l.options[l.answer]],
      explanation: l.evidence?.[1] || l.text, explanationLo: l.evidence?.[0] || l.text,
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
    explanation: note[1], explanationLo: note[0],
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

export function examLibrary(catalog, level = '', skill = '') {
  const bank = [...catalog.questions, ...grammarBank, ...readingBank, ...writingBank, ...listeningBank, ...speakingBank]
  const questions = new Map(bank.map(q => [q.id, q]))
  const sets = [...builtInSets, ...catalog.sets].filter(set => set.ids.some(id => {
    const q = questions.get(id)
    return q && (!level || q.level === level) && (!skill || q.skill === skill)
  }))
  return { bank, sets }
}
