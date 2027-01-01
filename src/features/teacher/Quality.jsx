import React,{useState,useMemo} from 'react'
import {View} from 'react-native'
import {randomUUID} from 'expo-crypto'
import {Btn,Card,Input,Muted,Row,Txt,useStudy} from '../../components/ui'
import {loadWords} from '../words/wordData'
import {dictionary,glossesFor} from '../words/glossary'
import {coverage,translation,missingVocabulary} from './quality.js'
import {audioCatalog,audioEntry} from '../audio/audioCatalog'
import {audioUrl,useAudioManifest} from '../audio/useAudioManifest'
import {course} from '../../content/curriculum'
import {levels} from '../../core/standards'
import {validQuestion} from '../../core/storageBackup'
import { dateTime } from '../../i18n/dates'
import {placement} from '../placement/placementTest'
import {placementBank} from '../placement/placementBank'

function Assets({bank}){
  const {t}=useStudy()
  const manifest=useAudioManifest()
  const [result,set]=useState('')
  const [busy,checking]=useState(false)
  const broken=bank.filter(q=>q.lessonId && !course.some(l=>l.id===q.lessonId))
  const clips=audioCatalog.map(item=>audioEntry(manifest,item.id,item.text)).filter(Boolean)
  async function check(){
    checking(true)
    const failed=[]
    for(const clip of clips) {
      try{
        const reply=await fetch(audioUrl(clip.file),{cache:'no-cache'})
        const bytes=new Uint8Array(await reply.arrayBuffer())
        if(!reply.ok || bytes.length<45 || String.fromCharCode(...bytes.slice(8,12))!=='WAVE')throw Error()
      }catch{failed.push(clip.file)}
    }
    set(failed.length+' · '+failed.join(', '));checking(false)
  }
  return <>
    <Muted>{t('ລິ້ງບົດຮຽນເສຍ','Broken lesson links','ลิงก์บทเรียนเสีย')} · {broken.length} {broken.map(q=>q.id).join(', ')}</Muted>
    <Muted>{t('ສຽງທີ່ມີ','Audio files listed','ไฟล์เสียงในรายการ')} · {clips.length}/{audioCatalog.length}</Muted>
    {!!clips.length && <Btn disabled={busy} onPress={check}>{t('ກວດສຽງ','Check WAV files','ตรวจไฟล์ WAV')} · {busy?'…':result}</Btn>}
  </>
}

function Editor({w,lang,original,field}) {
  const {state,save,t}=useStudy()
  const history=state.revisions.filter(r=>r.word===w.id && r.lang===lang && r.original===original && r.field===field)
  const last=history[0]
  const [value,setValue]=useState(last?.value || translation(w,field,original,lang) || '')
  const [source,setSource]=useState(last?.source || '')
  const [rights,setRights]=useState(last?.rights || '')
  const [reviewer,setReviewer]=useState('')
  const labels={draft:t('ຮ່າງ','Draft','ร่าง'),review:t('ລໍຖ້າກວດ','In review','รอตรวจ'),published:t('ເຜີຍແຜ່ໃນເຄື່ອງ','Publish locally','เผยแพร่ในคลังส่วนตัว')}
  return <View style={{gap:8}}>
    <Txt bold>{original}</Txt>
    <Input label={lang==='lo'?'ຄຳແປລາວ':'คำแปลไทย'} value={value} onChangeText={setValue} />
    <Input label={t('ແຫຼ່ງ','Source','ที่มา')} value={source} onChangeText={setSource}/>
    <Input label={t('ສິດ','License','สิทธิ์ใช้งาน')} value={rights} onChangeText={setRights}/>
    <Input label={t('ຜູ້ກວດ','Reviewer','ผู้ตรวจ')} value={reviewer} onChangeText={setReviewer}/>
    <Row>{Object.entries(labels).map(([status,label])=><Btn key={status}
      disabled={![value,source,rights].every(v=>v.trim()) || status==='published' && (!reviewer.trim() || last?.status!=='review' || last.value!==value || last.source!==source || last.rights!==rights)}
      onPress={()=>{
        state.revisions.unshift({id:randomUUID(),word:w.id,original,field,lang,status,value,source,rights,reviewer,at:Date.now()})
        save('revisions')
      }}>{label}</Btn>)}</Row>
    {history.map(r=><Muted key={r.id}>{dateTime(r.at, state.lang)} · {labels[r.status]} · {r.value} · {r.source} · {r.rights} · {r.reviewer}</Muted>)}
  </View>
}

