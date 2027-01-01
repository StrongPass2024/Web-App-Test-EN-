import React, { useEffect, useState } from 'react'
import { Btn, Card, Muted, Txt, useStudy } from '../components/ui'
import { dateTime } from '../i18n/dates'

function request(worker,data) {
  return new Promise((resolve,reject)=>{
    const {port1,port2}=new MessageChannel()
    const timer=setTimeout(()=>{port1.close();reject(Error())},15000)
    port1.onmessage=e=>{
      clearTimeout(timer)
      port1.close()
      if (e.data) resolve(e.data)
      else reject(Error())
    }
    worker.postMessage(data,[port2])
  })
}

export function UpdateNotice() {
  const {t,cloud,dirty,state,retry}=useStudy()
  const [waiting,setWaiting]=useState(null)
  const [failed,setFailed]=useState(false)
  useEffect(()=>{
    if (__DEV__ || !navigator.serviceWorker) return
    let live=true
    const check=()=>navigator.serviceWorker.getRegistration('./').then(reg=>{
      if (live && reg?.active && reg.waiting?.scriptURL===new URL('folio-worker.js',location.href).href) setWaiting(reg.waiting)
    }).catch(()=>{})
    check()
    const timer=setInterval(check,5000)
    return ()=>{live=false;clearInterval(timer)}
  },[])
  if (!waiting) return null
  async function apply() {
    if (dirty.size && !retry() || state.storageIssue || cloud?.queue.busy()) return setFailed(true)
    const reload=()=>{if (!dirty.size && !state.storageIssue && !cloud?.queue.busy()) location.reload()}
    navigator.serviceWorker.addEventListener('controllerchange',reload,{once:true})
    try {await request(waiting,'activate')} catch {
      navigator.serviceWorker.removeEventListener('controllerchange',reload)
      setFailed(true)
    }
  }
  return <>
    <Btn onPress={apply}>{t('ມີລຸ້ນໃໝ່ · ບັນທຶກແລະໂຫຼດໃໝ່','Update available · save and reload','มีเวอร์ชันใหม่ · บันทึกแล้วโหลดใหม่')}</Btn>
    {failed && <Muted>{t('ກວດການບັນທຶກແລະປິດແຖບອື່ນ','Check saving and close other Folio tabs first.','ตรวจการบันทึกและปิดแท็บ Folio อื่นก่อน')}</Muted>}
  </>
}

export default function Offline({ fallback = null }) {
  const {t, state} = useStudy()
  const supported = !__DEV__ && window.isSecureContext && 'serviceWorker' in navigator && 'caches' in window
  const [online,setOnline] = useState(navigator.onLine)
  const [items,setItems]=useState([])
  const [expanded,expand]=useState(false)
  async function inspect(worker,data='list'){
    const list=await request(worker,data)
    setItems(list)
    setStatus(list.some(i=>i.bytes===null)?'incomplete':'ready')
  }
  const [status,setStatus] = useState('idle')
  useEffect(() => {
    if (!supported) return
    function change() { setOnline(navigator.onLine) }
    window.addEventListener('online',change)
    window.addEventListener('offline',change)
    navigator.serviceWorker.getRegistration('./').then(reg=>{
      if (reg?.active?.scriptURL === new URL('folio-worker.js',location.href).href) return reg.waiting ? setStatus('waiting') : inspect(reg.active)
    }).catch(()=>setStatus('error'))
    return () => {
      window.removeEventListener('online',change)
      window.removeEventListener('offline',change)
    }
  },[supported])
  async function download() {
    setStatus('loading')
    try {
      const sw = navigator.serviceWorker
      const reg = await sw.register('./folio-worker.js',{scope:'./',updateViaCache:'none'})
      if (reg.active && !reg.installing && !reg.waiting) await reg.update()
      const installing = reg.installing
      if (installing) await new Promise((resolve,reject)=>{
        function check() {
          if (['installed','activated','activating'].includes(installing.state)) resolve()
          if (installing.state === 'redundant') reject(Error())
        }
        installing.addEventListener('statechange',check)
        check()
      })
      const ready=await sw.ready
      if (reg.waiting) setStatus('waiting')
      else await inspect(ready.active)
    } catch { setStatus('error') }
  }
  if (!supported) return fallback
  return <Card>
    <Txt bold size="section">{t('ຮຽນອອບລາຍ','Offline lessons','บทเรียนออฟไลน์')} · {online ? t('ອອນລາຍ','Online','ออนไลน์') : t('ອອບລາຍ','Offline','ออฟไลน์')}</Txt>
    <Muted>{t('ບົດຮຽນ ຂໍ້ສອບ ແລະ ຄຳສັບ · ບໍ່ລວມໄຟລ໌ສຽງ','Lessons, exams and words · audio files and online tools excluded.','บทเรียน ข้อสอบ และคำศัพท์ ไม่รวมไฟล์เสียงและเครื่องมือออนไลน์')}</Muted>
    <Btn disabled={!online || status==='loading'} onPress={download}>
      {status==='ready' ? t('ກວດອັບເດດ','Check for updates','ตรวจอัปเดต') : t('ດາວໂຫຼດບົດຮຽນ','Download lessons','ดาวน์โหลดบทเรียน')}
    </Btn>
    {!!items.length && <>
      <Btn onPress={()=>expand(!expanded)}>{t('ໄຟລ໌','Files','ไฟล์')} · {items.filter(i=>i.bytes!==null).length}/{items.length} · {(items.reduce((n,i)=>n+i.bytes,0)/1048576).toFixed(2)} MB</Btn>
      {items[0].date && <Muted>{dateTime(items[0].date, state.lang)}</Muted>}
      {items.filter(i=>expanded || i.bytes===null).map(i=><Muted key={i.url}>{i.url.split('/').pop()} · {i.bytes===null?'—':Math.ceil(i.bytes/1024)+' KB'}</Muted>)}
      {items.filter(i=>i.bytes===null).map(i=><Btn key={i.url} disabled={!online} onPress={()=>inspect(navigator.serviceWorker.controller,i.url).catch(()=>setStatus('error'))}>
        {t('ລອງໃໝ່','Retry','ลองใหม่')} · {i.url.split('/').pop()}</Btn>)}
    </>}
    <Muted accessibilityLiveRegion="polite">{({
      incomplete:t('ບາງໄຟລ໌ຂາດ','Some files are missing','ไฟล์บางส่วนขาดหาย'),
      loading:t('ກຳລັງດາວໂຫຼດ…','Downloading…','กำลังดาวน์โหลด…'),
      ready:t('ພ້ອມໃຊ້ອອບລາຍ','Ready offline','พร้อมใช้ออฟไลน์'),
      waiting:t('ປິດທຸກແຖບ Folio ແລ້ວເປີດໃໝ່','Close all Folio tabs and reopen to update.','ปิดทุกแท็บ Folio แล้วเปิดใหม่เพื่ออัปเดต'),
      error:t('ດາວໂຫຼດບໍ່ສຳເລັດ','Download failed. Check storage and connection.','ดาวน์โหลดไม่ได้ ตรวจพื้นที่ว่างและการเชื่อมต่อ')
    })[status]}</Muted>
  </Card>
}
