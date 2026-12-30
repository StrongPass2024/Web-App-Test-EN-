import { shuffle } from '../../core/practice.js'
import { studyDay } from '../progress/progress.js'
import { glossesFor, lemma, normalizeTerm, dictionary } from './glossary.js'
export { studyDay }

export const wordCount = 7298
export const supplementalCount = 92
// Format for display only. Revisions and saved quizzes reference the original strings.
const parts = { n: 'Noun', adj: 'Adjective', v: 'Verb', adv: 'Adverb', prep: 'Preposition',
  pron: 'Pronoun', conj: 'Conjunction', det: 'Determiner', num: 'Number', int: 'Interjection', phr: 'Phrase' }

export function formatMeaning(original) {
  const [, part, meaning] = original.trim().match(/^(?:([a-z]+)\.\s+)?(.*)$/s)
  const label = part ? (parts[part] || part) + ' · ' : ''
  const text = meaning.replace(/[.!?]+$/, '').replace(/[a-zA-Z]/, c => c.toUpperCase())
  return label + text + '.'
}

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
  const retention=Number.isInteger(record?.last) && day-record.last>=7?{retained:correct,recalledAt:day}:{}
  const stage = correct ? Math.min(intervals.length, (record?.stage || 0) + 1) : 0
  return { ...record,...retention, ...(!correct && { misses: (record?.misses || 0) + 1 }), stage, last: day, due: day + (intervals[stage - 1] || 0) }
}

function near(a,b) {
  if (a.length < 3 || Math.abs(a.length-b.length)>1) return false
  let i=0
  while (i < a.length && a[i]===b[i]) i++
  if (a.length!==b.length) return a.slice(i+Number(a.length>b.length))===b.slice(i+Number(b.length>a.length))
  return a.slice(i+1)===b.slice(i+1) || (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2))
}

const aliases = {book:['ປື້ມ','ຫນັງສື','จองล่วงหน้า'],cat:['เหมียว','น้องแมว'],apple:['แอปเปิ้ล'],library:['ຫໍສະຫມຸດ']}
const alphabetical = new Intl.Collator('en', { sensitivity: 'base' })
export function selectWords(words, records, { query='', level, topic, mode, letter='', revisions=[] }, day = studyDay()) {
  const term = normalizeTerm(query)
  const prefix = letter.toLowerCase()
  const {list,index} = dictionary(words)
  const root = lemma(term.replace(/^as /,''),index)
  const custom = new Map()
  const seen=new Set()
  for(const r of revisions){
    const key=JSON.stringify([r.word,r.lang,r.original])
    if (r.status!=='published' || r.field!=='meanings' || seen.has(key)) continue
    if (!list.some(w=>w.id===r.word && w.meanings.includes(r.original)))continue
    seen.add(key)
    custom.set(r.word,[...(custom.get(r.word)||[]),normalizeTerm(r.value)])
  }
  const ranks = [[],[],[],[],[]]
  for (const w of list) {
    const name = w.word.toLowerCase()
    if (prefix && !name.startsWith(prefix) || level && w.level!==level || topic && w.topic!==topic ||
        mode==='saved' && !records[w.id]?.saved || mode==='due' && !(records[w.id]?.due<=day) ||
        mode==='missed' && !(records[w.id]?.misses>=2)) continue
    if (!term || name===term) { ranks[0].push(w); continue }
    const terms = glossesFor(name).flatMap(g=>[g.text || '',...g.lo.split(' / '),...g.th.split(' / ')])
      .concat(Object.hasOwn(aliases,name) ? aliases[name] : []).map(normalizeTerm)
    if (custom.has(w.id)) terms.push(...custom.get(w.id))
    if (name===root || terms.includes(term)) ranks[1].push(w)
    else if (name.startsWith(term)) ranks[2].push(w)
    else if (name.includes(term) || w.phrases.some(p=>p.toLowerCase().includes(term)) || terms.some(v=>v.includes(term))) ranks[3].push(w)
    else if (near(term,name) || terms.some(v=>near(term,v))) ranks[4].push(w)
  }
  if (mode==='missed') for (const group of ranks) group.sort((a,b)=> records[b.id].misses-records[a.id].misses)
  else if (!term) return ranks[0].sort((a,b) => alphabetical.compare(a.word,b.word))
  const results = ranks.slice(0,4).flat()
  return results.length ? results : ranks[4]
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
