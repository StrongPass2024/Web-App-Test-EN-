import React, { useEffect, useState } from 'react'
import { View } from 'react-native'
import { Btn, Card, Input, Muted, Row, Txt, useStudy } from '../../components/ui'
import { excel, printReport, reportRows } from '../progress/reports'
import { examLibrary, testQuestions } from '../exams/mockExams'
import { dateTime } from '../../i18n/dates'

function Submission({ task, work, learner, send, busy, history }) {
  const {cloud,t} = useStudy()
  const [answer,setAnswer] = useState('')
  const [feedback,setFeedback] = useState(work?.feedback || '')
  const [score,setScore] = useState(String(work?.score ?? ''))
  const prior=history.filter(v=>v.task_id===task.id && v.student_id===(learner?.student_id || cloud.user.id))
  const [line,selectLine]=useState(null)
  return <View style={{gap:8}}>
    {learner && <Txt bold>{learner.nickname}</Txt>}
    {prior.map(v=><Muted key={v.attempt}>#{v.attempt} · {v.answer} · {v.score ?? '—'} · {v.feedback}</Muted>)}
    <Txt>{work?.answer || '—'}</Txt>
    <Muted>{t('ຄັ້ງ','Attempts','ครั้งที่ส่ง')} · {work?.attempt || 0}/{task.attempts}</Muted>
    {!learner && (work?.attempt || 0)<task.attempts && <>
    <Input label={t('ຄຳຕອບ','Your answer')} value={answer} onChangeText={setAnswer} multiline maxLength={10000} />
    <Btn disabled={busy || !answer.trim() || Date.parse(task.due_at)<Date.now()} onPress={async () => {
      if (!confirm(t('ສົ່ງໃຫ້ຄູບໍ?', 'Share this answer with your teacher?', 'ส่งคำตอบนี้ให้ครูหรือไม่'))) return
      if (await send(cloud.client.rpc('folio_submit',{task:task.id,response:answer}))) setAnswer('')
    }}>{t('ສົ່ງວຽກ','Submit assignment','ส่งงาน')}</Btn>
    </>}
    {learner && work ? <>
      {work.answer.split(/(?<=[.!?])\s+|\n+/).filter(Boolean).map((sentence,i)=>
        <Btn key={i} selected={line===i} onPress={()=>{selectLine(i);setFeedback((feedback+'\n#'+(i+1)+' · ').trimStart().slice(0,3000))}}>{i+1} · {sentence}</Btn>)}
      <Input label={t('ຄະແນນ / 100','Score / 100','คะแนน / 100')} value={score} onChangeText={setScore} />
      <Input label={t('ຄຳແນະນຳ','Feedback','ข้อเสนอแนะ')} value={feedback} onChangeText={setFeedback} multiline maxLength={3000}/>
      <Btn disabled={busy || !/^(100|[1-9]?\d)$/.test(score)} onPress={() => send(cloud.client.from('folio_work')
        .update({score:Number(score),feedback}).eq('task_id',task.id).eq('student_id',learner.student_id).select().single())}>{t('ສົ່ງຄຳແນະນຳ','Save feedback','ส่งข้อเสนอแนะ')}</Btn>
    </> : work && <Muted>{work.score ?? '—'} / 100 · {work.feedback}</Muted>}
  </View>
}

function Room({room, data, send, busy}) {
  const {cloud,state,title,t} = useStudy()
  const [prompt,setPrompt] = useState('')
  const [tries,limit]=useState('1')
  const [solution,key]=useState('')
  const [automatic,auto]=useState(false)
  const [reveal,release]=useState('')
  const [preview,view]=useState(false)
  const [due,setDue] = useState('')
  const [choose,setChoose] = useState(false)
  const [student,setStudent] = useState('')
  const {members,tasks,work} = data
  const enrolled=members.filter(m=>m.room_id===room.id)
  const roster=enrolled.filter(m=>m.approved)
  const group = roster.filter(m => !student || m.student_id === student)
  const rows = reportRows(room,group,tasks,work)
  const scored = rows.slice(1).filter(r=>typeof r[4]==='number')
  const deadline = new Date(due.replace(' ','T'))
  const openAt=new Date(reveal.replace(' ','T'))
  return <Card>
    <Txt bold size="section">{room.title} · {room.code}</Txt>
    <Btn disabled={busy} onPress={()=>send(cloud.client.rpc('folio_rotate',{room:room.id}))}>{t('ປ່ຽນລະຫັດ','Rotate class code','เปลี่ยนรหัสห้อง')}</Btn>
    {enrolled.filter(m=>!m.approved).map(m=><Btn key={m.student_id} disabled={busy} onPress={()=>
      send(cloud.client.from('folio_members').update({approved:true}).eq('room_id',room.id).eq('student_id',m.student_id))}>
      {t('ອະນຸມັດ','Approve','อนุมัติ')} · {m.nickname}</Btn>)}
    <Row>
      <Btn selected={!student} onPress={()=>setStudent('')}>{t('ທັງຫ້ອງ','Whole class','ทั้งห้อง')} · {roster.length}</Btn>
      {roster.map(m=><Btn key={m.student_id} selected={m.student_id===student} onPress={()=>setStudent(m.student_id)}>{m.nickname}</Btn>)}
    </Row>
    <Muted>Submitted · {rows.slice(1).filter(r=>r[3]).length}/{rows.length-1} · Average · {scored.length ? Math.round(scored.reduce((sum,r)=>sum+r[4],0)/scored.length) : '—'}</Muted>
    <Row>
      <Btn disabled={rows.length<2} onPress={()=>printReport(room.title,rows)}>Print / PDF</Btn>
      <Btn disabled={rows.length<2} onPress={()=>excel(rows)}>Excel XML</Btn>
      <Btn onPress={()=>setChoose(!choose)}>{t('ເລືອກໂຈດ','Use test prompts','เลือกโจทย์จากข้อสอบ')}</Btn>
    </Row>
    {choose && examLibrary(state.catalog).sets.filter(s => testQuestions(state.catalog,s).every(q=>!['Listening','Speaking'].includes(q.skill))).map(s=>
      <Btn key={s.id} onPress={()=>{
        const text = testQuestions(state.catalog,s).map((q,i)=>[q.passage,(i+1)+'. '+q.prompt,q.options.join(' / ')].filter(Boolean).join('\n')).join('\n\n')
        setPrompt(text)
        key('')
        auto(false)
        setChoose(false)
      }}>{title(s)}</Btn>)}
    <Input label={t('ວຽກ · ກວດກ່ອນສົ່ງ','Assignment · review before sharing','งานที่มอบหมาย · ตรวจทานก่อนส่ง')} multiline value={prompt} onChangeText={setPrompt} />
    <Input label={t('ວັນສົ່ງ (YYYY-MM-DD HH:mm)','Due in local time (YYYY-MM-DD HH:mm)','กำหนดส่งตามเวลาท้องถิ่น (YYYY-MM-DD HH:mm)')} value={due} onChangeText={setDue} />
    <Input label={t('ຈຳນວນຄັ້ງ','Attempts (1–10)','จำนวนครั้งที่ส่งได้ (1–10)')} value={tries} onChangeText={limit}/>
    <Input label={t('ຄຳຕອບ','Optional answer key','เฉลย (ถ้ามี)')} maxLength={3000} multiline value={solution} onChangeText={key}/>
    <Input label={t('ເປີດເຉລີຍ','Reveal after deadline','เวลาเปิดเฉลยหลังวันส่ง')+' (YYYY-MM-DD HH:mm)'} value={reveal} onChangeText={release}/>
    <Btn selected={automatic} onPress={()=>auto(!automatic)}>{t('ກວດຄຳຕອບສັ້ນ','Auto-grade a single exact answer','ตรวจคำตอบสั้นคำตอบเดียวบนเซิร์ฟเวอร์')}</Btn>
    <Btn selected={preview} onPress={()=>view(!preview)}>{t('ເບິ່ງແບບນັກຮຽນ','Student preview','ดูตัวอย่างแบบนักเรียน')}</Btn>
    {preview && <Card><Txt>{prompt}</Txt><Muted>{due} · {tries} ×</Muted><Input label={t('ຄຳຕອບ','Your answer')} editable={false} multiline/></Card>}
    <Btn disabled={busy || !/^(?:[1-9]|10)$/.test(tries) || automatic && !solution.trim() || !!reveal && !(openAt>=deadline) || !prompt.trim() || prompt.length>10000 || !/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(due) || !(deadline>Date.now())}
      onPress={async()=>{
        if(await send(cloud.client.rpc('folio_assign',{room:room.id,question:prompt,deadline:deadline.toISOString(),
          tries:Number(tries),solution,automatic,reveal:reveal?openAt.toISOString():null}))){
          setPrompt('');key('');auto(false);release('');view(false)
        }
      }}>{t('ມອບວຽກ','Assign','มอบหมาย')}</Btn>
    {tasks.filter(t=>t.room_id===room.id).map(task=><View key={task.id} style={{gap:10}}>
      <Txt bold>{task.prompt}</Txt><Muted>{dateTime(task.due_at, state.lang)}</Muted>
      <Muted>{t('ຍັງບໍ່ສົ່ງ','Pending','ยังไม่ส่ง')} · {group.filter(m=>!work.some(v=>v.task_id===task.id && v.student_id===m.student_id)).length}
        {' · '}{t('ຕ່ຳກວ່າ 50','Below 50','ต่ำกว่า 50')} · {work.filter(v=>v.task_id===task.id && v.score!=null && v.score<50 && group.some(m=>m.student_id===v.student_id)).length}</Muted>
      {group.map(learner=><Submission history={data.history} key={learner.student_id+'-'+work.find(v=>v.task_id===task.id && v.student_id===learner.student_id)?.attempt} learner={learner} task={task} busy={busy} send={send}
        work={work.find(w=>w.task_id===task.id && w.student_id===learner.student_id)} />)}
    </View>)}
  </Card>
}

export default function Classroom() {
  const {cloud,t,state} = useStudy()
  const [data,setData] = useState(null)
  const [code,setCode] = useState('')
  const [name,setName] = useState('')
  const [error,setError] = useState(false)
  const [busy,setBusy] = useState(false)
  const client = cloud?.client
  async function send(request) {
    setBusy(true)
    setError(false)
    try {
      if (request && (await request).error) throw Error()
      const results = await Promise.all(['rooms','members','tasks','work','history','solutions'].map(k=>client.from('folio_'+k).select()))
      if (results.some(r=>r.error)) throw Error()
      const [rooms,members,tasks,work,history,solutions] = results.map(r=>r.data)
      setData({rooms,members,tasks,work,history,solutions})
      return true
    } catch { setError(true); return false }
    finally { setBusy(false) }
  }
  useEffect(()=>{ if(cloud?.user) send() },[cloud?.user])
  if (!cloud?.user) return null
  return <>
    <Card>
      <Txt bold size="section">{t('ຫ້ອງຮຽນ','Classrooms','ห้องเรียน')}</Txt>
      {['teacher','admin'].includes(cloud.profile?.role) && <>
        <Input label={t('ຊື່ຫ້ອງ','Room name','ชื่อห้อง')} value={name} onChangeText={setName} maxLength={120} />
        <Btn disabled={busy || !name.trim()} onPress={async()=>{if(await send(client.from('folio_rooms').insert({title:name})))setName('')}}>{t('ສ້າງຫ້ອງ','Create classroom','สร้างห้องเรียน')}</Btn>
      </>}
      <Input label={t('ລະຫັດຫ້ອງ · ຕັ້ງຊື່ໃນຜົນການຮຽນກ່ອນ','Class code · set a display name in My progress first','รหัสห้อง · ตั้งชื่อที่หน้าแสดงผลการเรียนก่อน')} value={code} onChangeText={setCode} />
      <Row>
        <Btn disabled={busy || !code.trim()} onPress={async()=>{
          if(confirm(t('ເຂົ້າຫ້ອງແລະສະແດງຊື່ໃຫ້ຄູບໍ?', 'Join and share your display name with this teacher?', 'ขอเข้าห้องและแสดงชื่อให้ครูเห็นหรือไม่')) && await send(client.rpc('folio_join',{invite:code})))setCode('')
        }}>{t('ເຂົ້າຫ້ອງ','Join classroom','เข้าร่วมห้องเรียน')}</Btn>
        <Btn disabled={busy} onPress={()=>send()}>{t('ໂຫຼດໃໝ່','Refresh','รีเฟรช')}</Btn>
      </Row>
      {error && <Txt accessibilityRole="alert">{t('ກວດຊື່ ລະຫັດ ແລະ ອິນເຕີເນັດ','Could not complete the request. Check your profile, code and connection.','ทำรายการไม่ได้ ตรวจชื่อ รหัส และการเชื่อมต่อ')}</Txt>}
      {data && <Muted>{t('ເຂົ້າຮ່ວມ','Joined','เข้าร่วมแล้ว')} · {data.members.filter(m=>m.student_id===cloud.user.id && m.approved).length} · {t('ລໍຖ້າ','Pending','รออนุมัติ')} · {data.members.filter(m=>m.student_id===cloud.user.id && !m.approved).length}</Muted>}
    </Card>
    {data?.rooms.map(room=><Room key={room.id} {...{room,data,send,busy}} />)}
    {data?.tasks.filter(task=>!data.rooms.some(r=>r.id===task.room_id)).map(task=><Card key={task.id}>
      <Txt bold>{task.prompt}</Txt><Muted>{dateTime(task.due_at, state.lang)}</Muted>
      {data.solutions.filter(v=>v.task_id===task.id).map(v=><Txt key={v.task_id}>{t('ຄຳຕອບ','Answer')} · {v.solution}</Txt>)}
      <Submission history={data.history} task={task} work={data.work.find(w=>w.task_id===task.id)} send={send} busy={busy} />
    </Card>)}
  </>
}
