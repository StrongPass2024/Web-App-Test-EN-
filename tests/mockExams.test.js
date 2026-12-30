import test from 'node:test'
import assert from 'node:assert/strict'
import { examLibrary, examSkills, testQuestions, withQuestion, withTest } from '../src/features/exams/mockExams.js'
import { course, missedQuestions } from '../src/content/curriculum.js'
import { createPractice, hasAnswer, isCorrect, levels } from '../src/core/practice.js'
import { skillSummary } from '../src/features/progress/progress.js'
import { pronunciation, speechAnswer } from '../src/features/audio/speechPractice.js'
import { backup, mergeTest, parseFile, shareTest } from '../src/core/storageBackup.js'

function setup() {
  const data = new Map()
  const store = { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) }
  const reload = () => createPractice(store)
  return { reload, p: reload() }
}
const roundTrip = state => parseFile(JSON.stringify(backup(state)))
const progress = (state, skill) => skillSummary(state).find(s => s.skill === skill)

test('Thai lesson and exam labels follow the saved language without changing answers or teacher titles', () => {
  const { p, reload } = setup()
  const { sets, bank } = examLibrary(p.state.catalog)
  const exam = sets.find(s => s.id === 'mock-A1')
  assert.equal(p.title(exam), exam.title)
  assert.ok(p.begin(exam, bank))
  const active = p.state.session.active
  const first = active.items[0]
  active.answers[first.id] = first.key[0]
  p.save('session')
  p.state.lang = 'th'
  p.save('lang')
  for (const l of course) {
    assert.match(p.t(...l.title), /[ก-๙]/, l.id)
    for (const ex of l.examples) assert.match(p.t(...ex.note), /[ก-๙]/, l.id)
  }
  for (const set of sets) assert.match(p.title(set), /[ก-๙]/, set.id)
  assert.equal(p.title({ ...exam, en: 'Edited title' }), 'Edited title')
  const next = reload()
  assert.equal(next.state.lang, 'th')
  assert.deepEqual(next.state.session.active, active)
  next.finish()
  const result = next.state.session.results[0]
  assert.equal(next.title(result), 'A1 แบบทดสอบไวยากรณ์')
  next.state.lang = 'en'
  assert.equal(next.title(result), exam.en)
})

test('all 45 teacher tests export, import as independent copies and survive a backup', () => {
  const { p } = setup()
  const original = p.state.catalog
  const { sets } = examLibrary(original)
  assert.equal(sets.length, 45)
  for (const test of sets) {
    const file = shareTest(original, test)
    const data = parseFile(JSON.stringify(file), true)
    assert.deepEqual(data.questions.map(q => q.id), test.ids)
    const copy = mergeTest(original, data, () => crypto.randomUUID())
    const imported = copy.sets[0]
    assert.notEqual(imported.id, test.id)
    assert.equal(examLibrary(copy).sets.length, sets.length + 1)
    assert.ok(p.begin(imported, copy.questions))
    const { items } = p.state.session.active
    assert.equal(items.length, test.ids.length)
    assert.ok(items.every(q => !test.ids.includes(q.id)))
    if (test.skill === 'Writing') assert.ok(items.every(q => q.sample && q.type === 'writing'))
    if (test.skill === 'Speaking') assert.ok(items.every(q => q.prompt === q.key[0]))
    if (test.skill === 'Listening') assert.ok(items.every(q => q.passage))
    roundTrip({ ...p.state, catalog: copy })
    p.finish()
  }
  roundTrip(p.state)
})

test('teacher edits persist once, preserve active snapshots and do not change built-in data', () => {
  const { p, reload } = setup()
  const original = p.state.catalog
  const { bank, sets } = examLibrary(original, 'A1', 'Speaking')
  const test = sets[0]
  assert.ok(p.begin(test, bank))
  const [q] = testQuestions(original, test)
  const text = 'Is your sister at home today?'
  const edited = withQuestion(original, { ...q, prompt: text, key: [text] })
  const catalog = withTest(edited, { ...test, en: 'New name', minutes: 14 })
  assert.ok(p.commit({ catalog }))
  const restored = roundTrip(reload().state)
  const library = examLibrary(restored.catalog, 'A1', 'Speaking')
  assert.equal(library.sets.length, 1)
  assert.equal(library.sets[0].minutes, 14)
  assert.equal(library.sets[0].en, 'New name')
  assert.equal(library.bank.filter(v => v.id === q.id).length, 1)
  assert.equal(testQuestions(restored.catalog, test)[0].prompt, text)
  assert.equal(restored.session.active.items.find(v => v.id === q.id).prompt, q.prompt)
  assert.notEqual(testQuestions(original, test)[0].prompt, text)
  assert.equal(examLibrary(original).sets.length, 45)
})

test('invalid listening, speaking and writing files and mixed grading modes are rejected', () => {
  const { p } = setup()
  const { catalog } = p.state
  const getSet = skill => examLibrary(catalog, 'A1', skill).sets[0]
  for (const [skill, key] of [['Listening', 'passage'], ['Speaking', 'key'], ['Writing', 'sample']]) {
    const file = structuredClone(shareTest(catalog, getSet(skill)))
    delete file.data.questions[0][key]
    assert.throws(() => parseFile(JSON.stringify(file), true))
  }
  const ids = [getSet('Writing').ids[0], getSet('Speaking').ids[0]]
  assert.equal(withTest(catalog, { ...getSet('Writing'), ids }), null)
})

