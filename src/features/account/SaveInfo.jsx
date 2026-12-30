import React, { useEffect, useState } from 'react'
import { Platform } from 'react-native'
import { Btn, Card, Muted, Txt, useStudy } from '../../components/ui'
import { download } from './DataBackup'
import { backup } from '../../core/storageBackup'

export default function SaveInfo() {
  const {state,t,cloud,watchSave,saving,conflicts,resolve,refresh}=useStudy()
  const [,update]=useState(0)
  useEffect(()=>watchSave(()=>update(n=>n+1)),[watchSave])
  const saved=t('ບັນທຶກແລ້ວ','Saved','บันทึกแล้ว')
  const pending=t('ກຳລັງບັນທຶກ','Saving…','กำลังบันทึก')
  const error=t('ບັນທຶກບໍ່ໄດ້','Save failed','บันทึกไม่สำเร็จ')
  const time=at=>at?' · '+new Date(at).toLocaleTimeString(state.lang):''
  function choose(key,mine) {
    download(backup(state))
    if (mine) download(backup({...state,[key]:conflicts.get(key).latest}))
    if (resolve(key,mine)) saving.generation=(saving.generation || 0)+1
    refresh()
  }
  return <>
    {(saving.at || state.storageIssue) && <Muted size="caption" accessibilityLiveRegion="polite">
      {t('ໃນເຄື່ອງ','Device','ในเครื่อง')} · {state.storageIssue?error:saved}{time(saving.at)}
      {cloud?.user && '   ·   '+t('ບັນຊີ','Account','บัญชี')+' · '+(cloud.status==='error'?error:cloud.status==='pending'?pending:cloud.status==='ready'?t('ພ້ອມ','Ready','พร้อม'):saved)+time(cloud.syncedAt)}
    </Muted>}
    {Platform.OS==='web' && [...conflicts].map(([key,{latest}])=><Card key={key}>
      <Txt bold>{t('ແຖບອື່ນແກ້ໄຂແລ້ວ','Changed in another tab','อีกแท็บแก้ไขข้อมูลแล้ว')} · {key}</Txt>
      <Muted>{t('ສະບັບລ່າສຸດ','Latest version','ฉบับล่าสุด')}</Muted>
      <Txt selectable>{key==='session'?JSON.stringify({active:latest.active?.set.title,answered:Object.keys(latest.active?.answers || {}).length,results:latest.results.length}):JSON.stringify(latest,null,2)}</Txt>
      <Btn onPress={()=>choose(key,false)}>{t('ສຳຮອງແລ້ວໃຊ້ສະບັບລ່າສຸດ','Download mine and use latest','ดาวน์โหลดฉบับนี้แล้วใช้ฉบับล่าสุด')}</Btn>
      <Btn onPress={()=>choose(key,true)}>{t('ສຳຮອງແລ້ວເກັບສະບັບນີ້','Back up both and keep mine','สำรองทั้งสองฉบับแล้วใช้ฉบับนี้')}</Btn>
    </Card>)}
  </>
}
