import React,{useEffect,useState} from 'react'
import {Btn,Card,Muted,Txt,useStudy} from '../../components/ui'
import { dateTime } from '../../i18n/dates'

// Audio stays in this browser and never enters the JSON backup or sync queue.
async function files(owner) {
  return caches.open('folio-recordings:'+location.pathname+':'+owner)
}
export async function clearRecordings(owner) {
  return caches.delete('folio-recordings:'+location.pathname+':'+owner)
}
export function KeepClip({clip,phrase}) {
  const {t,cloud}=useStudy()
  const [status,set]=useState('')
  if(!window.caches || !clip.startsWith('blob:'))return null
  async function keep(){
    try{
      const blob=await (await fetch(clip)).blob()
      const cache=await files(cloud?.user?.id || 'guest')
      const url=new URL('./recording/'+Date.now()+'/'+encodeURIComponent(phrase),location.href)
      await cache.put(url.href,new Response(blob))
      set(t('ບັນທຶກແລ້ວ','Saved'))
    }catch{set(t('ບັນທຶກບໍ່ໄດ້','Save failed','บันทึกไม่ได้'))}
  }
  return <>
    <Btn onPress={keep}>{t('ເກັບສຽງໃນເຄື່ອງ','Keep recording on device','เก็บเสียงในแฟ้มบนเครื่องนี้')}</Btn>
    <Muted>{status} {cloud?.user?t('ບໍ່ຊິງ','No cloud sync.','ไม่ซิงก์ขึ้นบัญชี'):t('ຜູ້ໃຊ້ເຄື່ອງນີ້ຟັງໄດ້','Other guests on this browser can play it.','ผู้เยี่ยมชมที่ใช้เบราว์เซอร์นี้เปิดฟังได้')}</Muted>
  </>
}
export default function Recordings(){
  const {cloud,t,state}=useStudy()
  const owner=cloud?.user?.id || 'guest'
  const [items,list]=useState([])
  const [error,fail]=useState(false)
  useEffect(()=>{
    let live=true
    const urls=[]
    if (!window.caches)return
    async function load(){
      const cache=await files(owner)
      for(const req of await cache.keys()){
        const blob=await (await cache.match(req)).blob()
        if(!live)return
        const parts=new URL(req.url).pathname.split('/')
        urls.push({url:URL.createObjectURL(blob),req,name:decodeURIComponent(parts.at(-1)),at:Number(parts.at(-2))})
      }
      if(live)list(urls)
    }
    load().catch(()=>fail(true))
    return ()=>{live=false;urls.forEach(item=>URL.revokeObjectURL(item.url))}
  },[owner])
  if(error)return <Muted>{t('ເປີດສຽງບໍ່ໄດ້','Audio unavailable')}</Muted>
  if(!items.length)return null
  return <Card>
    <Txt bold>{t('ສຽງໃນເຄື່ອງ','Local recordings','เสียงที่เก็บในเครื่อง')}</Txt>
    {items.map(item=><React.Fragment key={item.url}>
      <Muted>{item.name} · {dateTime(item.at, state.lang)}</Muted>
      <audio controls preload="none" src={item.url} style={{maxWidth:'100%'}}/>
      <Btn onPress={async()=>{
        try {
          await (await files(owner)).delete(item.req)
          URL.revokeObjectURL(item.url)
          list(prev=>prev.filter(v=>v!==item))
        }catch{fail(true)}
      }}>{t('ລຶບສຽງ','Delete recording','ลบเสียงนี้')}</Btn>
    </React.Fragment>)}
  </Card>
}
