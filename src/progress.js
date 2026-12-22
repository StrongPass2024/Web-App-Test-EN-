export const wordGoal = 10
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
