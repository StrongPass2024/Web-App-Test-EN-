export const wordGoal = 10
const laoMonths = [
  'ມັງກອນ', 'ກຸມພາ', 'ມີນາ', 'ເມສາ', 'ພຶດສະພາ', 'ມິຖຸນາ',
  'ກໍລະກົດ', 'ສິງຫາ', 'ກັນຍາ', 'ຕຸລາ', 'ພະຈິກ', 'ທັນວາ',
]
export function calendarTitle(start, lang) {
  if (lang === 'lo') {
    const date = new Date(start)
    return `${laoMonths[date.getUTCMonth()]} ${date.getUTCFullYear()}`
  }
  return new Intl.DateTimeFormat(lang, {
    month: 'long', year: 'numeric', calendar: 'gregory', timeZone: 'UTC',
  }).format(start)
}

export function calendarMonth(today, offset = 0) {
  const current = new Date(today * 86400000)
  const year = current.getUTCFullYear(), month = current.getUTCMonth() + offset
  const start = Date.UTC(year, month, 1)
  const length = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const blanks = (new Date(start).getUTCDay() + 6) % 7
  return { start, days: [...Array(blanks).fill(null), ...Array.from({ length }, (_, i) => start / 86400000 + i)] }
}
export function studyDay(now = new Date()) {
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000
}

// Older records retain only the last review per word. Preserve the counts still available.
export function previousDays(words, results) {
  const days = {}
  for (const { last } of Object.values(words)) {
    if (Number.isInteger(last)) days[last] = (days[last] || 0) + 1
  }
  for (const result of results) days[studyDay(new Date(result.at))] ??= 0
  return days
}

export function streak(daily, today = studyDay()) {
  let day = daily[today] === undefined ? today - 1 : today
  let count = 0
  while (daily[day--] !== undefined) count++
  return count
}

export function skillSummary(state) {
  const totals = {}
  for (const skill of ['Grammar', 'Vocabulary', 'Reading', 'Listening', 'Writing', 'Speaking']) {
    totals[skill] = { skill, correct: 0, total: 0, ...state.scores[skill] }
  }
  function writing(id) {
    totals.Writing.total += 4
    totals.Writing.correct += state.rubrics[id]?.length || 0
  }
  for (const [id, draft] of Object.entries(state.drafts)) if (draft.trim() && state.rubrics[id]) writing(id)
  for (const r of state.session.results) {
    for (const { q, ok } of r.rows) {
      if (q.type === 'writing') writing(r.id + '-' + q.id)
      else if (totals[q.skill]) {
        totals[q.skill].total++
        totals[q.skill].correct += Number(ok)
      }
    }
  }
  return Object.values(totals).map(item => ({
    ...item, percent: item.total ? Math.round(100 * item.correct / item.total) : null,
  }))
}

export function weekSummary(results,today=studyDay()) {
  const bySkill=new Map(), misses=new Map(), missedQuestions=new Map()
  for(const r of results){
    const age=today-studyDay(new Date(r.at))
    if (age<0 || age>=14) continue
    for(const {q,ok} of r.rows){
      if(ok===null) continue
      if(!bySkill.has(q.skill)) bySkill.set(q.skill,[{hits:0,n:0},{hits:0,n:0}])
      const sample=bySkill.get(q.skill)[Number(age>=7)]
      sample.n++
      sample.hits+=Number(ok)
      if(age<7 && !ok){
        const key=q.lessonId || q.id
        misses.set(key,(misses.get(key)||0)+1)
        if (!missedQuestions.has(key)) missedQuestions.set(key,q)
      }
    }
  }
  const changes=[...bySkill].map(([skill,[recent,prior]])=>({
    skill,...recent,delta:recent.n && prior.n ? Math.round(100*(recent.hits/recent.n-prior.hits/prior.n)):null,
  })).filter(s=>s.n>0)
  const repeated=[...misses].filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1])
  return {changes,repeated,missedQuestions}
}
