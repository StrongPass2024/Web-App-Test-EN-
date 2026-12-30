import { texts } from './readingTexts.js'
import { thai } from '../i18n/thai.js'

// Move the authored answer to a stable position for lessons. Timed tests shuffle separately.
function check(prompt, choices, position, why, th) {
  const options = choices.slice(1)
  const answer = position % choices.length
  options.splice(answer, 0, choices[0])
  return { prompt, options, answer, why, th }
}

export const readings = texts.map((unit, index) => {
  const { id, level, title, write } = unit
  const examples = [], checks = []
  const sentences = unit.sentences.map(sentence => {
    const match = sentence.match(/\[([^\]]+)\]/)
    if (!match) return sentence
    const options = match[1].split('/')
    const text = sentence.replace(match[0], options[0])
    const [en, lo, th] = unit.notes[examples.length]
    const prefix = options[0] + ' · '
    const note = [prefix + lo, prefix + en, prefix + th]
    checks.push(check(sentence.replace(match[0], '___'), options, index + checks.length, note, prefix + th))
    examples.push({ text, note })
    return text
  })
  const passage = sentences.join(' ')
  const evidence = sentences[unit.evidence]
  checks.unshift(check(unit.question, unit.choices, index + 2,
    ['ຫຼັກຖານໃນເລື່ອງ · ' + evidence, 'Text evidence · ' + evidence], 'หลักฐานจากเรื่อง · ' + evidence))
  return {
    id, level, title: [title[0], title[1], title[2] ?? thai[title[1]]],
    track: 'reading', minutes: level.startsWith('A') ? 5 : 8,
    passage, sentences, evidence, write, examples, checks, intro: [passage, passage],
    th: 'อ่านเรื่องแล้วสังเกตคำที่ใช้ในสองประโยคตัวอย่าง จากนั้นตอบคำถามและฝึกเขียนด้วยสำนวนของคุณเอง',
  }
})

export const readingBank = readings.flatMap(l => l.checks.map((q, i) => ({
  id: l.id + '-' + i, lessonId: l.id, level: l.level,
  skill: i ? 'Vocabulary' : 'Reading', type: 'single',
  passage: i ? undefined : l.passage, prompt: q.prompt,
  options: q.options, key: [q.options[q.answer]],
  explanation: q.why[1], explanationLo: q.why[0], th: q.th,
})))

export const readingSets = [...new Set(readings.map(l => l.level))].flatMap(level =>
  ['Reading', 'Vocabulary'].map(skill => ({
    id: 'texts-' + skill + '-' + level, level, skill,
    title: (skill === 'Reading' ? 'ອ່ານຈັບໃຈຄວາມ ' : 'ຄຳສັບໃນບໍລິບົດ ') + level,
    en: level + (skill === 'Reading' ? ' Reading comprehension' : ' Words in context'),
    ids: readingBank.filter(q => q.level === level && q.skill === skill).map(q => q.id),
    minutes: skill === 'Reading' ? 15 : 12, pass: 70, shuffle: true, log: false, limit: 0,
  })),
)
