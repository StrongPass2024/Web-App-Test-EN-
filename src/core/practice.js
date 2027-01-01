import { studyDay, previousDays } from '../features/progress/progress.js'
import seed from '../../questions.js'
import { checks } from './storageBackup.js'
import { thai } from '../i18n/thai.js'
import { thaiSetTitle } from '../features/exams/mockExams.js'
export { levels, skills } from './standards.js'
export { shortDate as examDate } from '../i18n/dates.js'

const copy = value => JSON.parse(JSON.stringify(value))
const prefix = 'folio-english-1:'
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
  const snapshot = new Map()
  const blocked = new Set()
  const dirty = new Set()
  const conflicts = new Map()
  const saving = {at:null, failures:0, noResults:0, retries:0}
  let changed
  const listeners=new Set()
  const watchSave=fn=>{listeners.add(fn);return ()=>listeners.delete(fn)}
  function notifySave(){for(const fn of listeners)fn()}
  const onChange = fn => { changed = fn }
  function read(key, fallback) {
    try {
      const raw = storage.getItem(prefix + key)
      snapshot.set(key, raw)
      if (raw === null) return fallback
      const data = JSON.parse(raw)
      if (!checks[key](data)) throw Error('Unsupported stored record')
      return data
    } catch { blocked.add(key); return fallback }
  }
  const state = {
    catalog: read('catalog', copy(seed)), session: read('session', { active: null, results: [] }),
    learning: read('learning', {}),
    drafts: read('drafts', {}),
    notes: read('notes', []),
    archive: read('archive', []),
    revisions: read('revisions', []),
    words: read('words', {}),
    flashcards: read('flashcards', {}),
    review: read('review', {}),
    dictation: read('dictation', {}),
    listening: read('listening', {}),
    lang: read('lang', 'lo'), dark: read('dark', false), placement: read('placement', null),
    notesLang: read('notesLang', 'auto'),
    voice: read('voice', ''),
    spoken: read('spoken', {}),
    level: read('level', ''),
    preferences: read('preferences', { wordGoal: 10 }),
    adaptive: read('adaptive', null),
    wordRound: read('wordRound', null),
    audioQuiz: read('audioQuiz', {}),
    rubrics: read('rubrics', {}),
    scores: read('scores', {}),
  }
  state.daily = read('daily', null) ?? previousDays(state.words, state.session.results)
  state.storageIssue = blocked.size > 0

  // A stale tab or an older build must never silently replace a newer record.
  function stage(key, value) {
    const name = prefix + key
    const before = storage.getItem(name)
    if (blocked.has(key)) throw Error('Invalid data')
    if (before !== snapshot.get(key)) {
      const latest = JSON.parse(before)
      if (before !== null && checks[key](latest)) conflicts.set(key,{before,latest})
      throw Error('Reload required')
    }
    return { key, name, before, after: JSON.stringify(value) }
  }

  // Stage validated imports first. Roll back earlier writes if localStorage runs out of room.
  function commit(changes) {
    const written = []
    try {
      const pending = Object.entries(changes).map(([key, value]) => stage(key, value))
      pending.sort((a, b) => (a.after.length - (a.before?.length || 0)) - (b.after.length - (b.before?.length || 0)))
      for (const item of pending) {
        if (item.after === item.before) continue
        storage.setItem(item.name, item.after)
        written.push(item)
      }
      for (const { key, after } of pending) {
        snapshot.set(key, after)
        dirty.delete(key)
      }
      Object.assign(state, changes)
      state.storageIssue = blocked.size + dirty.size + conflicts.size > 0
      if (written.length) {
        saving.at = Date.now()
        notifySave()
        changed?.()
      }
      return true
    } catch {
      for (const { name, before } of written.reverse()) {
        try {
          if (before === null) storage.removeItem(name)
          else storage.setItem(name, before)
        } catch { state.storageIssue = true }
      }
      saving.failures++
      notifySave()
      state.storageIssue = true
      return false
    }
  }

  function resolve(key,keepMine) {
    const conflict = conflicts.get(key)
    if (!conflict) return false
    const previous = snapshot.get(key)
    snapshot.set(key,conflict.before)
    if (!commit({[key]: keepMine ? state[key] : conflict.latest})) {
      snapshot.set(key,previous)
      return false
    }
    conflicts.delete(key)
    state.storageIssue = blocked.size + dirty.size + conflicts.size > 0
    return true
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
  // Save the exercise, skill scores and daily credit in the same transaction.
  function recordPractice(changes, attempts = [], day = studyDay()) {
    const scores = { ...state.scores }
    for (const { skill, ok } of attempts) {
      const old = scores[skill] || { correct: 0, total: 0 }
      scores[skill] = { correct: old.correct + Number(ok), total: old.total + 1 }
    }
    const count = changes.words ? Object.values(changes.words).filter(w => w.last === day).length : state.daily[day] ?? 0
    return commit({ ...changes, ...(attempts.length && { scores }), daily: { ...state.daily, [day]: count } })
  }
  function save(key) {
    if (commit({ [key]: state[key] })) return true
    dirty.add(key)
    return false
  }
  const retry = () => commit(Object.fromEntries([...dirty].map(key => [key, state[key]])))
  const t = (lo, en, th) => state.lang === 'lo' ? lo : state.lang === 'th'
    ? th ?? (Object.hasOwn(thai, en) ? thai[en] : en) : en
  const skillName = skill => t(({ Grammar: 'ໄວຍາກອນ', Vocabulary: 'ຄຳສັບ', Reading: 'ການອ່ານ', Listening: 'ການຟັງ', Writing: 'ການຂຽນ', Speaking: 'ການເວົ້າ', Mixed: 'ຫຼາຍທັກສະ' })[skill], skill)
  function laoTitle(set) {
    const original = seed.sets.find(item => item.id === (set.setId || set.id))
    return original && original.legacyTitle === set.title ? original.title : set.title
  }
  const title = set => state.lang === 'th' ? thaiSetTitle(set) : state.lang === 'en' && set.en ? set.en : laoTitle(set)
  function explanation(q, lang = state.lang) {
    if (lang === 'th' && q.th) return q.th
    if (lang !== 'lo') return q.explanation || q.explanationLo
    const original = seed.questions.find(item => item.id === q.id)
    return q.explanationLo || (original?.explanation === q.explanation ? original?.explanationLo : '') || q.explanation
  }
  const attempts = id => state.session.results.filter(r => r.setId === id).length
  function begin(set, bank = state.catalog.questions, replaceId, mode = 'timed') {
    const current = state.session.active
    if (current?.id !== replaceId || (current && Date.now() >= current.deadline) ||
        (set.limit && attempts(set.id) >= set.limit)) return false
    const selected = set.ids.map(id => bank.find(q => q.id === id))
    if (!selected.length || selected.some(q => !q)) return false
    const items = copy(selected)
    for (const q of items) q.options = shuffle(q.options)
    if (set.limit || set.log) mode = 'timed'
    const active = { id: makeId(), set: copy(set), mode, items: set.shuffle ? shuffle(items) : items,
      index: 0, answers: {}, flags: {}, unsure:{}, deadline: mode === 'practice' ? Number.MAX_SAFE_INTEGER : Date.now() + set.minutes * 60000, exits: 0 }
    if (mode === 'simulation') active.set.log = true
    // Replace only the confirmed attempt, in one write. Keep the original if storage is full.
    return commit({ session: { ...state.session, active } })
  }
  function finish(timedOut = false) {
    const a = state.session.active
    if (!a) return
    const rows = a.items.map(q => ({ q, unsure:!!a.unsure?.[q.id], value: a.answers[q.id] ?? '', ok: q.type === 'writing' ? null : isCorrect(q, a.answers[q.id]) }))
    const result = { id: a.id, mode: a.mode || 'timed', setId: a.set.id, title: a.set.title, en: a.set.en, level: a.set.level,
      pass: a.set.pass, at: Date.now(), score: rows.filter(row => row.ok ?? hasAnswer(row.value)).length, rows, timedOut, exits: a.set.log ? a.exits : null }
    state.session = { active: null, results: [result, ...state.session.results] }
    save('session')
    return result.id
  }
  function checkDeadline() {
    if (state.session.active && Date.now() >= state.session.active.deadline) return finish(true)
  }
  return { state, watchSave, saving, conflicts, resolve, save, retry, dirty, blocked, onChange, activity, recordPractice, commit, t, skillName, title, laoTitle, explanation, attempts, begin, finish, checkDeadline }
}
