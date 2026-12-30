import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { course } from '../src/content/curriculum.js'
import { practiceSentences } from '../src/features/study/sentencePractice.js'
import { starterGlosses } from '../src/features/words/starterGlosses.js'
import { dictionary } from '../src/features/words/glossary.js'
import { translation } from '../src/features/teacher/quality.js'
import { formatMeaning, selectWords } from '../src/features/words/wordPractice.js'

const words = JSON.parse(readFileSync('public/words.json', 'utf8'))
const { index, list } = dictionary(words)

test('sentence practice keeps each original pair and adds localized rounds for every CEFR level', () => {
  const grammar = course.filter(lesson => lesson.track === 'grammar')
  const deck = grammar.flatMap(practiceSentences)
  for (const lesson of grammar) {
    assert.match(lesson.title[0], /[\u0e80-\u0eff]/)
    const [first] = practiceSentences(lesson)
    assert.deepEqual([first.wrong, first.target], lesson.contrast)
  }
  assert.equal(new Set(deck.map(round => round.target)).size, 72)
  for (const level of ['A1','A2','B1','B2','C1','C2']) {
    assert.equal(deck.filter(round => round.lesson.level === level).length, 12)
  }
  for (const { hint, wrong, target } of deck) {
    assert.match(hint[0], /[\u0e80-\u0eff]/)
    assert.match(hint[1], /[a-z]/i)
    assert.match(hint[2], /[\u0e00-\u0e7f]/)
    assert.notEqual(wrong, target)
  }
})

test('starter translations use the original first sense and are searchable in Lao and Thai', () => {
  assert.equal(new Set(starterGlosses.map(([key]) => key)).size, 146)
  for (const [key, lo, th] of starterGlosses) {
    const w = index.get(key)
    assert.ok(!w.supplement && ['A1', 'A2'].includes(w.level), key)
    assert.match(lo, /[\u0e80-\u0eff]/)
    assert.match(th, /[\u0e00-\u0e7f]/)
    assert.equal(translation(w, 'meanings', w.meanings[0], 'lo'), lo)
    assert.equal(translation(w, 'meanings', w.meanings[0], 'th'), th)
  }
  for (const query of ['ความสามารถ', 'ຄວາມສາມາດ']) {
    assert.ok(selectWords(words, {}, { query }).includes(index.get('ability')))
  }
})

test('formatting the entire word bank preserves source strings and published revisions', () => {
  for (const w of list) for (const meaning of w.meanings) {
    const formatted = formatMeaning(meaning)
    assert.match(formatted, /^[A-Z].*\.$/)
    assert.ok(!formatted.endsWith('..'))
  }
  const w = index.get('ability')
  const revision = { word: w.id, field: 'meanings', original: w.meanings[0], lang: 'th',
    value: 'ความสามารถเฉพาะตัว', status: 'published' }
  formatMeaning(w.meanings[0])
  assert.equal(translation(w, 'meanings', w.meanings[0], 'th', [revision]), revision.value)
  assert.equal(w.meanings[0], revision.original)
})
