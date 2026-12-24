import { shuffle } from './practice.js'
import { studyDay } from './progress.js'
import { translations } from './glossary.js'
export { studyDay }

export const wordCount = 7298
const intervals = [1, 3, 7, 14, 30, 60]

export function wordStats(records, day = studyDay()) {
  const all = Object.values(records)
  return {
    saved: all.filter(r => r.saved).length,
    today: all.filter(r => r.last === day).length,
    due: all.filter(r => r.due <= day).length,
  }
}

export function markWord(record, correct, day = studyDay()) {
  // Extra practice counts toward today's goal without skipping future reviews.
  if (correct && record?.due > day) return { ...record, last: day }
  const stage = correct ? Math.min(intervals.length, (record?.stage || 0) + 1) : 0
  return { ...record, ...(!correct && { misses: (record?.misses || 0) + 1 }), stage, last: day, due: day + (intervals[stage - 1] || 0) }
}

export function selectWords(words, records, { query, level, topic, mode }, day = studyDay()) {
  const term = query.toLowerCase().trim()
  const list = words.filter(w => (!level || w.level === level) && (!topic || w.topic === topic)
    && (mode !== 'saved' || records[w.id]?.saved)
    && (mode !== 'due' || records[w.id]?.due <= day)
    && (mode !== 'missed' || records[w.id]?.misses >= 2)
    && (!term || w.word.toLowerCase().includes(term) || w.phrases.some(p => p.toLowerCase().includes(term))
      || translations.get(w.word)?.some(g => g.lo.includes(term) || g.th.includes(term))))
  if (mode === 'missed') list.sort((a,b) => records[b.id].misses - records[a.id].misses)
  if (term) {
    const rank = w => w.word.toLowerCase() === term ? 0 : w.word.toLowerCase().startsWith(term) ? 1 : 2
    list.sort((a, b) => rank(a) - rank(b))
  }
  return list
}

export function practiceDeck(list, records, day = studyDay()) {
  const due = list.filter(w => records[w.id]?.due <= day)
  const fresh = list.filter(w => records[w.id]?.due == null)
  const pool = [...shuffle(due), ...shuffle(fresh)]
  return (pool.length ? pool : shuffle(list)).slice(0, 10)
}

export function choicesFor(target, words) {
  const alternatives = words.filter(w => w.level === target.level && w.id !== target.id
    && w.meanings[0] !== target.meanings[0] && !target.synonyms.includes(w.word)
    && !w.synonyms.includes(target.word))
  return shuffle([target.word, ...shuffle(alternatives).slice(0, 3).map(w => w.word)])
}

export function spellingMatches(word, answer) {
  const clean = s => s.trim().toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ')
  return [word, ...word.split('/')].some(w => clean(w) === clean(answer))
}
