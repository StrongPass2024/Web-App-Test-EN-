import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createPractice } from '../src/core/practice.js'
import { levels } from '../src/core/standards.js'
import { backup, parseFile, resetProgress, mergeGuest } from '../src/core/storageBackup.js'
import { placement } from '../src/features/placement/placementTest.js'
import { reviewLevel, reviewQueue, finishReview } from '../src/features/study/reviewQueue.js'
import { sentences, dictationMisses, diffWords, dictationResult, needsReview } from '../src/features/audio/dictation.js'
import { sentenceTranslations } from '../src/i18n/sentenceTranslations.js'
import { listeningLessons } from '../src/content/listening.js'
import { skillSummary, streak, studyDay } from '../src/features/progress/progress.js'
import { markWord } from '../src/features/words/wordPractice.js'

const bank = JSON.parse(readFileSync('public/words.json', 'utf8'))
const today = studyDay()
function setup() {
  const data = new Map()
  const open = () => createPractice({ getItem: k => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, v), removeItem: k => data.delete(k) })
  return { open, store: open() }
}

test('first review has five distinct exercises at the selected or completed placement level', () => {
  const { state } = setup().store
  assert.equal(reviewLevel(state), 'A1')
  state.placement = { answers: placement.map(q => q.answer), choice: null }
  assert.equal(reviewLevel(state), 'C2')
  for (const level of levels) {
    state.level = level
    const queue = reviewQueue(state, bank)
    assert.equal(queue.length, 5)
    assert.equal(new Set(queue.map(item => item.q.key[0])).size, 5)
    assert.equal(queue.filter(item => item.source === 'card').length, 3)
    for (const { q } of queue) {
      assert.equal(q.level, level)
      assert.ok(q.options.includes(q.key[0]))
      assert.ok(q.options.length >= 2)
    }
  }
})

test('smart queue mixes lesson cards, due words and repeated errors without changing exam snapshots', () => {
  const { store, open } = setup()
  const { state } = store
  state.flashcards['g-be-0'] = markWord(null, false)
  state.words = { cat: { ...markWord(null, true, today - 2), saved: true },
    book: markWord(null, false), apple: markWord(null, true) }
  const rows = state.catalog.questions.slice(0, 4).map(q => ({ q, ok: false }))
  state.session.results = [{ at: Date.now(), rows: [{ ...rows[0], ok: true }, ...rows.slice(1)] },
    { at: Date.now(), rows: [rows[0], rows[2], rows[3]] }]
  const snapshot = structuredClone(state.session)
  const queue = reviewQueue(state, bank)
  assert.equal(queue.length, 7)
  assert.ok(queue.some(item => item.cardId === 'g-be-0'))
  assert.ok(queue.some(item => item.word?.id === 'cat'))
  assert.ok(queue.some(item => item.word?.id === 'book'))
  assert.deepEqual(new Set(queue.filter(item => item.source === 'mistake').map(item => item.q.id)),
    new Set([rows[2].q.id, rows[3].q.id]))
  const answers = queue.map((_, i) => ({ checked: i !== 6, ok: i !== 5 }))
  assert.deepEqual(finishReview(store, queue, answers), { score: 5, skipped: 1 })
  assert.deepEqual(state.session, snapshot)
  const saved = open().state
  assert.equal(saved.flashcards['g-be-0'].stage, 1)
  assert.equal(saved.words.cat.saved, true)
  assert.equal(saved.review[today].lastScore, 5)
  assert.equal(saved.daily[today], Object.values(saved.words).filter(w => w.last === today).length)
  assert.equal(streak(saved.daily), 1)
  finishReview(store, queue, answers)
  assert.equal(open().state.review[today].rounds, 2)
  assert.equal(state.daily[today], saved.daily[today])
  assert.equal(state.review[today + 1], undefined)
})

test('rating a lesson flashcard saves its schedule and study day together without a quiz score', () => {
  const { store, open } = setup()
  const other = open()
  const flashcards = { 'g-be-0': markWord(null, false, today) }
  assert.ok(store.recordPractice({ flashcards }))
  const saved = open().state
  assert.deepEqual(saved.flashcards, flashcards)
  assert.deepEqual(saved.daily, { [today]: 0 })
  assert.deepEqual(saved.scores, {})
  assert.ok(reviewQueue(saved, bank, today).some(item => item.cardId === 'g-be-0'))
  assert.equal(other.recordPractice({ flashcards: { 'g-be-1': markWord(null, true, today) } }), false)
  assert.deepEqual(other.state.flashcards, {})
  assert.deepEqual(other.state.daily, {})
  assert.deepEqual(open().state.flashcards, flashcards)
})

test('a recovered word leaves the retry pool until its next scheduled day', () => {
  const { store, open } = setup()
  const { state } = store
  state.words.book = markWord(markWord(null, false, today), false, today)
  const queue = reviewQueue(state, bank, today)
  const index = queue.findIndex(item => item.word?.id === 'book')
  assert.ok(index >= 0)
  const answers = []
  answers[index] = { checked: true, ok: true }
  finishReview(store, queue, answers, today)
  const saved = open().state
  assert.equal(saved.words.book.misses, 2)
  assert.equal(saved.words.book.due, today + 1)
  const isBook = item => item.word?.id === 'book'
  assert.ok(!reviewQueue(saved, bank, today).some(isBook))
  assert.equal(reviewQueue(saved, bank, today + 1).filter(isBook).length, 1)
})

