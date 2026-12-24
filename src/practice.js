import { studyDay, previousDays } from './progress.js'
import seed from '../questions.js'

const copy = value => JSON.parse(JSON.stringify(value))
const prefix = 'folio-english-1:'
export const skills = ['Grammar', 'Vocabulary', 'Reading', 'Listening']
export const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
export function examDate(at, lang) {
  return new Intl.DateTimeFormat(lang === 'lo' ? 'lo-LA' : 'en-GB', {
    calendar: 'gregory', day: 'numeric', month: 'short', year: 'numeric',
  }).format(at)
}
export const hasAnswer = value => Array.isArray(value) ? value.length > 0 : Boolean(String(value ?? '').trim())
const normalize = value => String(value).normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase()

export function isCorrect(question, value) {
  if (!hasAnswer(value)) return false
  if (question.type === 'speaking') {
    if (typeof value.self === 'boolean') return value.self
    return Array.isArray(value.matches) && value.matches.length > 0 &&
      value.matches.filter(Boolean).length >= value.matches.length * 0.8
  }
  if (question.type === 'fill') return question.key.some(key => normalize(key) === normalize(value))
  const answers = Array.isArray(value) ? value : [value]
  return answers.length === question.key.length && question.key.every(key => answers.includes(key))
}

export function shuffle(values) {
  const result = [...values]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function createPractice(storage, makeId = () => crypto.randomUUID()) {
  let storageIssue = false
  function read(key, fallback) {
    try {
      const raw = storage.getItem(prefix + key)
      return raw === null ? fallback : JSON.parse(raw)
    } catch { storageIssue = true; return fallback }
  }
  const state = {
    catalog: read('catalog', copy(seed)), session: read('session', { active: null, results: [] }),
    learning: read('learning', {}),
    drafts: read('drafts', {}),
    notes: read('notes', []),
    words: read('words', {}),
    listening: read('listening', {}),
    lang: read('lang', 'lo') === 'en' ? 'en' : 'lo', dark: read('dark', false), storageIssue,
    notesLang: read('notesLang', 'auto'),
    voice: read('voice', ''),
    spoken: read('spoken', {}),
    level: read('level', ''),
    rubrics: read('rubrics', {}),
    scores: read('scores', {}),
  }
  state.daily = read('daily', null) ?? previousDays(state.words, state.session.results)
  state.storageIssue = storageIssue

  // Stage validated imports first. Roll back earlier writes if localStorage runs out of room.
  function commit(changes) {
    const written = []
    try {
      const pending = Object.entries(changes).map(([key, value]) => ({
        name: prefix + key, before: storage.getItem(prefix + key), after: JSON.stringify(value),
      }))
      pending.sort((a, b) => (a.after.length - (a.before?.length || 0)) - (b.after.length - (b.before?.length || 0)))
      for (const item of pending) {
        if (item.after === item.before) continue
        storage.setItem(item.name, item.after)
        written.push(item)
      }
      Object.assign(state, changes)
      return true
    } catch {
      for (const { name, before } of written.reverse()) {
        try {
          if (before === null) storage.removeItem(name)
          else storage.setItem(name, before)
        } catch { state.storageIssue = true }
      }
      return false
    }
  }

  function activity(skill, correct, total = 1, word = false) {
    const day = studyDay()
    if (state.daily[day] === undefined || word) {
      state.daily[day] = word ? Object.values(state.words).filter(w => w.last === day).length : 0
      save('daily')
    }
    if (skill && total) {
      const score = state.scores[skill] ??= { correct: 0, total: 0 }
      score.correct += correct
      score.total += total
      save('scores')
    }
  }
  function save(key) {
    try { storage.setItem(prefix + key, JSON.stringify(state[key])) }
    catch { state.storageIssue = true }
  }
  const t = (lo, en) => state.lang === 'lo' ? lo : en
  const skillName = skill => t(({ Grammar: 'ໄວຍາກອນ', Vocabulary: 'ຄຳສັບ', Reading: 'ການອ່ານ', Listening: 'ການຟັງ', Writing: 'ການຂຽນ', Speaking: 'ການເວົ້າ', Mixed: 'ຫຼາຍທັກສະ' })[skill], skill)
  function laoTitle(set) {
    const original = seed.sets.find(item => item.id === (set.setId || set.id))
    return original && original.legacyTitle === set.title ? original.title : set.title
  }
  const title = set => state.lang === 'en' && set.en ? set.en : laoTitle(set)
  function explanation(q) {
    if (state.lang === 'en') return q.explanation || q.explanationLo
    const original = seed.questions.find(item => item.id === q.id)
    return q.explanationLo || (original?.explanation === q.explanation ? original?.explanationLo : '') || q.explanation
  }
  const attempts = id => state.session.results.filter(r => r.setId === id).length
  function begin(set, bank = state.catalog.questions, replaceId) {
    const current = state.session.active
    if (current?.id !== replaceId || (current && Date.now() >= current.deadline) ||
        (set.limit && attempts(set.id) >= set.limit)) return false
    const selected = set.ids.map(id => bank.find(q => q.id === id))
    if (!selected.length || selected.some(q => !q)) return false
    const items = copy(selected)
    for (const q of items) q.options = shuffle(q.options)
    const active = { id: makeId(), set: copy(set), items: set.shuffle ? shuffle(items) : items,
      index: 0, answers: {}, flags: {}, deadline: Date.now() + set.minutes * 60000, exits: 0 }
    // Replace only the confirmed attempt, in one write. Keep the original if storage is full.
    if (current) return commit({ session: { ...state.session, active } })
    state.session.active = active
    save('session')
    return true
  }
  function finish(timedOut = false) {
    const a = state.session.active
    if (!a) return
    const rows = a.items.map(q => ({ q, value: a.answers[q.id] ?? '', ok: q.type === 'writing' ? null : isCorrect(q, a.answers[q.id]) }))
    const result = { id: a.id, setId: a.set.id, title: a.set.title, en: a.set.en, level: a.set.level,
      pass: a.set.pass, at: Date.now(), score: rows.filter(row => row.ok ?? hasAnswer(row.value)).length, rows, timedOut, exits: a.set.log ? a.exits : null }
    state.session = { active: null, results: [result, ...state.session.results] }
    save('session')
    return result.id
  }
  function checkDeadline() {
    if (state.session.active && Date.now() >= state.session.active.deadline) return finish(true)
  }
  return { state, save, activity, commit, t, skillName, title, laoTitle, explanation, attempts, begin, finish, checkDeadline }
}
