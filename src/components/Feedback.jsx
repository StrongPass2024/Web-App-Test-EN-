import React,{useState} from 'react'
import {Platform,Share} from 'react-native'
import {Btn,Input,Muted,Row,useStudy} from './ui'
import {download} from '../features/account/DataBackup'

export default function Feedback({id}) {
  const {t}=useStudy()
  const [type,choose]=useState('')
  const [text,write]=useState('')
  const [open,toggle]=useState(false)
  return <>
    <Btn style={{alignSelf:'flex-start'}} onPress={()=>toggle(!open)}>{t('ແຈ້ງບັນຫາ','Report an issue','แจ้งปัญหา')}</Btn>
    {open && <>
      <Muted>Folio · {id}</Muted>
      <Row>{[t('ຄຳແປ','Translation','คำแปลผิด'),t('ຄຳຕອບບໍ່ຊັດ','Ambiguous key','เฉลยกำกวม'),t('ອື່ນໆ','Other','อื่น ๆ')].map(v=>
        <Btn key={v} selected={type===v} onPress={()=>choose(v)}>{v}</Btn>)}</Row>
      <Input label={t('ຄຳເຫັນ','Optional comment','ความคิดเห็นเพิ่มเติม')} maxLength={600} value={text} onChangeText={write}/>
      <Btn disabled={!type} onPress={()=>{
        const report={format:'folio-feedback',id,type,text}
        if (Platform.OS==='web') download(report)
        else Share.share({message:JSON.stringify(report)}).catch(()=>{})
      }}>{t('ສົ່ງອອກໃຫ້ຄູ','Export report for teacher','ส่งออกรายงานให้ครู')}</Btn>
    </>}
  </>
}
