import React,{useState} from 'react'
import {View} from 'react-native'
import {randomUUID} from 'expo-crypto'
import {Btn,Card,Heading,Input,Muted,Row,Txt,useStudy} from '../../components/ui'
import {ListeningPlayer} from '../audio/Listening'
import {Voice} from '../audio/Speaking'
import {listeningLessons} from '../../content/listening'
import {useAudioManifest} from '../audio/useAudioManifest'
import {audioEntry} from '../audio/audioCatalog'
import {course,grammarBank} from '../../content/curriculum'
import {shuffle} from '../../core/practice'
import { dateTime } from '../../i18n/dates'
import { AnswerFeedback, AnswerOption } from '../../components/AnswerFeedback'

export function Versions({lesson,value}) {
  const {state,t,save}=useStudy()
  const [id,select]=useState('')
  const versions=state.archive.filter(v=>v.lesson===lesson)
  const previous=versions.find(v=>v.id===id)
  return <>
    <Btn disabled={!value.trim() || versions[0]?.body===value} onPress={()=>{
      state.archive.unshift({id:randomUUID(),lesson,at:Date.now(),body:value,saved:false})
      save('archive')
    }}>{t('ເກັບຮ່າງ','Save a version','เก็บร่างฉบับนี้')}</Btn>
    <Row>{versions.map((v,i)=><Btn key={v.id} selected={id===v.id} onPress={()=>select(id===v.id?'':v.id)}>
      #{versions.length-i} · {dateTime(v.at, state.lang)}</Btn>)}</Row>
    {previous && <>
      <Muted>{t('ກ່ອນແກ້','Before','ก่อนแก้')}</Muted><Txt>{previous.body}</Txt>
      <Muted>{t('ປັດຈຸບັນ','Current','ปัจจุบัน')}</Muted><Txt>{value}</Txt>
      <Row><Btn selected={previous.saved} onPress={()=>{previous.saved=!previous.saved;save('archive')}}>
        {t('ເກັບໃນແຟ້ມ','In portfolio','เก็บในแฟ้มผลงาน')}</Btn>
        <Btn onPress={()=>{state.archive=state.archive.filter(v=>v.id!==id);save('archive')}}>{t('ລຶບຮ່າງ','Delete version','ลบร่างนี้')}</Btn>
      </Row>
    </>}
  </>
}

export function Portfolio() {
  const {state,t,save}=useStudy()
  const items=state.archive.filter(v=>v.saved)
  if (!items.length) return null
  return <Card>
    <Txt bold>{t('ແຟ້ມຜົນງານ','My portfolio','แฟ้มผลงาน')}</Txt>
    {items.map(v=><View key={v.id} style={{gap:6}}>
      <Muted>{v.lesson} · {dateTime(v.at, state.lang)}</Muted>
      <Txt>{v.body}</Txt>
      <Btn onPress={()=>{v.saved=false;save('archive')}}>{t('ເອົາອອກ','Remove from portfolio','นำออกจากแฟ้ม')}</Btn>
    </View>)}
  </Card>
}

export function Mission() {
  const {t,state,save}=useStudy()
  const manifest=useAudioManifest()
  const station=listeningLessons.find(l=>l.id==='station')
  const [read,answer]=useState('')
  const [platform,pick]=useState('')
  const [fallback,skip]=useState(false)
  const [speaking,speak]=useState(false)
  const [done,finish]=useState(false)
  const message=state.drafts.station || ''
  return <>
    <Heading title={t('ລົດໄຟປ່ຽນເວລາ','The train time has changed','รถไฟเปลี่ยนเวลา')}/>
    <Card>
      <Txt bold>1 · City Express · 09:00 · Platform 2</Txt>
      <Txt>What time was the train originally scheduled to leave?</Txt>
      <Row>{['09:00','09:30'].map(time=><AnswerOption key={time} checked={done} correct={time==='09:00'}
        selected={time===read} onPress={()=>{answer(time);finish(false)}}>{time}</AnswerOption>)}</Row>
    </Card>
    <Card>
      <Txt bold>2 · {station.question}</Txt>
      <ListeningPlayer text={station.text} entry={audioEntry(manifest,station.id,station.text)}/>
      <Btn onPress={()=>skip(true)}>{t('ອ່ານແທນ','Read instead · skip listening','อ่านแทนและข้ามคะแนนฟัง')}</Btn>
      {fallback && <Txt>{station.text}</Txt>}
      <Row>{station.options.map((opt, i)=><AnswerOption key={opt} checked={done && !fallback} correct={i===station.answer}
        selected={platform===opt} onPress={()=>{pick(opt);finish(false)}}>{opt}</AnswerOption>)}</Row>
    </Card>
    <Card>
      <Txt bold>3 · Tell a friend the new departure time and platform.</Txt>
      <Input multiline label={t('ຂໍ້ຄວາມ','Message to a friend','ข้อความถึงเพื่อน')} value={message}
        onChangeText={v=>{state.drafts.station=v;save('drafts')}}/>
      <Versions lesson="station" value={message}/>
      <Btn selected={speaking} onPress={()=>speak(!speaking)}>{t('ຝຶກເວົ້າ (ເລືອກໄດ້)','Optional speaking practice','ฝึกพูดเพิ่มเติมตามสมัครใจ')}</Btn>
      {speaking && <Voice phraseId="station-message" ex={{text:station.text}}/>}
      <Btn primary disabled={!message.trim() || !read || !platform} onPress={()=>finish(true)}>{t('ເບິ່ງຜົນ','See result')}</Btn>
      {done && <>
        <Txt bold>{t('ຄະແນນ','Score')} · {Number(read==='09:00')+Number(!fallback && platform===station.options[station.answer])} / {fallback?1:2}</Txt>
        <AnswerFeedback ok={read==='09:00'} value={read} answer="09:00" />
        {!fallback && <AnswerFeedback ok={platform===station.options[station.answer]} value={platform} answer={station.options[station.answer]} />}
        <Txt>09:00 → 09:30 · Platform 3</Txt>
        <Muted>{fallback && t('ຂ້າມການຟັງ · ','Listening skipped · ','ข้ามการฟัง · ')}{t('ຂຽນແລະເວົ້າກວດເອງ','Writing and speaking are self-assessed.','การเขียนและการพูดประเมินด้วยตัวเอง')}</Muted>
      </>}
    </Card>
  </>
}

const dialogues=[
  ['Could I ___ your pen? I will return it after class.','borrow'],
  ['Of course. I can ___ you my spare one.','lend'],
]
export function Dialogue() {
  const {t}=useStudy()
  const [step,next]=useState(0)
  const [value,choose]=useState('')
  const [prompt,key]=dialogues[step]
  return <Card>
    <Txt bold>Borrow / lend · {step+1}/2</Txt>
    <Txt>{step?'B':'A'} · {prompt}</Txt>
    <Row>{['borrow','lend'].map(o=><AnswerOption key={o} checked={!!value} correct={o===key}
      selected={o===value} onPress={()=>choose(o)}>{o}</AnswerOption>)}</Row>
    {value && <Muted>{t('borrow ແມ່ນຢືມ, lend ແມ່ນໃຫ້ຢືມ','The receiver borrows. The owner lends.','ผู้รับใช้ borrow ผู้ให้ยืมใช้ lend')}</Muted>}
    {value===key && <Btn onPress={()=>{next(1-step);choose('')}}>{step?t('ລອງອີກຄັ້ງ','Try again'):t('ຕໍ່ໄປ','Next')}</Btn>}
  </Card>
}

export function FollowUp({lessonId,exclude=[],lang}) {
  const {t,activity,explanation}=useStudy()
  const [questions]=useState(()=>shuffle(grammarBank.filter(q=>q.lessonId===lessonId && !exclude.includes(q.id)))
    .map(q=>({...q,options:shuffle(q.options)})))
  const [i,next]=useState(0)
  const [value,choose]=useState('')
  const q=questions[i]
  if(!q) return null
  const lesson=course.find(l=>l.id===lessonId)
  return <Card>
    <Txt bold>{t('ໂຈດໃໝ່','Another question','ลองโจทย์ใหม่')} · {t(...lesson.title)}</Txt>
    <Muted>{lesson.form}</Muted>
    <Txt>{q.prompt}</Txt>
    <Row>{q.options.map(o=><AnswerOption key={o} checked={!!value} correct={o===q.key[0]} disabled={!!value}
      selected={o===value} onPress={()=>{choose(o);activity('Grammar',Number(o===q.key[0]))}}>{o}</AnswerOption>)}</Row>
    {!!value && <><Txt>{explanation(q,lang)}</Txt>
      {questions[i+1] && <Btn onPress={()=>{next(i+1);choose('')}}>{t('ຕໍ່ໄປ','Next')}</Btn>}</>}
  </Card>
}
