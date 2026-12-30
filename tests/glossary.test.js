import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { course } from '../src/content/curriculum.js'
import { translations, passageParts } from '../src/features/words/glossary.js'
import { markWord, selectWords } from '../src/features/words/wordPractice.js'
import { calendarMonth, studyDay } from '../src/features/progress/progress.js'
import { createPractice } from '../src/core/practice.js'
import { backup,parseFile } from '../src/core/storageBackup.js'
const words = JSON.parse(readFileSync('public/words.json'))
test('all dictionary keys including prototype can be saved and restored together', () => {
  const {state} = createPractice({getItem:()=>null})
  state.words = Object.fromEntries(words.map(w=>[w.id,{saved:true}]))
  const file = backup(state)
  assert.equal(Object.keys(parseFile(JSON.stringify(file)).words).length,7298)
  file.data.drafts.prototype = 'invalid'
  assert.throws(()=>parseFile(JSON.stringify(file)))
})

test('month is aligned to Monday including leap years', () => {
  const { days } = calendarMonth(studyDay(new Date(2024,2,3)), -1)
  assert.equal(days.length, 32)
  assert.equal(days[3], studyDay(new Date(2024,1,1)))
})
test('reading text is unchanged and both target notes are available without downloads', () => {
  for (const lesson of course.filter(l => l.passage)) {
    const parts = passageParts(lesson, [])
    assert.equal(parts.map(x => x.text).join(''), lesson.passage)
    assert.equal(new Set(parts.filter(x => x.gloss).map(x => x.gloss)).size, 2, lesson.id)
  }
})
test('dictionary examples match the original sentence and three scripts are searchable', () => {
  for (const [key, entries] of translations) for (const entry of entries) {
    assert.match(entry.lo, /[ກ-ໝ]/)
    assert.match(entry.th, /[ก-ฮ]/)
    if (!entry.lesson) assert.ok(words.find(w => w.word === key).examples.includes(entry.sentence))
  }
  for (const query of ['library','ຫໍສະໝຸດ','ห้องสมุด']) assert.equal(selectWords(words, {}, { query })[0].word, 'library')
  const record = markWord(markWord({}, false), false)
  assert.equal(selectWords(words, {library:record}, {query:'',mode:'missed'}).length, 1)
})
