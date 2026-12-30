import test from 'node:test'
import assert from 'node:assert/strict'
import { achievements } from '../src/features/progress/achievements.js'
import {course} from '../src/content/curriculum.js'
test('XP counts distinct study days, completed lessons and practised words, certificate requires entire course',()=>{
  const state = {daily:{3:1,4:2,5:0,6:1,7:2},learning:{},words:{new:{saved:true},old:{last:6}}}
  const a = achievements(state,7)
  assert.equal(a.thisWeek,4)
  assert.equal(a.xp,27)
  assert.equal(a.complete,false)
  for (const lesson of course) state.learning[lesson.id]={completed:true}
  assert.equal(achievements(state,7).complete,true)
  assert.equal(achievements(state,7).xp,27+20*course.length)
})