export default function Quality({bank}) {
  const {t,state,saving}=useStudy()
  const [data,setData]=useState(null)
  const [lang,language]=useState('th')
  const [level,select]=useState('A1')
  const [field,choose]=useState('meanings')
  const [query,search]=useState('')
  const [id,edit]=useState(null)
  const [limit,more]=useState(10)
  const [missing,filter]=useState(true)
  const rows=useMemo(()=>coverage(data?.list.filter(w=>w.level===level)||[],lang,field,state.revisions),[data,level,lang,field,state.revisions.length])
  if (!data?.list) return <Btn onPress={()=>loadWords().then(w=>setData(dictionary(w))).catch(()=>setData(false))}>
    {data===false?t('ລອງໃໝ່','Try again'):t('ກວດເນື້ອຫາ','Content review','ตรวจเนื้อหา')}</Btn>
  const visible=rows.filter(r=>(!missing || r.missing.length) && r.w.word.toLowerCase().includes(query.toLowerCase()))
  const gaps=missingVocabulary([...bank,...placement,...placementBank],data.index)
  const invalid=bank.filter(q=>!validQuestion(q))
  return <Card>
    <Btn onPress={()=>setData(null)}>{t('ປິດ','Close','ปิด')} · {t('ກວດເນື້ອຫາ','Content review','ตรวจเนื้อหา')}</Btn>
    <Assets bank={bank}/>
    <Muted>{t('ສະຖິຕິໃນແຖບນີ້','This session','สถิติรอบนี้')} · {t('ຄົ້ນບໍ່ພົບ','No results','ค้นไม่พบ')} {saving.noResults} · {t('ຝຶກຄືນ','Retries','กลับไปแก้ข้อผิด')} {saving.retries} · {t('ບັນທຶກບໍ່ໄດ້','Save failures','บันทึกพลาด')} {saving.failures}</Muted>
    <Muted>{t('ຄຳຂາດ','Missing exam terms','คำสอบที่ขาด')} · {gaps.length} {gaps.join(', ')}</Muted>
    <Muted>{t('ຄຳຖາມຜິດ','Invalid questions','ข้อสอบที่ผิดรูปแบบ')} · {invalid.length} {invalid.map(q=>q.id).join(', ')}</Muted>
    <Row>{levels.map(l=><Btn key={l} selected={l===level} onPress={()=>select(l)}>{l}</Btn>)}</Row>
    <Row>{['th','lo'].map(v=><Btn key={v} selected={v===lang} onPress={()=>language(v)}>{v==='th'?'ไทย':'ລາວ'}</Btn>)}</Row>
    <Row>{['meanings','examples'].map(v=><Btn key={v} selected={v===field} onPress={()=>choose(v)}>{v==='meanings'?t('ຄວາມໝາຍ','Meanings','ความหมาย'):t('ຕົວຢ່າງ','Examples','ตัวอย่าง')}</Btn>)}</Row>
    <Muted>{t('ແປແລ້ວ','Translated','แปลตรงรายการแล้ว')} · {rows.reduce((n,r)=>n+r.done,0)} / {rows.reduce((n,r)=>n+r.total,0)}</Muted>
    <Btn selected={missing} onPress={()=>filter(!missing)}>{t('ຂາດຄຳແປ','Missing only','เฉพาะที่ขาด')} · {rows.filter(r=>r.missing.length).length}</Btn>
    <Input label={t('ຄົ້ນຫາ','Search','ค้นหาคำหลัก')} value={query} onChangeText={search}/>
    {visible.slice(0,limit).map(({w,done,total})=><View key={w.id} style={{gap:8}}>
      <Btn selected={id===w.id} onPress={()=>edit(id===w.id?null:w.id)}>{w.word} · {done}/{total}</Btn>
      {id===w.id && <>
        {glossesFor(w.word).map((g,i)=><Muted key={i}>{g.en || g.sentence} · {g[lang]}</Muted>)}
        {w[field].map(original=><Editor key={lang+field+original} {...{w,field,original,lang}}/>)}
      </>}
    </View>)}
    {visible.length>limit && <Btn onPress={()=>more(limit+10)}>{t('ເບິ່ງເພີ່ມ','Show more words')}</Btn>}
  </Card>
}
