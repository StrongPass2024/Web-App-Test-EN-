import React, { useEffect, useState } from 'react'
import { View } from 'react-native'
import { Btn, Card, Input, Muted, Row, Txt, useStudy } from './ui'
import { excel, printReport, reportRows } from './reports'
import { examLibrary, testQuestions } from './mockExams'

function Submission({ task, work, learner, send, busy }) {
  const {cloud,t} = useStudy()
  const [answer,setAnswer] = useState('')
  const [feedback,setFeedback] = useState(work?.feedback || '')
  const [score,setScore] = useState(String(work?.score ?? ''))
  if (!work && !learner) return <>
    <Input label={t('ຄຳຕອບ','Your answer')} value={answer} onChangeText={setAnswer} multiline maxLength={10000} />
    <Btn disabled={busy || !answer.trim() || Date.parse(task.due_at)<Date.now()} onPress={async () => {
      if (!confirm('Share this answer with your teacher? You can submit only once.')) return
      if (await send(cloud.client.from('folio_work').insert({task_id:task.id,answer}))) setAnswer('')
    }}>Submit assignment</Btn>
  </>
  return <View style={{gap:8}}>
    {learner && <Txt bold>{learner.nickname}</Txt>}
    <Txt>{work?.answer || '—'}</Txt>
    {learner && work ? <>
      <Input label="Score / 100" value={score} onChangeText={setScore} />
      <Input label="Feedback" value={feedback} onChangeText={setFeedback} multiline maxLength={3000}/>
      <Btn disabled={busy || !/^(100|[1-9]?\d)$/.test(score)} onPress={() => send(cloud.client.from('folio_work')
        .update({score:Number(score),feedback}).eq('task_id',task.id).eq('student_id',learner.student_id).select().single())}>Save feedback</Btn>
    </> : work && <Muted>{work.score ?? '—'} / 100 · {work.feedback}</Muted>}
  </View>
}

function Room({room, data, send, busy}) {
  const {cloud,state,title} = useStudy()
  const [prompt,setPrompt] = useState('')
  const [due,setDue] = useState('')
  const [choose,setChoose] = useState(false)
  const [student,setStudent] = useState('')
  const {members,tasks,work} = data
  const roster = members.filter(m => m.room_id === room.id)
  const group = roster.filter(m => !student || m.student_id === student)
  const rows = reportRows(room,group,tasks,work)
  const scored = rows.slice(1).filter(r=>typeof r[4]==='number')
  const deadline = new Date(due.replace(' ','T'))
  return <Card>
    <Txt bold size={20}>{room.title} · {room.code}</Txt>
    <Row>
      <Btn selected={!student} onPress={()=>setStudent('')}>Whole class · {roster.length}</Btn>
      {roster.map(m=><Btn key={m.student_id} selected={m.student_id===student} onPress={()=>setStudent(m.student_id)}>{m.nickname}</Btn>)}
    </Row>
    <Muted>Submitted · {rows.slice(1).filter(r=>r[3]).length}/{rows.length-1} · Average · {scored.length ? Math.round(scored.reduce((sum,r)=>sum+r[4],0)/scored.length) : '—'}</Muted>
    <Row>
      <Btn disabled={rows.length<2} onPress={()=>printReport(room.title,rows)}>Print / PDF</Btn>
      <Btn disabled={rows.length<2} onPress={()=>excel(rows)}>Excel XML</Btn>
      <Btn onPress={()=>setChoose(!choose)}>Use test prompts</Btn>
    </Row>
    {choose && examLibrary(state.catalog).sets.filter(s => testQuestions(state.catalog,s).every(q=>!['Listening','Speaking'].includes(q.skill))).map(s=>
      <Btn key={s.id} onPress={()=>{
        const text = testQuestions(state.catalog,s).map((q,i)=>[q.passage,(i+1)+'. '+q.prompt,q.options.join(' / ')].filter(Boolean).join('\n')).join('\n\n')
        setPrompt(text)
        setChoose(false)
      }}>{title(s)}</Btn>)}
    <Input label="Assignment · review before sharing" multiline value={prompt} onChangeText={setPrompt} />
    <Input label="Due in local time (YYYY-MM-DD HH:mm)" value={due} onChangeText={setDue} />
    <Btn disabled={busy || !prompt.trim() || prompt.length>10000 || !/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(due) || !(deadline>Date.now())}
      onPress={async()=>{if(await send(cloud.client.from('folio_tasks').insert({room_id:room.id,prompt,due_at:deadline.toISOString()})))setPrompt('')}}>Assign</Btn>
    {tasks.filter(t=>t.room_id===room.id).map(task=><View key={task.id} style={{gap:10}}>
      <Txt bold>{task.prompt}</Txt><Muted>{new Date(task.due_at).toLocaleString()}</Muted>
      {group.map(learner=><Submission key={learner.student_id} learner={learner} task={task} busy={busy} send={send}
        work={work.find(w=>w.task_id===task.id && w.student_id===learner.student_id)} />)}
    </View>)}
  </Card>
}

export default function Classroom() {
  const {cloud,t} = useStudy()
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
      const results = await Promise.all(['rooms','members','tasks','work'].map(k=>client.from('folio_'+k).select()))
      if (results.some(r=>r.error)) throw Error()
      const [rooms,members,tasks,work] = results.map(r=>r.data)
      setData({rooms,members,tasks,work})
      return true
    } catch { setError(true); return false }
    finally { setBusy(false) }
  }
  useEffect(()=>{ if(cloud?.user) send() },[cloud?.user])
  if (!cloud?.user) return null
  return <>
    <Card>
      <Txt bold size={20}>{t('ຫ້ອງຮຽນ','Classrooms','ห้องเรียน')}</Txt>
      {['teacher','admin'].includes(cloud.profile?.role) && <>
        <Input label="Room name" value={name} onChangeText={setName} maxLength={120} />
        <Btn disabled={busy || !name.trim()} onPress={async()=>{if(await send(client.from('folio_rooms').insert({title:name})))setName('')}}>Create classroom</Btn>
      </>}
      <Input label="Class code · set a display name in My progress first" value={code} onChangeText={setCode} />
      <Row>
        <Btn disabled={busy || !code.trim()} onPress={async()=>{
          if(confirm('Join and share your display name with this teacher?') && await send(client.rpc('folio_join',{invite:code})))setCode('')
        }}>Join classroom</Btn>
        <Btn disabled={busy} onPress={()=>send()}>Refresh</Btn>
      </Row>
      {error && <Txt accessibilityRole="alert">Could not complete the request. Check your profile, code and connection.</Txt>}
      {data && <Muted>Joined · {data.members.filter(m=>m.student_id===cloud.user.id).length}</Muted>}
    </Card>
    {data?.rooms.map(room=><Room key={room.id} {...{room,data,send,busy}} />)}
    {data?.tasks.filter(task=>!data.rooms.some(r=>r.id===task.room_id)).map(task=><Card key={task.id}>
      <Txt bold>{task.prompt}</Txt><Muted>{new Date(task.due_at).toLocaleString()}</Muted>
      <Submission task={task} work={data.work.find(w=>w.task_id===task.id)} send={send} busy={busy} />
    </Card>)}
  </>
}
