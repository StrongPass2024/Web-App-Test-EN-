import { listeningLessons } from '../../content/listening.js'
import { sentenceTranslations } from '../../i18n/sentenceTranslations.js'

export function dictationRoute(lesson, index = 0) {
  return 'listen/' + lesson.id + '/dictation/' + index
}

export const sentences = new Map(listeningLessons.map(lesson => [
  lesson.id, lesson.text.split(/(?<=[.!?])\s+/).map((text, index) => {
    const [lo, th] = sentenceTranslations[lesson.id][index]
    return { id: lesson.id + '-' + index, text, lesson, index, lo, th }
  }),
]))

// Every miss belongs in the notebook. Daily review prioritizes harder sentences.
export const needsReview = result => result.matched < result.total * 0.8

export function dictationMisses(records) {
  return [...sentences.values()].flat()
    .filter(s => records[s.id] && records[s.id].matched < records[s.id].total)
    .sort((a, b) => records[b.id].at - records[a.id].at)
}

function tokens(text, ignore) {
  return text.trim().split(/\s+/).map(word => {
    const key = word.normalize('NFKC').toLowerCase().replace(/[’‘]/g, "'")
    return { word, key: ignore ? key.replace(/\p{P}/gu, '') : key }
  }).filter(t => t.key)
}

// Align words before rendering. In a tie, prefer keeping an exact match
// over replacing two words on either side of an insertion or omission.
export function diffWords(model, typed, ignore = true) {
  const target = tokens(model, ignore)
  const input = tokens(typed, ignore)
  const rows = target.length, cols = input.length
  const cost = Array.from({ length: rows + 1 }, () => new Uint32Array(cols + 1))
  const edit = rows + cols + 1
  for (let i = 0; i <= rows; i++) cost[i][0] = i * edit
  for (let j = 0; j <= cols; j++) cost[0][j] = j * edit
  for (let i = 1; i <= rows; i++) {
    for (let j = 1; j <= cols; j++) {
      const same = target[i - 1].key === input[j - 1].key
      cost[i][j] = Math.min(cost[i - 1][j] + edit, cost[i][j - 1] + edit,
        cost[i - 1][j - 1] + (same ? 0 : edit + 1))
    }
  }
  const parts = []
  let i = rows, j = cols
  while (i || j) {
    const expected = target[i - 1], actual = input[j - 1]
    if (i && j && expected.key === actual.key) {
      parts.push({ kind: 'correct', word: expected.word })
      i--
      j--
    } else if (i && j && cost[i][j] === cost[i - 1][j - 1] + edit + 1) {
      parts.push({ kind: 'wrong', word: expected.word, typed: actual.word })
      i--
      j--
    } else if (i && cost[i][j] === cost[i - 1][j] + edit) {
      parts.push({ kind: 'missing', word: expected.word })
      i--
    } else {
      parts.push({ kind: 'extra', typed: actual.word })
      j--
    }
  }
  const matched = parts.filter(p => p.kind === 'correct').length
  return { parts: parts.reverse(), matched, total: parts.length, ok: matched === parts.length }
}

export function dictationResult(previous, { matched, total, ok }) {
  return { attempts: (previous?.attempts || 0) + 1, correct: (previous?.correct || 0) + Number(ok),
    matched, total, at: Date.now() }
}
