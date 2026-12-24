import { course, missedQuestions } from './curriculum.js'
import { levels } from './standards.js'
import { skillSummary, studyDay } from './progress.js'

export const budgets = [5,10,15,30,60]
export function plan(state, today = studyDay()) {
  const { minutes = 10, examDate } = state.preferences
  const countdown = examDate ? Date.parse(examDate) / 86400000 - today : null
  const graded = state.session.results.filter(r => r.rows[0].q.type !== 'writing' && levels.includes(r.level))
  const latest = graded[0]
  const base = state.level || latest?.level || 'A1'
  const recent = graded.filter(r => r.level === base).slice(0, 3)
  const total = recent.reduce((n,r) => n + r.rows.length, 0)
  const ratio = recent.reduce((n,r) => n + r.score, 0) / total
  const shift = total < 6 ? 0 : ratio >= 0.85 ? 1 : ratio < 0.5 ? -1 : 0
  const level = levels[Math.max(0,Math.min(5,levels.indexOf(base)+shift))]
  const weak = skillSummary(state).filter(s => s.total && s.skill !== 'Writing' && s.percent < 100)
    .sort((a,b) => a.percent-b.percent)[0]
  const missed = missedQuestions(state.session.results)
  const due = Object.values(state.words).filter(v => v.due <= today).length
  const inProgress = course.filter(l => state.learning[l.id] && !state.learning[l.id].completed)
  const targeted = missed.map(row => course.find(l => l.id === row.q.lessonId)).filter(Boolean)
  const candidates = course.filter(l => l.level === level && !state.learning[l.id]?.completed)
  const preferred = candidates.filter(l => l.track === (weak?.skill === 'Grammar' ? 'grammar' : 'reading'))
  const list = [...new Set([...inProgress,...targeted,...(weak ? preferred : []),...candidates,...course.filter(l => l.level === level)])]
  const practice = {Speaking:'speak', Listening:'listen', Reading:'path/reading', Grammar:'grammar', Vocabulary:'words'}
  const week = list.slice(0,7).map((lesson,i) => {
    const reason = inProgress.includes(lesson) ? 'resume' : targeted.includes(lesson) ? 'missed'
      : weak && preferred.includes(lesson) && ['Reading','Grammar','Vocabulary'].includes(weak.skill) ? 'weak' : 'level'
    const review = countdown !== null && countdown >= i && countdown-i <= 2 && missed.length ? 'mistakes'
      : due && i === 0 ? 'words/due' : practice[weak?.skill] || 'cards/' + lesson.id
    const lessonMinutes = Math.min(lesson.minutes, minutes)
    return {day:today+i, lesson, reason, review, lessonMinutes, reviewMinutes:minutes-lessonMinutes}
  })
  return { week, level, weak, due, countdown, missed:missed.length }
}
