// Convert the Word Atlas CC BY 4.0 dataset to the English-only Folio word bank.
// Source and attribution in README.md and src/features/words/Words.jsx. Pass a local JSON path.
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const source = JSON.parse(await readFile(process.argv[2], 'utf8'))
const words = source.map(({ id, w, cefr, topic, uk, us, senses, ex, col, fam, syn, ant }) => ({
  id, word: w, level: cefr, topic, uk, us,
  meanings: senses.map(s => s.pos + ' ' + s.en),
  examples: ex.map(s => s.en),
  phrases: col.map(s => s.split('｜')[0]),
  family: fam, synonyms: syn, opposites: ant,
}))
assert.equal(new Set(words.map(w => w.id)).size, words.length)
assert.ok(words.every(w => w.meanings.length && w.examples.length))
const output = '[\n' + words.map(w => JSON.stringify(w)).join(',\n') + '\n]\n'
await writeFile(new URL('../public/words.json', import.meta.url), output)
console.log(words.length, 'words imported')
