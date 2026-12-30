import test from 'node:test'
import assert from 'node:assert/strict'
import { advance } from '../src/features/placement/adaptive.js'
import { checks } from '../src/core/storageBackup.js'
import { createPractice } from '../src/core/practice.js'
import { placementBank } from '../src/features/placement/placementBank.js'
import { validQuestion } from '../src/core/storageBackup.js'

test('24 additional placement items cover each level and skill with usable keys and Lao feedback',()=>{
  assert.equal(new Set(placementBank.map(q => q.level + q.skill)).size,24)
  for (const q of placementBank) {
    assert.ok(validQuestion(q,true))
    assert.match(q.explanationLo,/[ກ-ໝ]/)
    if (q.skill==='Reading') assert.ok(q.passage)
  }
})

test('adaptive placement changes level by round, covers four skills, and restores every step', () => {
  for (const right of [true,false]) {
    let a = advance()
    for (let i=0; i<16; i++) {
      const q = a.items[i]
      a.choice = q.options.find(o => (o === q.key[0]) === right)
      assert.ok(checks.adaptive(a))
      a = advance(JSON.parse(JSON.stringify(a)))
    }
    assert.ok(checks.adaptive(a))
    assert.equal(a.level, right ? 'C2' : 'A1')
    assert.equal(new Set(a.items.map(q => q.skill)).size, 4)
    assert.equal(new Set(a.items.map(q => q.id)).size, 16)
  }
})
test('practice has no time limit and simulation counts exits without changing the source set', () => {
  const data = new Map()
  const p = createPractice({getItem:k => data.get(k) ?? null, setItem:(k,v)=>data.set(k,v)})
  const set = {...p.state.catalog.sets[0], log:false, limit:0}
  assert.ok(p.begin(set, undefined, undefined, 'practice'))
  assert.equal(p.state.session.active.deadline, Number.MAX_SAFE_INTEGER)
  p.finish()
  assert.ok(p.begin(set, undefined, undefined, 'simulation'))
  assert.equal(p.state.session.active.set.log, true)
  assert.equal(set.log,false)
})