test('older writing results without an embedded sample still restore', () => {
  const { p } = setup()
  const { bank, sets } = examLibrary(p.state.catalog, 'B1', 'Writing')
  p.begin(sets[0], bank)
  p.state.session.active.items.forEach(q => { delete q.sample })
  roundTrip(p.state)
  p.finish()
  roundTrip(p.state)
})

test('all six filters have playable sets at every level, even without a saved catalog', () => {
  const { p } = setup()
  assert.deepEqual(examSkills, ['Grammar', 'Vocabulary', 'Reading', 'Listening', 'Writing', 'Speaking'])
  for (const catalog of [p.state.catalog, { questions: [], sets: [] }]) {
    for (const skill of examSkills) for (const level of levels) {
      const { sets, bank } = examLibrary(catalog, level, skill)
      assert.ok(sets.length, level + ' ' + skill)
      for (const set of sets) {
        assert.ok(set.minutes > 0 && p.begin(set, bank))
        const { items, answers } = p.state.session.active
        assert.equal(items.length, set.ids.length)
        assert.ok(items.some(q => q.skill === skill && q.level === level))
        if (skill === 'Speaking') assert.ok(items.length >= 2 && items.length <= 3)
        for (const q of items) {
          if (skill === 'Listening') assert.ok(q.passage && q.options.includes(q.key[0]))
          if (skill === 'Speaking') assert.doesNotMatch(pronunciation(q.prompt), /[?]|undefined/)
          answers[q.id] = q.type === 'speaking' ? speechAnswer(q.prompt, q.prompt)
            : q.type === 'multiple' ? q.key : q.key[0] || 'Response'
        }
        p.finish()
        assert.equal(p.state.session.results[0].score, items.length)
      }
    }
  }
  roundTrip(p.state)
})

test('listening resumes from storage, expires once and keeps the missed audio for review', () => {
  const { p, reload } = setup()
  const { sets, bank } = examLibrary(p.state.catalog, 'A1', 'Listening')
  p.state.voice = 'English voice'
  p.state.catalog.questions[0].prompt = 'Custom question'
  p.save('voice')
  p.save('catalog')
  p.begin(sets[0], bank)
  const a = p.state.session.active
  const [first, second] = a.items
  a.answers[first.id] = first.key[0]
  a.answers[second.id] = second.options.find(o => o !== second.key[0])
  a.index = 1
  p.save('session')
  const resumed = reload()
  const { state } = resumed
  assert.equal(state.voice, 'English voice')
  assert.equal(state.catalog.questions[0].prompt, 'Custom question')
  assert.deepEqual(roundTrip(state).session.active, state.session.active)
  assert.equal(resumed.checkDeadline(), undefined)
  state.session.active.deadline = Date.now() - 1
  assert.equal(resumed.checkDeadline(), a.id)
  assert.equal(resumed.checkDeadline(), undefined)
  assert.ok(state.session.results[0].timedOut)
  assert.equal(progress(state, 'Listening').correct, 1)
  assert.equal(progress(state, 'Listening').total, a.items.length)
  const missed = missedQuestions(roundTrip(state).session.results)
  assert.equal(missed.length, a.items.length - 1)
  assert.equal(missed[0].q.passage, second.passage)
  resumed.begin(sets[0], bank)
  const retry = state.session.active
  for (const q of retry.items) retry.answers[q.id] = q.key[0]
  resumed.finish()
  assert.deepEqual(missedQuestions(state.session.results), [])
})

test('speaking scores the final transcript or explicit self-rating once per question', () => {
  const { p, reload } = setup()
  const { sets, bank } = examLibrary(p.state.catalog, 'B2', 'Speaking')
  p.begin(sets[0], bank)
  const { items, answers } = p.state.session.active
  const [one, two, three] = items
  const q = { type: 'speaking', prompt: 'One two three four five.' }
  assert.ok(isCorrect(q, speechAnswer(q.prompt, 'one TWO three five')))
  assert.ok(!isCorrect(q, speechAnswer(q.prompt, 'five four three two one')))
  assert.ok(!isCorrect(q, ''))
  answers[one.id] = speechAnswer(one.prompt, 'a previous attempt')
  answers[one.id] = speechAnswer(one.prompt, one.prompt.toLowerCase() + ' private extra words')
  assert.doesNotMatch(JSON.stringify(backup(p.state)), /private extra words/)
  answers[two.id] = { self: true }
  answers[three.id] = { self: false }
  assert.ok(hasAnswer(answers[three.id]))
  assert.equal(progress(p.state, 'Speaking').total, 0)
  p.save('session')
  const resumed = reload()
  assert.deepEqual(roundTrip(resumed.state).session.active.answers, answers)
  resumed.finish()
  const restored = roundTrip(reload().state)
  assert.equal(restored.session.results[0].score, 2)
  assert.deepEqual(progress(restored, 'Speaking'), { skill: 'Speaking', correct: 2, total: 3, percent: 67 })
  assert.equal(missedQuestions(restored.session.results)[0].q.id, three.id)
  const matches = restored.session.results[0].rows[0].value.matches
  matches.push(true)
  assert.throws(() => roundTrip(restored))
  matches.pop()
  restored.session.results[0].rows[2].value.self = 'yes'
  assert.throws(() => roundTrip(restored))
})
