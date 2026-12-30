import test from 'node:test'
import assert from 'node:assert/strict'
import { course, grammarBank, mocks, missedQuestions, searchLessons } from '../src/content/curriculum.js'
import { createPractice } from '../src/core/practice.js'
test('lesson search ranks titles first and accepts multilingual titles, level and example text', () => {
  assert.equal(searchLessons('   '), course)
  assert.equal(searchLessons('  PRESENT   simple ')[0].id, 'g-present-simple')
  for (const query of ['ຢູ່ຮ້ານກາເຟ', 'ที่ร้านกาแฟ', 'cafe', 'A1 café', 'hot chocolate']) {
    assert.equal(searchLessons(query)[0].id, 'at-the-cafe', query)
  }
  assert.deepEqual(searchLessons('b2'), course.filter(l => l.level === 'B2'))
  assert.deepEqual(searchLessons('no-such-lesson'), [])
})

test('each level tests six distinct grammar rules with new contexts as well as recall', () => {
  assert.equal(new Set(course.map((l) => l.id)).size, course.length)
  assert.equal(course.length, 108)
  assert.equal(mocks.length, 6)
  const storage = new Map()
  const p = createPractice({
    getItem: (k) => storage.get(k) ?? null,
    setItem: (k, v) => storage.set(k, v),
  })
  for (const mock of mocks) {
    assert.equal(mock.ids.length, 12)
    assert.equal(mock.ids.filter((id) => id.endsWith('-exam')).length, 6)
    assert.ok(p.begin(mock, grammarBank))
    for (const q of p.state.session.active.items) {
      assert.ok(q.options.includes(q.key[0]) && q.explanationLo && q.explanation)
      if (!q.level.startsWith("C")) assert.ok(q.th)
      assert.ok(course.some((l) => l.id === q.lessonId))
      p.state.session.active.answers[q.id] = q.key[0]
    }
    p.finish()
    assert.equal(p.state.session.results[0].score, 12)
  }
})
test('later correct attempts remove a question from the mistake notebook', () => {
  const q = { id: 'a' },
    other = { id: 'b' }
  assert.deepEqual(
    missedQuestions([
      { rows: [{ q, ok: true }] },
      {
        rows: [
          { q, ok: false },
          { q: other, ok: false },
        ],
      },
    ]),
    [{ q: other, ok: false }],
  )
})
