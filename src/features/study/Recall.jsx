import React,{useState} from 'react'
import Listen from '../audio/Listen'
import {Btn,Card,Muted,Row,Txt,useStudy} from '../../components/ui'
import {dictionary,lemma,normalizeTerm,glossesFor} from '../words/glossary'
import {loadWords} from '../words/wordData'
import {course,missedQuestions} from '../../content/curriculum'
import {shuffle} from '../../core/practice'
import {markWord,formatMeaning} from '../words/wordPractice'

export default function Recall({lesson}) {
  const {state,t,save,activity}=useStudy()
  const [cards,deal]=useState([])
  const [open,flip]=useState(false)
  const [lang,choose]=useState(state.lang==='lo'?'lo':'th')
  const [status,show]=useState('')
  async function start(source) {
    show('…')
    try {
      const {index,list}=dictionary(await loadWords())
      const pool=new Set()
      function collect(text){
        const normalized=normalizeTerm(text)
        const add=term=>{
          const w=index.get(lemma(term,index))
          if(w && glossesFor(w.word).length) pool.add(w)
        }
        add(normalized)
        for(const word of normalized.match(/[a-z]+/g)||[]) add(word)
      }
      if (source==='reading') for(const l of lesson?[lesson]:course.filter(l=>l.passage && state.learning[l.id])){
        for(const ex of l.examples)collect(ex.note[1].split(' · ')[0])
      }
      if (source==='notes') for(const n of state.notes.filter(n=>!n.trashed))collect(n.title+' '+n.body)
      if (source==='mistakes'){
        for (const {q} of missedQuestions(state.session.results,true)) if(q.skill==='Vocabulary') q.key.forEach(collect)
        for(const w of list) if(state.words[w.id]?.misses)collect(w.word)
      }
      if (source==='saved') for (const w of list) if(state.words[w.id]?.saved) collect(w.word)
      deal(shuffle([...pool]));flip(false)
      show(pool.size?'':t('ບໍ່ພົບຄຳທີ່ແປແລ້ວ','No translated words in this selection.','ยังไม่มีคำที่แปลแล้วในชุดนี้'))
    } catch {show(t('ໂຫຼດຄັງຄຳສັບບໍ່ໄດ້','Could not load the word bank.'))}
  }
  const w=cards[0]
  function rate(ok) {
    state.words[w.id]=markWord(state.words[w.id],ok)
    activity('Vocabulary',Number(ok),1,true)
    save('words')
    flip(false)
    deal(ok?cards.slice(1):[...cards.slice(1),w])
    if(ok && cards.length===1)show(t('ທົບທວນຄົບແລ້ວ','Deck complete'))
  }
  return <Card>
    <Row>{['th','lo'].map(v=><Btn key={v} selected={v===lang} onPress={()=>choose(v)}>{v==='th'?'ไทย → English':'ລາວ → English'}</Btn>)}</Row>
    <Row>{[t('ບົດອ່ານ','Reading passages','บทอ่าน'),t('ຄຳຈາກບັນທຶກ','Words from notes','คำจากโน้ต'),t('ຂໍ້ທີ່ພາດ','Mistakes','ข้อที่พลาด'),t('ຄຳສັບທີ່ໝາຍໄວ້','Bookmarked words','คำศัพท์ที่บุ๊กมาร์ก')].map((label,i)=>
      <Btn key={i} onPress={()=>start(['reading','notes','mistakes','saved'][i])}>{label}</Btn>)}</Row>
    {!!status && <Muted>{status}</Muted>}
    {w && <>
      <Txt bold size="section">{glossesFor(w.word).map(g=>g[lang]).join(' · ')}</Txt>
      <Row><Listen text={w.word} /></Row>
      <Muted>{cards.length} {t('ບັດທີ່ເຫຼືອ','remaining')}</Muted>
      {!open?<Btn onPress={()=>flip(true)}>{t('ເບິ່ງຄຳຕອບ','Show answer','ดูคำตอบ')}</Btn>:<>
        <Txt bold>{w.word} · {formatMeaning(w.meanings[0])}</Txt>
        <Row><Btn onPress={()=>rate(false)}>{t('ຝຶກອີກ','Study again')}</Btn>
        <Btn onPress={()=>rate(true)}>{t('ຈື່ໄດ້','Got it')}</Btn></Row>
      </>}
    </>}
  </Card>
}
