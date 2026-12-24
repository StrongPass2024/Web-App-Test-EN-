import React, { useEffect, useState } from 'react'
import { Btn, Card, Muted, Txt, useStudy } from './ui'

export default function Offline() {
  const {t} = useStudy()
  const supported = !__DEV__ && window.isSecureContext && 'serviceWorker' in navigator && 'caches' in window
  const [online,setOnline] = useState(navigator.onLine)
  const [status,setStatus] = useState('idle')
  useEffect(() => {
    if (!supported) return
    function change() { setOnline(navigator.onLine) }
    window.addEventListener('online',change)
    window.addEventListener('offline',change)
    navigator.serviceWorker.getRegistration('./').then(reg=>{
      if (reg?.active?.scriptURL === new URL('folio-worker.js',location.href).href) setStatus(reg.waiting ? 'waiting' : 'ready')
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
      await sw.ready
      setStatus(reg.waiting ? 'waiting' : 'ready')
    } catch { setStatus('error') }
  }
  if (!supported) return null
  return <Card>
    <Txt bold size={20}>{t('ຮຽນອອບລາຍ','Offline lessons','บทเรียนออฟไลน์')} · {online ? 'Online' : 'Offline'}</Txt>
    <Muted>{t('ບົດຮຽນ ຂໍ້ສອບ ແລະ ຄຳສັບ · ບໍ່ລວມໄຟລ໌ສຽງ','Lessons, exams and words · audio files and online tools excluded.','บทเรียน ข้อสอบ และคำศัพท์ ไม่รวมไฟล์เสียงและเครื่องมือออนไลน์')}</Muted>
    <Btn disabled={!online || status==='loading'} onPress={download}>
      {status==='ready' ? t('ກວດອັບເດດ','Check for updates','ตรวจอัปเดต') : t('ດາວໂຫຼດບົດຮຽນ','Download lessons','ดาวน์โหลดบทเรียน')}
    </Btn>
    <Muted accessibilityLiveRegion="polite">{({
      loading:t('ກຳລັງດາວໂຫຼດ…','Downloading…','กำลังดาวน์โหลด…'),
      ready:t('ພ້ອມໃຊ້ອອບລາຍ','Ready offline','พร้อมใช้ออฟไลน์'),
      waiting:t('ປິດທຸກແຖບ Folio ແລ້ວເປີດໃໝ່','Close all Folio tabs and reopen to update.','ปิดทุกแท็บ Folio แล้วเปิดใหม่เพื่ออัปเดต'),
      error:t('ດາວໂຫຼດບໍ່ສຳເລັດ','Download failed. Check storage and connection.','ดาวน์โหลดไม่ได้ ตรวจพื้นที่ว่างและการเชื่อมต่อ')
    })[status]}</Muted>
  </Card>
}
