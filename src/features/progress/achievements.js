import { studyDay } from './progress.js'
import { course } from '../../content/curriculum.js'
import { levels } from '../../core/standards.js'

export function achievements(state, today = studyDay()) {
  const map = levels.map(level => {
    const lessons = course.filter(l => l.level === level)
    const completed = lessons.filter(l => state.learning[l.id]?.completed)
    return { level, total: lessons.length, count: completed.length,
      next: lessons.find(l => !state.learning[l.id]?.completed)?.id }
  })
  const weekStart = today - (new Date(today*86400000).getUTCDay()+6)%7
  const days = Object.keys(state.daily).map(Number).filter(d => d <= today)
  const thisWeek = days.filter(d => d >= weekStart).length
  const done = map.reduce((n,l)=>n+l.count,0)
  const words = Object.values(state.words).filter(w => w.last !== undefined).length
  const xp = done * 20 + days.length * 5 + words * 2
  return {stages:map, xp, level: Math.floor(xp/100)+1, thisWeek, done, words, active:state.daily[today] !== undefined,
    todayWords:state.daily[today] || 0, complete: done === course.length, days:days.length}
}