test('exiting or skipping everything gives no credit, and a stale tab cannot partially save a review', () => {
  const { store, open } = setup()
  const other = open()
  const queue = reviewQueue(store.state, bank)
  finishReview(store, queue, [])
  assert.deepEqual(store.state.daily, {})
  assert.deepEqual(store.state.review, {})
  other.commit({ scores: { Listening: { correct: 1, total: 1 } } })
  assert.equal(finishReview(store, queue, [{ checked: true, ok: true }]), null)
  assert.deepEqual(open().state.words, {})
  assert.deepEqual(open().state.review, {})
})

test('every dictation sentence has both translations, across all six levels', () => {
  assert.deepEqual(new Set(listeningLessons.map(l => l.level)), new Set(levels))
  for (const lesson of listeningLessons) {
    const parts = sentences.get(lesson.id)
    assert.equal(parts.map(s => s.text).join(' '), lesson.text)
    assert.equal(parts.length, sentenceTranslations[lesson.id].length)
    for (const { lo, th } of parts) {
      assert.match(lo, /[\u0e80-\u0eff]/)
      assert.match(th, /[\u0e00-\u0e7f]/)
    }
  }
})

test('word alignment handles punctuation modes, omitted, extra, repeated and misspelled words', () => {
  const text = "Hello, I can't go!"
  assert.equal(diffWords(text, '  HELLO  i can’t GO ').ok, true)
  assert.equal(diffWords(text, 'HELLO, i can’t go!', false).ok, true)
  assert.equal(diffWords(text, "Hello, I can't go", false).ok, false)
  const diff = diffWords('I can see the blue car.', 'i see the bleu car now')
  assert.deepEqual(diff.parts.map(p => p.kind), ['correct','missing','correct','correct','wrong','correct','extra'])
  assert.deepEqual(diff.parts[4], { kind: 'wrong', word: 'blue', typed: 'bleu' })
  assert.equal(diffWords('Go home.', 'go go home').parts.filter(p => p.kind === 'extra').length, 1)
  assert.equal(needsReview(diffWords('I can see it now.', 'I see it now')), false)
  assert.equal(needsReview(diff), true)
})

test('one missed word enters the notebook at 80% without changing daily review eligibility', () => {
  const { state } = setup().store
  const s = sentences.get('cafe')[2]
  const close = diffWords(s.text, 'I take them away.')
  assert.equal(close.matched / close.total, 0.8)
  state.dictation[s.id] = dictationResult(null, close)
  assert.deepEqual(dictationMisses(state.dictation), [s])
  assert.ok(!reviewQueue(state, bank).some(item => item.sentence === s))
  state.dictation[s.id] = dictationResult(state.dictation[s.id], diffWords(s.text, s.text))
  assert.deepEqual(dictationMisses(state.dictation), [])
})

test('accent and dictation preferences round-trip without migrating older records', () => {
  const { store, open } = setup()
  const prefs = { wordGoal: 15, largeText: true, dictationSpeed: 1.25, ignorePunctuation: false }
  for (const accent of [undefined, 'coral', 'teal', 'indigo', 'lavender']) {
    const preferences = accent ? { ...prefs, accent } : prefs
    assert.ok(store.commit({ preferences }))
    assert.deepEqual(open().state.preferences, preferences)
    assert.deepEqual(parseFile(JSON.stringify(backup(store.state))).preferences, preferences)
  }
  for (const invalid of [{ accent: 'blue' }, { dictationSpeed: 2 }, { ignorePunctuation: 0 }]) {
    const file = backup(store.state)
    file.data.preferences = { ...prefs, ...invalid }
    assert.throws(() => parseFile(JSON.stringify(file)))
  }
  assert.equal(open().state.preferences.accent, 'lavender')
})

test('dictation results reach Listening and the notebook, survive old and new backups, then reset', () => {
  const { open, store } = setup()
  const { state } = store
  const sentence = sentences.get('cafe')[0]
  const diff = diffWords(sentence.text, 'Morning')
  const dictation = { [sentence.id]: dictationResult(null, diff) }
  assert.ok(store.recordPractice({ dictation }, [{ skill: 'Listening', ok: diff.ok }]))
  assert.deepEqual(dictationMisses(open().state.dictation), [sentence])
  const queue = reviewQueue(state, bank)
  const i = queue.findIndex(item => item.sentence === sentence)
  assert.ok(i >= 0)
  const file = backup(state)
  assert.deepEqual(parseFile(JSON.stringify(file)).dictation, dictation)
  const answers = []
  answers[i] = { checked: true, ok: true, diff: diffWords(sentence.text, 'GOOD morning') }
  finishReview(store, queue, answers)
  assert.deepEqual(dictationMisses(state.dictation), [])
  const listening = skillSummary(state).find(s => s.skill === 'Listening')
  assert.equal(listening.total, 2)
  assert.equal(listening.correct, 1)
  state.flashcards['g-be-0'] = markWord(null, true)
  store.save('flashcards')
  state.words.cat = { saved: true }
  const data = parseFile(JSON.stringify(backup(state)))
  const merged = mergeGuest(setup().store.state, data)
  for (const key of ['flashcards','review','dictation']) {
    assert.deepEqual(merged[key], state[key])
    assert.deepEqual(data[key], open().state[key] ?? {})
    delete file.data[key]
  }
  for (const version of [1,2,3]) {
    const old = parseFile(JSON.stringify({ ...file, version }))
    assert.deepEqual(old.dictation, {})
    assert.deepEqual(old.review, {})
    assert.deepEqual(old.flashcards, {})
  }
  assert.ok(store.commit(resetProgress(state)))
  assert.deepEqual(open().state.words, { cat: { saved: true } })
  for (const key of ['flashcards','review','dictation','scores','daily']) assert.deepEqual(open().state[key], {})
  data.dictation[sentence.id].matched = -1
  assert.throws(() => parseFile(JSON.stringify({ ...file, data })))
})
