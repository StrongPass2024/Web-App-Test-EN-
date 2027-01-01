import {glossesFor,normalizeTerm,lemma} from '../words/glossary.js'
export function translation(w,field,original,lang,revisions=[]) {
  const match = revisions.find(r=>r.word===w.id && r.lang===lang && r.original===original && r.field===field && r.status==='published')
  // A copied Thai revision must not hide the Lao gloss. Keep the revision intact for editing.
  if (match) {
    const copiedThai = lang === 'lo' && /[\u0e01-\u0e5b]/.test(match.value) &&
      !/[\u0e80-\u0eff]/.test(match.value) &&
      match.value.trim() === translation(w, field, original, 'th', revisions)?.trim()
    if (!copiedThai) return match.value
  }
  const notes = glossesFor(w.word)
  if (field==='examples') return notes.find(g=>g.sentence===original)?.[lang==='lo'?'lao':'thai']
  const i=w.meanings.indexOf(original)
  return notes.find(g=>g.sense===i || (w.supplement && g.en===original))?.[lang]
}

export function coverage(words,lang,field,revisions) {
  return words.map(w=>{
    const missing=w[field].filter(original=>!translation(w,field,original,lang,revisions))
    return {w,missing,total:w[field].length,done:w[field].length-missing.length}
  })
}

export function missingVocabulary(bank,index) {
  return bank.filter(q=>q.skill==='Vocabulary').flatMap(q=>{
    const quoted=Array.from(q.prompt.matchAll(/“([^”]+)”/g),m=>m[1])
    const terms=new Set([...quoted,...q.options,...(q.key || [])])
    return [...terms].filter(term=>{
      const key=normalizeTerm(term).replace(/^as /,'')
      const entry=index.get(lemma(key,index))
      return !entry?.meanings.some(m=>m.trim())
    })
  })
}
