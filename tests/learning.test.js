import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { readings, readingBank, readingSets } from '../src/content/reading.js'
import { levels, createPractice } from '../src/core/practice.js'
import { listeningLessons } from '../src/content/listening.js'
import { wordCount, markWord, studyDay, wordStats, practiceDeck, selectWords, choicesFor, spellingMatches } from '../src/features/words/wordPractice.js'

const words = JSON.parse(readFileSync(new URL('../public/words.json', import.meta.url)))
const storage = new Map()
const open = () => createPractice({ getItem: k => storage.get(k) ?? null, setItem: (k,v) => storage.set(k,v) })

test('each reading has evidence, two recoverable gaps, trilingual notes and matching audio text', () => {
  for (const level of levels) assert.equal(readings.filter(l => l.level === level).length, 8)
  for (const l of readings) {
    assert.equal(l.examples.length, 2)
    assert.equal(l.checks.length, 3)
    assert.ok(l.write && !/[\[\]]/.test(l.passage))
    assert.ok(l.passage.includes(l.checks[0].why[1].split(' · ')[1]))
    assert.equal(listeningLessons.find(item => item.lessonId === l.id).text, l.passage)
    l.checks.forEach((q, i) => {
      assert.equal(new Set(q.options).size, 3)
      assert.ok(q.options[q.answer] && q.th && q.why.every(Boolean))
      if (i) {
        const answer = q.prompt.replace('___', q.options[q.answer])
        assert.equal(answer, l.examples[i - 1].text)
        assert.ok(l.passage.includes(answer))
      }
    })
  }
})

test('all new exam questions are reachable exactly once and score correctly', () => {
  const p = open()
  assert.equal(readingBank.length, 144)
  assert.equal(new Set(readingSets.flatMap(s => s.ids)).size, readingBank.length)
  assert.equal(readingSets.length, 12)
  for (const set of readingSets) {
    assert.ok(p.begin(set, readingBank))
    const a = p.state.session.active
    assert.equal(a.items.length, set.ids.length)
    for (const q of a.items) {
      assert.equal(q.level, set.level)
      assert.equal(q.skill, set.skill)
      assert.equal(!!q.passage, set.skill === 'Reading')
      a.answers[q.id] = q.key[0]
    }
    p.finish()
    assert.equal(p.state.session.results[0].score, set.ids.length)
  }
})

test('the word bank is unique, searchable and complete across levels and topics', () => {
  assert.equal(words.length, wordCount)
  assert.equal(new Set(words.map(w => w.id)).size, words.length)
  assert.equal(new Set(words.map(w => w.topic)).size, 19)
  assert.ok(words.every(w => levels.includes(w.level) && w.meanings.length && w.examples.length === 2 && w.uk && w.us))
  const filters = { query: ' Library ', level: 'A1', topic: 'education' }
  assert.equal(selectWords(words, {}, filters)[0].word, 'library')
  assert.equal(selectWords(words, {}, { ...filters, mode: 'saved' }).length, 0)
  for (const level of levels) {
    const word = words.find(w => w.level === level)
    const choices = choicesFor(word, words)
    assert.equal(new Set(choices).size, 4)
    assert.ok(choices.includes(word.word))
  }
  assert.ok(spellingMatches("o'clock", ' O’CLOCK '))
  assert.ok(spellingMatches('cheque/check', 'check'))
  assert.ok(!spellingMatches('borrow', 'lend'))
})

test('browsing the word bank sorts by English headword and combines initials with other filters', () => {
  const all = selectWords(words, {}, {})
  const compare = new Intl.Collator('en', { sensitivity:'base' }).compare
  assert.ok(all.every((w, i) => !i || compare(all[i-1].word, w.word) <= 0))
  const byLetter = selectWords(words, {}, {letter:'B', level:'A1'})
  assert.deepEqual(byLetter, all.filter(w => /^b/i.test(w.word) && w.level === 'A1'))
  assert.ok(byLetter.some(w=>w.word==='book'))
  const saved = {book:{saved:true}, cat:{saved:true}}
  assert.deepEqual(selectWords(words, saved, {letter:'B',mode:'saved'}).map(w=>w.word), ['book'])
  assert.equal(selectWords(words, {}, {query:'หนังสือ'})[0].word, 'book')
})

test('early practice counts toward the daily goal without postponing a scheduled review', () => {
  const first = markWord({ saved: true }, true, 10)
  assert.deepEqual(markWord(first, true, 10), first)
  const second = markWord(first, true, 11)
  const early = markWord(second, true, 12)
  assert.deepEqual(early, { saved: true, stage: 2, last: 12, due: 14 })
  assert.equal(markWord(early, true, 14).due, 21)
  const missed = markWord(early, false, 12)
  assert.equal(missed.due, 12)
  assert.equal(markWord(missed, true, 12).due, 13)
})

test('wrong words are due immediately, correct answers advance, and drafts and bookmarks survive reopening', () => {
  const p = open()
  const day = studyDay(new Date(2026, 11, 31, 23))
  assert.equal(studyDay(new Date(2027, 0, 1, 1)), day + 1)
  const w = words[0]
  const wrong = markWord({saved: true}, false, day)
  p.state.words[w.id] = wrong
  assert.equal(practiceDeck(words, p.state.words, day)[0], w)
  assert.deepEqual(selectWords(words, p.state.words, {query: '', mode: 'due'}, day), [w])
  const correct = markWord(wrong, true, day)
  assert.equal(correct.due, day + 1)
  assert.equal(markWord(correct, true, day + 1).due, day + 4)
  p.state.words[w.id] = correct
  p.state.drafts['read-bag'] = 'My bag is green.'
  p.state.listening['read-bag'] = true
  for (const key of ['drafts','words','listening']) p.save(key)
  const again = open().state
  assert.deepEqual(wordStats(again.words, day), { saved: 1, due: 0, today: 1 })
  assert.equal(again.drafts['read-bag'], 'My bag is green.')
  assert.ok(again.listening['read-bag'])
})
