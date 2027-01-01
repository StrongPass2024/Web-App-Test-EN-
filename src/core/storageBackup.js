import { levels, skills } from './standards.js'
import { placement } from '../features/placement/placementTest.js'
import { writingBank } from '../content/writing.js'
import { wordsOf } from '../features/audio/speechPractice.js'
import { examSkills, testQuestions } from '../features/exams/mockExams.js'

const array = Array.isArray
const object = v => !!v && typeof v === 'object' && !array(v)
const string = v => typeof v === 'string'
const text = v => string(v) && !!v.trim()
const bool = v => typeof v === 'boolean'
const int = (v, min = 0, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(v) && v >= min && v <= max
const id = v => text(v) && /^[\w-]+$/.test(v) && !Object.hasOwn(Object.prototype, v) && v !== 'prototype'
const unique = a => array(a) && new Set(a).size === a.length
const list = (a, valid) => array(a) && a.every(valid) && unique(a.map(v => v.id))
const map = (v, valid, validKey = id) => object(v) && Object.entries(v).every(([k, value]) => validKey(k) && valid(value, k))
// "prototype" is an actual C1 headword. Accept it only as a dictionary ID.
const wordId = k => k === 'prototype' || id(k)
const optional = v => v === undefined || string(v)
const dayKey = day => /^\d+$/.test(day) && int(+day, 0, 100000000)
const scheduled = w => int(w.stage, 0, 6) && int(w.last) && int(w.due) &&
  (w.misses === undefined || int(w.misses)) && (w.recalledAt === undefined || int(w.recalledAt) && bool(w.retained))

export function validQuestion(q, snapshot = false) {
  if (!object(q) || !id(q.id) || !levels.includes(q.level) || !text(q.prompt) ||
    !optional(q.passage) || !optional(q.explanationLo) || !optional(q.th) ||
    (q.lessonId !== undefined && !id(q.lessonId)) || !unique(q.key) || !unique(q.options)) return false
  if (q.type === 'writing') return q.skill === 'Writing' && !q.key.length && !q.options.length &&
    (text(q.sample) || (snapshot && q.sample === undefined && writingBank.some(w => w.id === q.id && w.lessonId === q.lessonId)))
  if (q.type === 'speaking') return q.skill === 'Speaking' && !q.options.length && wordsOf(q.prompt).length > 0 &&
    q.key.length === 1 && q.key[0] === q.prompt && text(q.explanation)
  if (snapshot && q.skill === 'Listening' && !text(q.passage)) return false
  if (!skills.includes(q.skill) || !text(q.explanation) || !q.key.length || !q.key.every(text)) return false
  if (q.type === 'fill') return !q.options.length
  return (q.type === 'single' ? q.key.length === 1 : q.type === 'multiple' && q.key.length >= 2)
    && q.options.length >= 2 && q.options.every(text) && q.key.every(k => q.options.includes(k))
}

function testSet(s, bank) {
  return object(s) && id(s.id) && text(s.title) && optional(s.en) && text(s.level) &&
    (examSkills.includes(s.skill) || s.skill === 'Mixed') &&
    int(s.minutes, 1, 240) && int(s.pass, 0, 100) && int(s.limit, 0, 100) && bool(s.shuffle) && bool(s.log) &&
    unique(s.ids) && s.ids.length > 0 && s.ids.every(k => bank.has(k)
      && (bank.get(k).skill !== 'Listening' || text(bank.get(k).passage))
      && (s.skill === 'Speaking') === (bank.get(k).type === 'speaking')
      && (s.skill === 'Writing') === (bank.get(k).type === 'writing'))
}

function catalog(v) {
  if (!object(v) || !list(v.questions, q => validQuestion(q))) return false
  const bank = new Map(v.questions.map(q => [q.id, q]))
  return list(v.sets, set => testSet(set, bank))
}

function answer(q, value) {
  if (!q) return false
  if (q.type === 'speaking') return value === '' || (object(value) && Object.keys(value).length === 1 &&
    (bool(value.self) || (array(value.matches) && value.matches.every(bool) && value.matches.length === wordsOf(q.prompt).length)))
  if (q.type === 'multiple') return value === '' || (unique(value) && value.every(v => q.options.includes(v)))
  return string(value) && (q.type !== 'single' || !value || q.options.includes(value))
}

function active(a) {
  if (!object(a) || !id(a.id) || !list(a.items, q => validQuestion(q, true)) ||
    !int(a.index, 0, a.items.length - 1) || !int(a.exits) || !int(a.deadline)) return false
  const bank = new Map(a.items.map(q => [q.id, q]))
  return (a.unsure===undefined || map(a.unsure,(flag,k)=>bank.has(k) && bool(flag))) &&
    testSet(a.set, bank) && a.set.ids.length === bank.size &&
    map(a.answers, (value, k) => answer(bank.get(k), value)) && map(a.flags, (flag, k) => bank.has(k) && bool(flag))
}

function result(r) {
  return object(r) && id(r.id) && id(r.setId) && text(r.title) && optional(r.en) && text(r.level) &&
    int(r.at, 0, 8640000000000000) && int(r.pass, 0, 100) && bool(r.timedOut) && (r.exits === null || int(r.exits)) &&
    array(r.rows) && r.rows.length > 0 && int(r.score, 0, r.rows.length) &&
    r.rows.every(row => object(row) && (row.unsure===undefined || bool(row.unsure)) && validQuestion(row.q, true) && answer(row.q, row.value) &&
      (row.q.type === 'writing' ? row.ok === null : bool(row.ok)) &&
      (row.q.type === 'writing') === (r.rows[0].q.type === 'writing')) &&
    unique(r.rows.map(row => row.q.id))
}

export const checks = {
  catalog,
  archive: v => list(v, a=>object(a) && id(a.id) && id(a.lesson) && text(a.body) && int(a.at,0,8640000000000000) && bool(a.saved)),
  revisions: v => list(v, a=>object(a) && id(a.id) && wordId(a.word) && ['th','lo'].includes(a.lang) &&
    ['draft','review','published'].includes(a.status) && text(a.value) && text(a.source) && text(a.rights) &&
    string(a.reviewer) && int(a.at,0,8640000000000000) && text(a.original) && ['meanings','examples'].includes(a.field)),
  session: v => object(v) && (v.active === null || active(v.active)) && list(v.results, result),
  adaptive: v => v === null || (object(v) && levels.includes(v.level) && array(v.answers) && v.answers.length <= 16 &&
    list(v.items, q => validQuestion(q, true) && q.type === 'single') && v.items.length === Math.min(16, v.answers.length + 1) &&
    v.answers.every((value,i) => v.items[i].options.includes(value)) &&
    (v.choice === null || v.items[v.answers.length]?.options.includes(v.choice))),
  placement: v => v === null || (object(v) && array(v.answers) && v.answers.length <= placement.length &&
    v.answers.every((a, i) => int(a, 0, placement[i].options.length - 1)) &&
    (v.choice === null || (v.answers.length < placement.length && int(v.choice, 0, placement[v.answers.length].options.length - 1)))),
  lang: v => ['lo', 'en', 'th'].includes(v),
  preferences: v => object(v) && int(v.wordGoal, 1, 100) && optional(v.goal) && (v.quiet===undefined || bool(v.quiet)) && optional(v.explain) && optional(v.purpose) &&
    (v.largeText===undefined || bool(v.largeText)) &&
    (v.accent === undefined || ['lavender', 'teal', 'indigo', 'coral'].includes(v.accent)) &&
    (v.dictationSpeed === undefined || [0.75, 1, 1.25].includes(v.dictationSpeed)) &&
    (v.ignorePunctuation === undefined || bool(v.ignorePunctuation)) &&
    (v.ordering===undefined || unique(v.ordering) && v.ordering.every(i=>int(i,0,2))) &&
    (v.rest===undefined || unique(v.rest) && v.rest.every(d=>int(d))) &&
    (v.order===undefined || map(v.order,id,k=>/^\d+$/.test(k))) &&
    (v.minutes === undefined || [5,10,15,30,60].includes(v.minutes)) &&
    optional(v.examDate) && (!v.examDate || (/^\d{4}-\d\d-\d\d$/.test(v.examDate) && Number.isFinite(Date.parse(v.examDate)))),
  dark: bool,
  notesLang: v => ['th', 'auto', 'lo', 'en'].includes(v),
  level: v => ['', ...levels].includes(v),
  voice: string,
  drafts: v => map(v, string),
  listening: v => map(v, bool),
  flashcards: v => map(v, w => object(w) && scheduled(w)),
  review: v => map(v, r => object(r) && int(r.rounds, 1) && int(r.total, 5 * r.rounds, 7 * r.rounds) &&
    int(r.correct, 0, r.total) && int(r.skipped, 0, r.total - r.correct) &&
    int(r.lastTotal, 5, 7) && int(r.lastScore, 0, r.lastTotal), dayKey),
  dictation: v => map(v, r => object(r) && int(r.attempts, 1) && int(r.correct, 0, r.attempts) &&
    int(r.total, 1) && int(r.matched, 0, r.total) && int(r.at, 0, 8640000000000000)),
  audioQuiz: v => map(v, a => object(a) && string(a.option) && bool(a.checked)),
  wordRound: v => v === null || (object(v) && bool(v.spelling) && string(v.value) &&
    (v.result === null || bool(v.result)) && list(v.deck, d => object(d) && wordId(d.id) && optional(d.response) && unique(d.options) && d.options.every(text)) &&
    int(v.deck.length,1,10) && int(v.index,0,v.deck.length) && unique(v.missed) && v.missed.every(k => v.deck.some(d => d.id === k))),
  spoken: v => map(v, bool),
  learning: v => map(v, l => object(l) && ['read', 'quiz', 'done'].includes(l.stage) && int(l.index) && bool(l.completed) && (l.section===undefined || int(l.section)) && (l.sentence===undefined || int(l.sentence,0,1000)) && optional(l.selected)),
  notes: v => list(v, n => object(n) && id(n.id) && string(n.title) && string(n.body) && string(n.tags) &&
      int(n.color, 0, 4) && bool(n.pinned) && bool(n.trashed) && (n.lessonId === null || id(n.lessonId)) &&
      int(n.updatedAt, 0, 8640000000000000) && list(n.tasks, task => object(task) && id(task.id) && string(task.text) && bool(task.done))),
  words: v => map(v, w => object(w) && (w.recalledAt===undefined || int(w.recalledAt) && bool(w.retained)) && (w.saved === undefined || bool(w.saved)) && (w.misses === undefined || int(w.misses)) &&
      (w.stage === undefined && w.last === undefined && w.due === undefined || int(w.stage, 0, 6) && int(w.last) && int(w.due)), wordId),
  rubrics: v => map(v, values => unique(values) && values.every(i => int(i, 0, 3))),
  daily: v => map(v, count => int(count), dayKey),
  scores: v => map(v, (s, skill) => [...skills, 'Speaking'].includes(skill) && object(s) && int(s.total, 1) && int(s.correct, 0, s.total)),
}
const keys = Object.keys(checks)
const validData = d => object(d) && Object.keys(d).length === keys.length &&
  keys.every(k => Object.hasOwn(d, k) && checks[k](d[k]))

export function backup(state) {
  return { format: 'folio-backup', version: 3, data: Object.fromEntries(keys.map(k => [k, state[k]])) }
}

export function shareTest(catalog, set) {
  return { format: 'folio-test', version: 1, data: {
    sets: [set], questions: testQuestions(catalog, set),
  } }
}

export function parseFile(source, testsOnly = false) {
  const file = JSON.parse(source, (key, value) => {
    if (['__proto__', 'constructor'].includes(key)) throw Error('Invalid key')
    return value
  })
  const d = file?.data
  // Only the word map may contain the literal property "prototype".
  const pending = [file]
  while (pending.length) {
    const record = pending.pop()
    if (!record || typeof record !== 'object') continue
    if (Object.hasOwn(record, 'prototype') && (testsOnly || record !== d?.words)) throw Error('Invalid key')
    for (const value of Object.values(record)) if (value && typeof value === 'object') pending.push(value)
  }
  if (object(d) && file?.format==='folio-backup' && [1,2].includes(file.version)) {
    if (!Object.hasOwn(d,'archive')) d.archive=[]
    if (!Object.hasOwn(d,'revisions')) d.revisions=[]
  }
  // Earlier v1–v3 exports predate these optional practice records.
  if (object(d) && file.format === 'folio-backup' && [1,2,3].includes(file.version)) {
    for (const key of ['review', 'dictation', 'flashcards']) if (!Object.hasOwn(d, key)) d[key] = {}
  }
  if (file?.format === 'folio-backup' && file.version === 1 && object(d)) {
    d.placement ??= null
    d.adaptive ??= null
    d.audioQuiz ??= {}
    d.wordRound ??= null
    d.preferences ??= { wordGoal: 10 }
  }
  const valid = testsOnly
    ? file?.version === 1 && file.format === 'folio-test' && catalog(d) && d.sets.length === 1 && d.sets[0].ids.length === d.questions.length
    : [1, 2, 3].includes(file?.version) && file.format === 'folio-backup' && validData(d)
  if (!valid) throw Error('Invalid Folio file')
  return d
}

// New IDs keep existing tests, snapshots and attempt limits independent.
export function mergeTest(current, incoming, makeId) {
  const ids = new Map(incoming.questions.map(q => [q.id, makeId()]))
  const questions = incoming.questions.map(q => ({ ...q, id: ids.get(q.id) }))
  const [set] = incoming.sets
  return {
    sets: [{ ...set, id: makeId(), ids: set.ids.map(k => ids.get(k)) }, ...current.sets],
    questions: [...current.questions, ...questions],
  }
}

export function resetProgress(state) {
  const bookmarks = Object.entries(state.words).filter(([, w]) => w.saved).map(([k]) => [k, { saved: true }])
  return { session: { active: null, results: [] }, placement: null, adaptive: null, learning: {}, listening: {}, spoken: {}, words: Object.fromEntries(bookmarks),
    wordRound: null, audioQuiz: {}, daily: {}, scores: {}, rubrics: {}, level: '',
    review: {}, dictation: {}, flashcards: {} }
}

// Count stable IDs. A changed item with an existing ID is an overlap, never a new record.
export function compareBackup(current,incoming) {
  const groups = data => ({
    notes:data.notes, archive:data.archive, revisions:data.revisions, results:data.session.results,
    lessons:Object.keys(data.learning), words:Object.keys(data.words), drafts:Object.keys(data.drafts),
    review:Object.keys(data.review), dictation:Object.keys(data.dictation), flashcards:Object.keys(data.flashcards),
    questions:data.catalog.questions, sets:data.catalog.sets,
  })
  const old = groups(current)
  const key = v => v.id ?? v
  return Object.entries(groups(incoming)).map(([name,list])=>{
    const ids = new Set(old[name].map(key))
    const overlap = list.filter(v=>ids.has(key(v))).length
    return {name,current:ids.size,incoming:list.length,added:list.length-overlap,overlap,removed:ids.size-overlap}
  })
}

// Keep account settings, existing IDs and active attempts. Only import independent additions.
export function mergeGuest(account,guest) {
  const union = (a,b)=>[...new Map([...b,...a].map(item=>[item.id,item])).values()]
  const next = {...account}
  for (const key of ['learning','drafts','words','spoken','listening','audioQuiz','rubrics','daily','review','dictation','flashcards']) {
    next[key]={...guest[key],...account[key]}
  }
  for (const key of ['notes','archive','revisions']) next[key]=union(account[key],guest[key])
  next.revisions.sort((a,b)=>b.at-a.at)
  next.archive.sort((a,b)=>b.at-a.at)
  next.session={active:account.session.active || guest.session.active,
    results:union(account.session.results,guest.session.results).sort((a,b)=>b.at-a.at)}
  return parseFile(JSON.stringify(backup(next)))
}
