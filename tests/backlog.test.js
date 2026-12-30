import {recordingWarning} from '../src/features/audio/speechPractice.js'
import {weekSummary,studyDay} from '../src/features/progress/progress.js'
import {markWord, supplementalCount} from '../src/features/words/wordPractice.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {dictionary,glossesFor,passageParts} from '../src/features/words/glossary.js'
import {coverage,missingVocabulary,translation} from '../src/features/teacher/quality.js'
import {selectWords} from '../src/features/words/wordPractice.js'
import {readings} from '../src/content/reading.js'
import {examLibrary} from '../src/features/exams/mockExams.js'
import {placementBank} from '../src/features/placement/placementBank.js'
import {placement} from '../src/features/placement/placementTest.js'
import {compareBackup,mergeGuest,backup,parseFile} from '../src/core/storageBackup.js'
import {createPractice} from '../src/core/practice.js'
import {plan} from '../src/features/progress/planner.js'
import {missedQuestions} from '../src/content/curriculum.js'
import seed from '../questions.js'

const base=JSON.parse(readFileSync('public/words.json'))
const {list,index}=dictionary(base)
const memory=()=>{
  const data=new Map()
  const store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
  return ()=>createPractice(store)
}
test('three language lookup, alternate spellings, lemmas and independent phrases',()=>{
  assert.equal(list.length,base.length+supplementalCount)
  assert.equal(list.length,new Set(list.map(w=>w.id)).size)
  for(const [term,...queries] of [
    ['book','book','หนังสือ','ປຶ້ມ','ປື້ມ','books','จอง','boook'],
    ['cat','cat','แมว','ແມວ','cats'],['arrive','arrived'],['wake up','wake up','woke up'],
    ['obfuscate','obfuscate','จงใจทำให้คลุมเครือ'],['elucidate','elucidate','ອະທິບາຍໃຫ້ແຈ້ງ'],
  ]) for(const query of queries) assert.equal(selectWords(base,{}, {query})[0]?.word,term,query)
  for (const l of readings) for(const part of passageParts(l,base)) if(part.gloss) assert.ok(part.word,l.id+' '+part.text)
  assert.deepEqual(glossesFor('book').map(g=>g.th),['หนังสือ','จอง'])
})
test('all vocabulary exam targets and choices have explanations',()=>{
  const bank=[...placementBank,...placement,...examLibrary(seed).bank]
  assert.deepEqual(missingVocabulary(bank,index),[])
  assert.deepEqual(missingVocabulary([{skill:'Vocabulary',prompt:'“unknownword”',options:['unknownanswer']}],index),['unknownword','unknownanswer'])
})
test('coverage tracks each language, sense and original example independently',()=>{
  const book=index.get('book')
  const original=book.examples[1]
  const edit={status:'published',word:book.id,lang:'th',field:'examples',original,value:'ตัวอย่าง'}
  assert.equal(coverage([book],'th','meanings',[])[0].done,2)
  assert.equal(coverage([book],'th','examples',[edit])[0].done,2)
  assert.equal(coverage([book],'lo','examples',[edit])[0].done,1)
  assert.equal(translation(book,'examples',original+'!','th',[edit]),undefined)
})
test('stale conflict choices are rechecked, backup counts and merge preserve both sides',()=>{
  const open=memory(),a=open(),b=open()
  a.commit({drafts:{first:'account'}})
  b.state.drafts={first:'guest',second:'new'}
  assert.equal(b.save('drafts'),false)
  assert.equal(b.conflicts.get('drafts').latest.first,'account')
  a.commit({drafts:{first:'changed'}})
  assert.equal(b.resolve('drafts',true),false)
  assert.deepEqual(mergeGuest(a.state,b.state).drafts,{first:'changed',second:'new'})
  assert.equal(compareBackup(a.state,b.state).find(x=>x.name==='drafts').added,1)
  assert.equal(b.resolve('drafts',false),true)
  assert.equal(b.state.drafts.first,'changed')
  assert.equal(b.state.storageIssue,false)
  const old=backup(a.state)
  assert.equal(old.version,3)
  old.version=2
  delete old.data.archive
  delete old.data.revisions
  assert.deepEqual(parseFile(JSON.stringify(old)).archive,[])
})
test('perfect, blank and incorrect attempts, confidence, reload and rest days',()=>{
  const open=memory(), p=open()
  for (const result of ['perfect','incorrect','blank']) {
    const set=seed.sets[0]
    assert.ok(p.begin(set))
    const a=p.state.session.active
    a.unsure[a.items[0].id]=true
    for(const q of a.items) {
      if(result==='perfect') a.answers[q.id]=q.type==='multiple'?q.key:q.key[0]
      if(result==='incorrect') a.answers[q.id]=q.type==='multiple'?[]:q.options.find(v=>!q.key.includes(v))||'wrong'
    }
    p.save('session')
    assert.equal(open().state.session.active.deadline,a.deadline)
    p.finish()
    const r=open().state.session.results[0]
    assert.equal(r.score,result==='perfect'?a.items.length:0)
    if (result==='perfect') assert.equal(missedQuestions([r],true).length,1)
  }
  p.state.preferences.rest=[20]
  const [today,tomorrow]=plan(p.state,20).week
  assert.equal(today.lessonMinutes+today.reviewMinutes,0)
  p.state.preferences.order={20:tomorrow.lesson.id,21:today.lesson.id}
  assert.equal(plan(p.state,20).week[0].lesson.id,tomorrow.lesson.id)
})
test('retention uses a real seven-day gap, and exam trends exclude ungraded writing',()=>{
  const first=markWord(null,true,1)
  assert.equal(markWord(first,true,7).retained,undefined)
  assert.equal(markWord(first,true,8).retained,true)
  const day=new Date(2026,11,25,12)
  const q={id:'p1',skill:'Grammar',lessonId:'g-past-simple'}
  const recent={at:+day,rows:[{q,ok:false},{q,ok:false},{q:{skill:'Writing'},ok:null}]}
  const older={at:+new Date(2026,11,18,12),rows:[{q,ok:true}]}
  const summary=weekSummary([recent,older],studyDay(day))
  assert.deepEqual(summary.repeated,[['g-past-simple',2]])
  assert.equal(summary.changes[0].delta,-100)
  assert.equal(summary.changes.length,1)
  const p=memory()()
  p.state.preferences.minutes=10
  p.state.session.results=[{...recent,level:'A2',score:0}]
  assert.equal(plan(p.state).week[0].lesson.id,'g-past-simple')
})
test('recording level warnings stay separate from speech scoring',()=>{
  assert.equal(recordingWarning(new Float32Array(20),100),'short')
  assert.equal(recordingWarning(new Float32Array(100),100),'quiet')
  assert.equal(recordingWarning(new Float32Array(100).fill(1),100),'clipping')
  assert.equal(recordingWarning(new Float32Array(100).fill(0.1),100),'steady')
})
