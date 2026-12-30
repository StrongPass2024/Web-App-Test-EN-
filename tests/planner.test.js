import test from 'node:test'
import assert from 'node:assert/strict'
import { plan,budgets } from '../src/features/progress/planner.js'
import { createPractice } from '../src/core/practice.js'
test('study plans respect time budgets, due dates, real mistakes and session scores', () => {
  const {state} = createPractice({getItem:()=>null})
  state.level = 'B1'
  state.preferences.examDate = '2026-12-25'
  const day = Date.parse('2026-12-24') / 86400000
  state.session.results = [{level:'B1',score:1,rows:Array.from({length:8},(_,i)=>({q:{id:'q'+i,lessonId:'g-be',skill:'Grammar'},ok:i===0}))}]
  for (const minutes of budgets) {
    state.preferences.minutes = minutes
    const p = plan(state,day)
    assert.equal(p.week.length,7)
    assert.equal(p.level,'A2')
    assert.equal(p.week[0].reason,'missed')
    assert.equal(p.week[0].review,'mistakes')
    assert.ok(p.week.every(d=>d.lessonMinutes+d.reviewMinutes===minutes))
  }
  state.session.results[0].score = 8
  state.session.results[0].rows.forEach(row=>row.ok=true)
  assert.equal(plan(state,day).level,'B2')
})
