import seed from '../questions.js'

const copy = value => JSON.parse(JSON.stringify(value))
const prefix = 'folio-english-1:'
export const skills = ['Grammar', 'Vocabulary', 'Reading', 'Listening']
export const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
export const hasAnswer = value => Array.isArray(value) ? value.length > 0 : Boolean(String(value ?? '').trim())
const normalize = value => String(value).normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase()

export function isCorrect(question, value) {
  if (!hasAnswer(value)) return false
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
  }
  function save(key) {
    try { storage.setItem(prefix + key, JSON.stringify(state[key])) }
    catch { state.storageIssue = true }
  }
  const t = (lo, en) => state.lang === 'lo' ? lo : en
  const skillName = skill => t(({ Grammar: 'ໄວຍາກອນ', Vocabulary: 'ຄຳສັບ', Reading: 'ການອ່ານ', Listening: 'ການຟັງ', Mixed: 'ຫຼາຍທັກສະ' })[skill], skill)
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
  function begin(set, bank = state.catalog.questions) {
    if (state.session.active || (set.limit && attempts(set.id) >= set.limit)) return false
    const items = set.ids.map(id => bank.find(q => q.id === id)).filter(Boolean).map(copy)
    if (!items.length) return false
    for (const q of items) q.options = shuffle(q.options)
    state.session.active = { id: makeId(), set: copy(set), items: set.shuffle ? shuffle(items) : items,
      index: 0, answers: {}, flags: {}, deadline: Date.now() + set.minutes * 60000, exits: 0 }
    save('session')
    return true
  }
  function finish(timedOut = false) {
    const a = state.session.active
    if (!a) return
    const rows = a.items.map(q => ({ q, value: a.answers[q.id] ?? '', ok: isCorrect(q, a.answers[q.id]) }))
    const result = { id: a.id, setId: a.set.id, title: a.set.title, en: a.set.en, level: a.set.level,
      pass: a.set.pass, at: Date.now(), score: rows.filter(row => row.ok).length, rows, timedOut, exits: a.set.log ? a.exits : null }
    state.session = { active: null, results: [result, ...state.session.results] }
    save('session')
    return result.id
  }
  function checkDeadline() {
    if (state.session.active && Date.now() >= state.session.active.deadline) return finish(true)
  }
  function setMeta(ids) {
    const selected = state.catalog.questions.filter(q => ids.includes(q.id))
    const ranges = levels.filter(level => selected.some(q => q.level === level))
    const distinct = new Set(selected.map(q => q.skill))
    return { skill: distinct.size === 1 ? selected[0].skill : 'Mixed', level: ranges.length > 1 ? ranges[0] + '–' + ranges.at(-1) : ranges[0] }
  }
  return { state, save, t, skillName, title, laoTitle, explanation, attempts, begin, finish, checkDeadline, setMeta }
}
