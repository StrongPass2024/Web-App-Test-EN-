import { levels, skills } from './practice.js'
import { writingBank } from './writing.js'
import { wordsOf } from './speechPractice.js'
import { examSkills, testQuestions } from './mockExams.js'

const keys = ['catalog', 'session', 'learning', 'drafts', 'notes', 'words', 'listening',
  'lang', 'dark', 'notesLang', 'level', 'voice', 'spoken', 'rubrics', 'daily', 'scores']
const array = Array.isArray
const object = v => !!v && typeof v === 'object' && !array(v)
const string = v => typeof v === 'string'
const text = v => string(v) && !!v.trim()
const bool = v => typeof v === 'boolean'
const int = (v, min = 0, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(v) && v >= min && v <= max
const id = v => text(v) && /^[\w-]+$/.test(v) && !Object.hasOwn(Object.prototype, v) && v !== 'prototype'
const unique = a => array(a) && new Set(a).size === a.length
const list = (a, valid) => array(a) && a.every(valid) && unique(a.map(v => v.id))
const map = (v, valid) => object(v) && Object.entries(v).every(([k, value]) => id(k) && valid(value, k))
const optional = v => v === undefined || string(v)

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
  return testSet(a.set, bank) && a.set.ids.length === bank.size &&
    map(a.answers, (value, k) => answer(bank.get(k), value)) && map(a.flags, (flag, k) => bank.has(k) && bool(flag))
}

function result(r) {
  return object(r) && id(r.id) && id(r.setId) && text(r.title) && optional(r.en) && text(r.level) &&
    int(r.at, 0, 8640000000000000) && int(r.pass, 0, 100) && bool(r.timedOut) && (r.exits === null || int(r.exits)) &&
    array(r.rows) && r.rows.length > 0 && int(r.score, 0, r.rows.length) &&
    r.rows.every(row => object(row) && validQuestion(row.q, true) && answer(row.q, row.value) &&
      (row.q.type === 'writing' ? row.ok === null : bool(row.ok)) &&
      (row.q.type === 'writing') === (r.rows[0].q.type === 'writing')) &&
    unique(r.rows.map(row => row.q.id))
}

function validData(d) {
  return object(d) && Object.keys(d).length === keys.length && keys.every(k => Object.hasOwn(d, k)) &&
    catalog(d.catalog) && object(d.session) && (d.session.active === null || active(d.session.active)) &&
    list(d.session.results, result) && ['lo', 'en'].includes(d.lang) && bool(d.dark) &&
    ['th', 'auto', 'lo', 'en'].includes(d.notesLang) && string(d.voice) && ['', ...levels].includes(d.level) &&
    map(d.drafts, string) && map(d.listening, bool) && map(d.spoken, bool) &&
    map(d.learning, l => object(l) && ['read', 'quiz', 'done'].includes(l.stage) && int(l.index) && bool(l.completed)) &&
    list(d.notes, n => object(n) && id(n.id) && string(n.title) && string(n.body) && string(n.tags) &&
      int(n.color, 0, 4) && bool(n.pinned) && bool(n.trashed) && (n.lessonId === null || id(n.lessonId)) &&
      int(n.updatedAt, 0, 8640000000000000) && list(n.tasks, task => object(task) && id(task.id) && string(task.text) && bool(task.done))) &&
    map(d.words, w => object(w) && (w.saved === undefined || bool(w.saved)) &&
      (w.stage === undefined && w.last === undefined && w.due === undefined || int(w.stage, 0, 6) && int(w.last) && int(w.due))) &&
    map(d.rubrics, checks => unique(checks) && checks.every(i => int(i, 0, 3))) &&
    map(d.daily, (count, day) => int(count) && /^\d+$/.test(day) && int(+day, 0, 100000000)) &&
    map(d.scores, (s, skill) => [...skills, 'Speaking'].includes(skill) && object(s) && int(s.total, 1) && int(s.correct, 0, s.total))
}

export function backup(state) {
  return { format: 'folio-backup', version: 1, data: Object.fromEntries(keys.map(k => [k, state[k]])) }
}

export function shareTest(catalog, set) {
  return { format: 'folio-test', version: 1, data: {
    sets: [set], questions: testQuestions(catalog, set),
  } }
}

export function parseFile(source, testsOnly = false) {
  const file = JSON.parse(source, (key, value) => {
    if (['__proto__', 'constructor', 'prototype'].includes(key)) throw Error('Invalid key')
    return value
  })
  const d = file?.data
  const valid = file?.version === 1 && (testsOnly
    ? file.format === 'folio-test' && catalog(d) && d.sets.length === 1 && d.sets[0].ids.length === d.questions.length
    : file.format === 'folio-backup' && validData(d))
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
  return { session: { active: null, results: [] }, learning: {}, listening: {}, spoken: {}, words: Object.fromEntries(bookmarks),
    daily: {}, scores: {}, rubrics: {}, level: '' }
}
