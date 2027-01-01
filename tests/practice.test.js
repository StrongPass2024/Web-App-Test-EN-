// เรียกจากโฟลเดอร์โปรเจกต์ด้วย node --test tests/practice.test.js
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPractice, examDate, isCorrect } from '../src/core/practice.js'
import { shortDate, dateTime } from '../src/i18n/dates.js'
import { calendarTitle } from '../src/features/progress/progress.js'

function makeStorage() {
  const values = new Map()
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  }
}

test('the question bank has unique IDs, valid keys and playable written sets', () => {
  const { questions, sets } = createPractice(makeStorage()).state.catalog
  assert.equal(questions.length, 54)
  assert.equal(new Set(questions.map(q => q.id)).size, 54)
  assert.equal(new Set(questions.map(q => q.level)).size, 6)
  assert.equal(sets.length, 9)
  assert.ok(sets.every(set => set.ids.every(id => questions.some(q => q.id === id && q.skill !== 'Listening'))))
  assert.ok(questions.every(q => q.key.length && (q.type === 'fill' || q.key.every(key => q.options.includes(key)))))
})

test('single choice, multiple choice and fill-in scoring', () => {
  assert.ok(isCorrect({ type: 'single', key: ['cat'] }, 'cat'))
  assert.ok(isCorrect({ type: 'multiple', key: ['A', 'C'] }, ['C', 'A']))
  assert.equal(isCorrect({ type: 'multiple', key: ['A', 'C'] }, ['C']), false)
  assert.equal(isCorrect({ type: 'single', key: ['cat'] }, ''), false)
  assert.ok(isCorrect({ type: 'fill', key: ['a bicycle', 'a bike'] }, '  A   BIKE '))
})

test('resume preserves the deadline, order, flag and answer, then produces one result', () => {
  const storage = makeStorage()
  const first = createPractice(storage)
  assert.ok(first.begin(first.state.catalog.sets[0]))
  const active = first.state.session.active
  const question = active.items[0]
  active.flags[question.id] = true
  active.answers[question.id] = question.type === 'multiple' ? [...question.key] : question.key[0]
  first.save('session')

  const second = createPractice(storage)
  assert.deepEqual(second.state.session.active, active)
  second.finish()
  second.finish()
  assert.equal(second.state.session.results.length, 1)
  assert.equal(second.state.session.results[0].score, 1)
  assert.equal(second.state.session.active, null)
})

test('an expired attempt on reopening is graded and attempt cap blocks another start', () => {
  const storage = makeStorage()
  const first = createPractice(storage)
  const set = first.state.catalog.sets[0]
  set.limit = 1
  first.save('catalog')
  assert.ok(first.begin(set))
  first.state.session.active.deadline = Date.now() - 1000
  first.save('session')

  const second = createPractice(storage)
  second.checkDeadline()
  const [result] = second.state.session.results
  assert.ok(result.timedOut)
  assert.equal(result.score, 0)
  assert.equal(second.begin(second.state.catalog.sets[0]), false)
  assert.equal(second.state.session.active, null)
})

test('editing the bank does not change an active test snapshot', () => {
  const practice = createPractice(makeStorage())
  assert.ok(practice.begin(practice.state.catalog.sets[0]))
  const question = practice.state.session.active.items[0]
  const originalPrompt = question.prompt
  practice.state.catalog.questions.find(q => q.id === question.id).prompt = 'New wording'
  assert.equal(question.prompt, originalPrompt)
})

test('only the confirmed active attempt is discarded, without a grade or loss of history', () => {
  const storage = makeStorage()
  const p = createPractice(storage)
  const [first, next] = p.state.catalog.sets
  p.begin(first)
  p.finish()
  const history = p.state.session.results
  p.begin(first)
  const active = p.state.session.active
  active.flags[active.items[0].id] = true
  p.save('session')
  assert.equal(p.begin(next), false)
  assert.equal(p.begin(next, undefined, 'stale'), false)
  assert.equal(p.begin({ ...first, limit: 1 }, undefined, active.id), false)
  assert.equal(p.begin({ ...next, ids: ['missing'] }, undefined, active.id), false)
  const write = storage.setItem
  storage.setItem = () => { throw Error('quota') }
  assert.equal(p.begin(next, undefined, active.id), false)
  assert.equal(p.state.session.active, active)
  assert.deepEqual(createPractice(storage).state.session.active, active)
  storage.setItem = write
  assert.equal(p.begin(next, undefined, active.id), true)
  const session = createPractice(storage).state.session
  assert.deepEqual(session.results, history)
  assert.equal(session.active.set.id, next.id)
  assert.deepEqual(session.active.flags, {})
  assert.deepEqual(session.active.answers, {})
  p.state.session.active.deadline = Date.now() - 1
  assert.equal(p.begin(first, undefined, session.active.id), false)
  assert.equal(p.checkDeadline(), session.active.id)
})

test('Lao calendar titles use UTC months and exam dates use local time', () => {
  const full = 'ມັງກອນ ກຸມພາ ມີນາ ເມສາ ພຶດສະພາ ມິຖຸນາ ກໍລະກົດ ສິງຫາ ກັນຍາ ຕຸລາ ພະຈິກ ທັນວາ'.split(' ')
  const short = 'ມ.ກ. ກ.ພ. ມ.ນ. ມ.ສ. ພ.ພ. ມ.ຖ. ກ.ລ. ສ.ຫ. ກ.ຍ. ຕ.ລ. ພ.ຈ. ທ.ວ.'.split(' ')
  for (let month = 0; month < 12; month++) {
    assert.equal(calendarTitle(Date.UTC(2026, month, 1), 'lo'), full[month] + ' 2026')
    assert.equal(shortDate(Date.UTC(2026, month, 1), 'lo', { utc: true, year: false }), '1 ' + short[month])
    assert.equal(examDate(new Date(2026, month, 1).getTime(), 'lo'), '1 ' + short[month] + ' 2026')
    assert.ok(dateTime(new Date(2026, month, 1), 'lo').startsWith('1 ' + short[month] + ' 2026 · '))
  }
})

test('exam dates use the Gregorian year in all languages', () => {
  const at = new Date(2026, 11, 24).getTime()
  for (const lang of ['lo', 'en', 'th']) assert.match(examDate(at, lang), /2026/)
})

test('study dates use the selected language without the year or a time zone shift', () => {
  for (const [lang, expected] of [['lo', '1 ມ.ກ.'], ['th', '1 ม.ค.'], ['en', '1 Jan']]) {
    assert.equal(shortDate(Date.UTC(2027, 0, 1), lang, { utc: true, year: false }), expected)
  }
})
