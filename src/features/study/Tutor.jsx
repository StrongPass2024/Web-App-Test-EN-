import React, { useState } from 'react'
import { Btn, Card, Input, Muted, Row, Txt, useStudy } from '../../components/ui'
import {levels} from '../../core/standards'
const modes = ['chat','writing','restaurant','airport','hotel','school','interview','daily']

export default function Tutor() {
  const { state, cloud, t, p } = useStudy()
  const [level,setLevel]=useState(state.level || 'A1')
  const [text,setText] = useState('')
  const [mode,setMode] = useState('chat')
  const [turns,setTurns] = useState([])
  const [pending,setPending] = useState(false)
  const [error,setError] = useState(false)
  if (process.env.EXPO_PUBLIC_TUTOR !== 'enabled' || !cloud?.user || (state.session.active && state.session.active.mode!=='practice')) return null
  async function send(summary=false) {
    if (!window.confirm(t('ສົ່ງຂໍ້ຄວາມ ແລະ ບົດສົນທະນາຫຼ້າສຸດໃຫ້ AI ພາຍນອກບໍ? ຢ່າໃສ່ຂໍ້ມູນສ່ວນຕົວ.',
      'Send this text, up to six recent messages, language and level to an external AI service? Leave out personal details.',
      'ส่งข้อความนี้ พร้อมประวัติสูงสุด 6 ข้อความ ภาษาและระดับให้บริการ AI ภายนอกหรือไม่ กรุณาเว้นข้อมูลส่วนตัว'))) return
    const messages = [...turns.slice(-6), {role:'user',content:summary?'Summarise the phrases I used well and suggest one improvement.':text.trim()}]
    setPending(true)
    setError(false)
    try {
      const response = await cloud.client.functions.invoke('tutor',{body:{consent:true,turns:messages,mode,lang:state.lang,level}})
      if (response.error || !response.data?.text) throw Error()
      setTurns([...messages,{role:'assistant',content:response.data.text}])
      setText('')
    } catch { setError(true) } finally { setPending(false) }
  }
  return <Card>
    <Txt bold size="section">AI Tutor · {level}</Txt>
    <Row>{levels.map(l=><Btn key={l} disabled={pending} selected={level===l} onPress={()=>setLevel(l)}>{l}</Btn>)}</Row>
    <Row>{modes.map(m => <Btn key={m} selected={m===mode} disabled={pending}
      onPress={() => {setMode(m);setTurns([]);setError(false)}}>{m}</Btn>)}</Row>
    {turns.map((turn,i) => <Txt key={i} color={i%2 ? p.brand : p.ink}>{i%2 ? 'AI · ' : 'You · '}{turn.content}</Txt>)}
    <Input multiline editable={!pending} maxLength={3000} label={mode === 'writing' ? 'Original text' : 'Your message'} value={text} onChangeText={setText}/>
    <Row>
      <Btn primary disabled={pending || !text.trim()} onPress={()=>send()}>{pending ? '…' : t('ສົ່ງ','Send','ส่ง')}</Btn>
      <Btn disabled={pending} onPress={() => {setTurns([]);setText('');setError(false)}}>{t('ລ້າງ','Clear')}</Btn>
    </Row>
    {error && <Muted accessibilityRole="alert">{t('AI ບໍ່ພ້ອມໃຊ້ງານ','Tutor unavailable or daily limit reached.','ผู้ช่วยไม่พร้อมใช้งานหรือครบโควตาวันนี้')}</Muted>}
  </Card>
}
