import { course, missedQuestions } from '../../content/curriculum.js'
import { shuffle } from '../../core/practice.js'
import { recommend, placement } from '../placement/placementTest.js'
import { placementLength } from '../placement/adaptive.js'
import { studyDay, weekSummary } from '../progress/progress.js'
import { choicesFor, formatMeaning, markWord } from '../words/wordPractice.js'
import { dictionary, glossesFor, lemma, normalizeTerm } from '../words/glossary.js'
import { dictationMisses, dictationResult, needsReview } from '../audio/dictation.js'
import { practiceSentences } from './sentencePractice.js'

export function reviewLevel(state) {
  if (state.level) return state.level
  if (state.adaptive?.answers.length === placementLength) return state.adaptive.level
  if (state.placement?.answers.length === placement.length) return recommend(state.placement.answers).level
  return 'A1'
}

function wordItem(word, list, source) {
  return { source, word, q: { type: 'single', level: word.level, skill: 'Vocabulary',
    prompt: formatMeaning(word.meanings[0]), key: [word.word], options: choicesFor(word, list) } }
}

// Lesson flashcards have example sentences. Test a word in its original context.
function lessonCard(lesson, example, id, bank) {
  const lookup = token => bank.index.get(lemma(normalizeTerm(token), bank.index))
  const check = lesson.checks.find(q => q.prompt.replace('___', q.options[q.answer]) === example.text)
  const key = check?.options[check.answer]
  if (key && lookup(key)) {
    return { source: 'card', cardId: id, word: lookup(key), example,
      q: { type: 'single', skill: 'Vocabulary', level: lesson.level, key: [key],
        prompt: check.prompt, options: shuffle(check.options) } }
  }
  const words = example.text.match(/[a-z]+/gi)
  const focus = example.note[1].split(' · ')[0]
  const target = words.find(w => normalizeTerm(w) === normalizeTerm(focus) && lookup(w))
    || words.sort((a, b) => b.length - a.length).find(lookup)
  if (!target) return
  const word = lookup(target)
  const others = choicesFor(word, bank.list).filter(w => w !== word.word && normalizeTerm(w) !== normalizeTerm(target))
  return { source: 'card', cardId: id, word, example,
    q: { type: 'single', skill: 'Vocabulary', level: lesson.level, key: [target],
      prompt: example.text.replace(new RegExp('\\b' + target + '\\b'), '___'),
      options: shuffle([target, ...others]) } }
}

function sentenceItems(level) {
  const sentences = course.filter(l => l.track === 'grammar' && l.level === level).flatMap(practiceSentences)
  return shuffle(sentences).map(({ target, wrong, lesson }) => ({
    source: 'sentence', lesson, q: { type: 'single', skill: 'Grammar', level,
      key: [target], options: shuffle([wrong, target]) },
  }))
}

export function reviewQueue(state, words, day = studyDay()) {
  const level = reviewLevel(state)
  const bank = dictionary(words)
  const byId = new Map(bank.list.map(w => [w.id, w]))
  const candidates = []
  for (const lesson of course) lesson.examples.forEach((example, i) => {
    const id = lesson.id + '-' + i
    const record = state.flashcards[id]
    if (record?.due <= day || record?.stage === 0) {
      candidates.push({ record, make: () => lessonCard(lesson, example, id, bank) })
    }
  })
  // Miss counts are cumulative. Both pools must respect the next due date after a success.
  const dueWords = Object.entries(state.words).filter(([id, record]) =>
    byId.has(id) && (record.due <= day || (record.due == null && record.misses)))
  for (const [id, record] of dueWords) {
    candidates.push({ record, make: () => wordItem(byId.get(id), bank.list, 'card') })
  }
  const used = new Set()
  const cards = []
  for (const item of shuffle(candidates).sort((a, b) =>
    Number(b.record.stage === 0) - Number(a.record.stage === 0) || (a.record.due ?? day) - (b.record.due ?? day))) {
    const card = item.make()
    if (!card || used.has(card.word.id)) continue
    cards.push(card)
    used.add(card.word.id)
    if (cards.length === 3) break
  }

  const { results } = state.session
  const repeated = new Map(weekSummary(results, day).repeated)
  const misses = missedQuestions(results).map(({ q }) => ({
    source: 'mistake', q, priority: repeated.get(q.lessonId || q.id) || 1,
  }))
  for (const s of dictationMisses(state.dictation)) {
    const r = state.dictation[s.id]
    if (!needsReview(r)) continue
    misses.push({ source: 'mistake', sentence: s, priority: r.attempts - r.correct,
      q: { type: 'fill', skill: 'Listening', level: s.lesson.level, passage: s.text, key: [s.text] } })
  }
  for (const [id, record] of dueWords) {
    if (record.misses >= 2 && !used.has(id)) {
      misses.push({ word: byId.get(id), priority: record.misses })
    }
  }
  const retry = shuffle(misses).sort((a, b) => b.priority - a.priority).slice(0, 2).map(item => {
    if (!item.word) return item
    used.add(item.word.id)
    return wordItem(item.word, bank.list, 'mistake')
  })

  // Prefer unseen words with examples and translations for a first round.
  const starter = w => Number(!!w.examples.length && !!glossesFor(w.word).length)
  const fresh = shuffle(bank.list.filter(w => w.level === level && !used.has(w.id)))
    .sort((a, b) => (state.words[a.id]?.last ?? -1) - (state.words[b.id]?.last ?? -1) || starter(b) - starter(a))
  while (cards.length < Math.max(2, 3 - retry.length) && fresh.length) {
    cards.push(wordItem(fresh.shift(), bank.list, 'card'))
  }
  const practice = sentenceItems(level)
  if (fresh.length) practice.unshift(wordItem(fresh.shift(), bank.list, 'quiz'))
  return [...cards, ...retry, ...practice.slice(0, 2)]
}

export function finishReview({ state, recordPractice }, queue, answers, day = studyDay()) {
  const attempts = []
  const changes = {}
  queue.forEach(({ q, word, cardId, sentence }, i) => {
    const answer = answers[i]
    if (!answer?.checked) return
    attempts.push({ skill: q.skill, ok: answer.ok })
    if (word) {
      changes.words ??= { ...state.words }
      changes.words[word.id] = markWord(state.words[word.id], answer.ok, day)
    }
    if (cardId) {
      changes.flashcards ??= { ...state.flashcards }
      changes.flashcards[cardId] = markWord(state.flashcards[cardId], answer.ok, day)
    }
    if (sentence) {
      changes.dictation ??= { ...state.dictation }
      changes.dictation[sentence.id] = dictationResult(state.dictation[sentence.id], answer.diff)
    }
  })
  const score = attempts.filter(a => a.ok).length
  const skipped = queue.length - attempts.length
  if (!attempts.length) return { score, skipped }
  const old = state.review[day] || { rounds: 0, correct: 0, total: 0, skipped: 0 }
  changes.review = { ...state.review, [day]: { rounds: old.rounds + 1, correct: old.correct + score,
    total: old.total + queue.length, skipped: old.skipped + skipped, lastScore: score, lastTotal: queue.length } }
  return recordPractice(changes, attempts, day) ? { score, skipped } : null
}
