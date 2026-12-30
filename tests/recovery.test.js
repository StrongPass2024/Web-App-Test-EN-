import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPractice } from '../src/core/practice.js'
import { backup, parseFile, resetProgress } from '../src/core/storageBackup.js'

function setup() {
  const data = new Map()
  const storage = {
    getItem: k => data.get(k) ?? null,
    setItem(k, v) {
      if (storage.full) throw Error('quota')
      data.set(k, v)
    },
    removeItem: k => data.delete(k),
  }
  return { data, storage, open: () => createPractice(storage) }
}
test('placement and lesson choices survive refresh, reset and v1 backup import', () => {
  const { open } = setup()
  const p = open()
  const placement = { answers: [1, 2], choice: 0 }
  const learning = { 'g-be': { stage: 'quiz', index: 0, completed: false, selected: 'is' } }
  assert.ok(p.commit({ placement, learning }))
  assert.deepEqual(open().state.placement, placement)
  assert.deepEqual(open().state.learning, learning)
  const file = backup(p.state)
  assert.deepEqual(parseFile(JSON.stringify(file)).placement, placement)
  file.data.placement = { answers: [], choice: 4 }
  assert.throws(() => parseFile(JSON.stringify(file)))
  delete file.data.placement
  file.version = 1
  assert.equal(parseFile(JSON.stringify(file)).placement, null)
  assert.ok(p.commit(resetProgress(p.state)))
  assert.equal(open().state.placement, null)
})
test('quota errors keep the latest answer and result in memory until retry', () => {
  const { open, storage } = setup()
  const p = open()
  storage.full = true
  assert.equal(p.begin(p.state.catalog.sets[0]), false)
  storage.full = false
  assert.ok(p.begin(p.state.catalog.sets[0]))
  const a = p.state.session.active
  const q = a.items[0]
  a.answers[q.id] = q.type === 'multiple' ? q.key : q.key[0]
  storage.full = true
  assert.equal(p.save('session'), false)
  p.finish()
  assert.equal(p.state.storageIssue, true)
  assert.equal(open().state.session.active.id, a.id)
  storage.full = false
  assert.ok(p.retry())
  assert.equal(open().state.session.results[0].score, 1)
  assert.equal(p.state.storageIssue, false)
})
test('an old tab cannot overwrite another attempt or newer notes', () => {
  const { open } = setup()
  const a = open(), b = open()
  assert.ok(a.begin(a.state.catalog.sets[0]))
  assert.equal(b.begin(b.state.catalog.sets[1]), false)
  assert.equal(open().state.session.active.id, a.state.session.active.id)
})
test('invalid local data is isolated without overwriting the original', () => {
  const { open, data } = setup()
  for (const raw of ['{', 'null', '{"results":[{}],"active":null}']) {
    data.set('folio-english-1:session', raw)
    const p = open()
    assert.equal(p.state.storageIssue, true)
    assert.deepEqual(p.state.session.results, [])
    assert.equal(p.begin(p.state.catalog.sets[0]), false)
    assert.ok(p.commit({ dark: true }))
    assert.equal(data.get('folio-english-1:session'), raw)
  }
})
