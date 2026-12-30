import { course, missedQuestions } from '../../content/curriculum.js'
import { levels } from '../../core/standards.js'
import { skillSummary, studyDay } from './progress.js'

export const budgets = [5,10,15,30,60]
export function plan(state, today = studyDay()) {
  const { minutes = 10, examDate, rest=[],order={},purpose } = state.preferences
  const last=Object.keys(state.daily).reduce((n,d)=>Math.max(n,Number(d)),-Infinity)
  const returning=Number.isFinite(last) && today-last>2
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
  const focus = candidates.filter(l=>purpose==='daily'?l.track!=='grammar' && !l.passage:purpose==='exam'?l.track==='grammar':false)
  const list = [...new Set([...targeted,...inProgress,...focus,...(weak ? preferred : []),...candidates,...course.filter(l => l.level === level)])]
  const practice = {Speaking:'speak', Listening:'listen', Reading:'path/reading', Grammar:'grammar', Vocabulary:'words'}
  const planned = list.slice(0,7)
  for (let i=0;i<planned.length;i++) {
    const wanted=course.find(l=>l.id===order[today+i])
    if (!wanted) continue
    const previous=planned.indexOf(wanted)
    if (previous>=0) planned[previous]=planned[i]
    planned[i]=wanted
  }
  const week = planned.slice(0,7).map((lesson,i) => {
    const reason = inProgress.includes(lesson) ? 'resume' : targeted.includes(lesson) ? 'missed'
      : weak && preferred.includes(lesson) && ['Reading','Grammar','Vocabulary'].includes(weak.skill) ? 'weak' : 'level'
    const review = countdown !== null && countdown >= i && countdown-i <= 2 && missed.length ? 'mistakes'
      : due && i === 0 ? 'words/due' : practice[weak?.skill] || 'cards/' + lesson.id
    const resting=rest.includes(today+i)
    const budget=returning && i===0?5:minutes
    const lessonMinutes = resting?0:Math.min(lesson.minutes,budget)
    return {day:today+i, lesson, rest:resting, reason, review, lessonMinutes, reviewMinutes:resting?0:budget-lessonMinutes}
  })
  return { week, returning, level, weak, due, countdown, missed:missed.length }
}
