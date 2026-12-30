import test from 'node:test'
import assert from 'node:assert/strict'
import { createPractice, levels } from '../src/core/practice.js'
import { course, grammarBank, mocks, missedQuestions } from '../src/content/curriculum.js'
import { readings, readingSets, readingBank } from '../src/content/reading.js'
import { writingBank, writingSets, sampleAnswer } from '../src/content/writing.js'
import { placement, recommend } from '../src/features/placement/placementTest.js'
import { backup, parseFile, shareTest, mergeTest, resetProgress } from '../src/core/storageBackup.js'
import { compareSpeech, pronunciation, recognize } from '../src/features/audio/speechPractice.js'
import { streak, studyDay, skillSummary } from '../src/features/progress/progress.js'
import { markWord } from '../src/features/words/wordPractice.js'
import { blankNote } from '../src/features/notes/notebook.js'

function setup() {
  const values = new Map()
  const store = {
    getItem: k => values.get(k) ?? null,
    setItem: (k, v) => values.set(k, v),
    removeItem: k => values.delete(k),
  }
  return { store, values, practice: createPractice(store) }
}

test('every reading has a sample and every spoken example has IPA', () => {
  assert.equal(new Set(readings.map(l => sampleAnswer(l.id))).size, 48)
  for (const l of readings) assert.ok(sampleAnswer(l.id)?.length > 20)
  for (const l of course) for (const ex of l.examples) assert.doesNotMatch(pronunciation(ex.text), /[?]|undefined/)
})

test('speech feedback preserves order and repeated words and handles unavailable microphones', () => {
  assert.deepEqual(compareSpeech('I like my blue bag!', 'i like BLUE bag').map(v => v.matched), [true,true,false,true,true])
  assert.equal(compareSpeech('go go go', 'go').filter(v => v.matched).length, 1)
  let failures = 0
  for (const engine of [undefined, class { start() { throw Error() } }, class { start() { this.onerror(); this.onend() } }]) {
    recognize(engine, assert.fail, () => failures++)()
  }
  assert.equal(failures, 3)
  let speech
  const cancel = recognize(class { start() { speech = this } }, assert.fail, assert.fail)
  cancel()
  speech.onresult({ results: [[{ transcript: 'cancelled' }]] })
})

test('placement spans six levels, covers three skills and recommends all six levels', () => {
  assert.equal(placement.length, 12)
  for (const skill of ['Grammar','Vocabulary','Reading']) assert.equal(placement.filter(q => q.skill === skill).length, 4)
  for (const [i, level] of levels.entries()) {
    assert.equal(placement.filter(q => q.level === level).length, 2)
    assert.equal(recommend(placement.map((q, j) => j < 2 * i + 1 ? q.answer : -1)).level, level)
  }
})

test('all built-in exams, notes, word records and an active writing test survive a backup', () => {
  const { practice: p } = setup()
  const { state } = p
  state.notes = [{ ...blankNote('note'), title: 'ສະບາຍດີ', tasks: [{id: 't', text: 'Practice', done: true}], updatedAt: Date.now() }]
  state.words.example = markWord({ saved: true }, true)
  state.drafts['read-bag'] = 'Hello'
  state.rubrics['read-bag'] = [0, 2]
  state.learning['read-bag'] = { stage: 'quiz', index: 1, completed: false }
  state.notesLang = 'th'
  p.activity('Vocabulary', 1, 1, true)
  for (const [sets, bank] of [[mocks, grammarBank], [readingSets, readingBank], [state.catalog.sets, state.catalog.questions], [writingSets, writingBank]]) {
    for (const set of sets) {
      assert.ok(p.begin(set, bank))
      const a = state.session.active
      for (const q of a.items) a.answers[q.id] = q.type === 'writing' ? 'My response' : q.type === 'multiple' ? q.key : q.key[0]
      p.finish()
    }
  }
  assert.equal(state.session.results[0].rows[0].ok, null)
  assert.deepEqual(missedQuestions(state.session.results), [])
  p.begin(writingSets[0], writingBank)
  const { practice: target, store } = setup()
  const data = parseFile(JSON.stringify(backup(state)))
  assert.ok(target.commit(data))
  assert.deepEqual(createPractice(store).state, JSON.parse(JSON.stringify(state)))
})

test('word quiz backups keep wrong answers and accept older rounds without them', () => {
  const { practice: { state } } = setup()
  const card = { id: 'book', options: ['book', 'pen'] }
  state.wordRound = { spelling: false, deck: [card], missed: ['book'], index: 1, value: '', result: null }
  const restore = () => parseFile(JSON.stringify(backup(state))).wordRound
  assert.deepEqual(restore(), state.wordRound)
  card.response = 'pen'
  assert.equal(restore().deck[0].response, 'pen')
  card.response = {}
  assert.throws(restore)
})

test('invalid nested records, answer keys and foreign formats are rejected', () => {
  const { practice: p } = setup()
  for (const corrupt of [
    d => { d.notes = [{}] }, d => { d.session.active = {} }, d => { d.catalog.sets[0].ids = ['missing'] },
    d => { d.drafts = { a: 3 } }, d => { d.catalog.questions[0].key = ['missing'] },
    d => { d.daily = { day: -1 } }, d => { d.session.results = [null] }, d => { delete d.words },
  ]) {
    const file = structuredClone(backup(p.state))
    corrupt(file.data)
    assert.throws(() => parseFile(JSON.stringify(file)))
  }
  assert.throws(() => parseFile(JSON.stringify(backup(p.state)), true))
})

test('test shares are isolated copies with remapped question IDs', () => {
  const { practice: p } = setup()
  const original = p.state.catalog
  const file = shareTest(original, original.sets[0])
  assert.throws(() => parseFile(JSON.stringify(file)))
  const copy = mergeTest(original, parseFile(JSON.stringify(file), true), () => crypto.randomUUID())
  assert.equal(copy.questions.length, original.questions.length + original.sets[0].ids.length)
  assert.ok(copy.sets[0].ids.every(id => !original.questions.some(q => q.id === id)))
  assert.ok(p.begin(copy.sets[0], copy.questions))
})

test('failed multi-key writes restore prior localStorage before updating memory', () => {
  const { values, practice: p, store } = setup()
  p.save('lang')
  const before = new Map(values)
  const set = store.setItem
  store.setItem = (key, value) => { if (key.endsWith('notes')) throw Error('quota'); set(key, value) }
  assert.equal(p.commit({ lang: 'en', dark: true, notes: [{ title: 'large payload' }] }), false)
  assert.deepEqual(values, before)
  assert.equal(p.state.lang, 'lo')
})

test('word history counts distinct words, reset keeps bookmarks and user-created content', () => {
  const { practice: p } = setup()
  const today = studyDay()
  assert.equal(streak({ 10: 0, 11: 2, 12: 3 }, 13), 3)
  assert.equal(streak({ 10: 0, 12: 2 }, 14), 0)
  p.state.words.a = markWord({ saved: true }, true)
  p.state.drafts.a = 'test'
  p.activity('Vocabulary', 1, 1, true)
  p.activity('Vocabulary', 0, 1, true)
  assert.equal(p.state.daily[today], 1)
  assert.equal(skillSummary(p.state).find(s => s.skill === 'Vocabulary').percent, 50)
  assert.ok(p.commit(resetProgress(p.state)))
  assert.deepEqual(p.state.words, { a: { saved: true } })
  assert.equal(p.state.drafts.a, 'test')
  assert.equal(streak(p.state.daily), 0)
  assert.equal(p.state.catalog.sets.length, 9)
})
