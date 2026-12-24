import test from 'node:test'
import assert from 'node:assert/strict'
import { examLibrary, examSkills } from '../src/mockExams.js'
import { missedQuestions } from '../src/curriculum.js'
import { createPractice, hasAnswer, isCorrect, levels } from '../src/practice.js'
import { skillSummary } from '../src/progress.js'
import { pronunciation, speechAnswer } from '../src/speechPractice.js'
import { backup, parseFile } from '../src/storageBackup.js'

function setup() {
  const data = new Map()
  const store = { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) }
  const reload = () => createPractice(store)
  return { reload, p: reload() }
}
const roundTrip = state => parseFile(JSON.stringify(backup(state)))
const progress = (state, skill) => skillSummary(state).find(s => s.skill === skill)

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
