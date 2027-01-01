import React, { useRef, useState } from 'react'
import { Platform } from 'react-native'
import { randomUUID } from 'expo-crypto'
import { Btn, Card, Muted, Row, Txt, useStudy } from '../../components/ui'
import { backup, compareBackup, mergeTest, parseFile, resetProgress, shareTest } from '../../core/storageBackup'

export function download(file) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(file)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = file.format + '-' + new Date().toISOString().slice(0, 10) + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}

export function ExportTest({ prepare }) {
  const { t } = useStudy()
  if (Platform.OS !== 'web') return null
  return <Row>
    <Btn onPress={()=>{
      const draft=prepare()
      if (!draft) return
      const {questions}=shareTest(draft.catalog,draft.test).data
      download({format:'folio-worksheet',version:1,title:draft.test.title,
        questions:questions.map(({prompt,passage,options})=>({prompt,passage,options}))})
    }}>{t('ໃບຝຶກບໍ່ມີເຉລີຍ','Student worksheet without keys','ใบงานนักเรียนไม่มีเฉลย')}</Btn>
    <Btn onPress={() => {
    const draft = prepare()
    if (draft) download(shareTest(draft.catalog, draft.test))
  }}>
    {t('ສົ່ງອອກຊຸດຄູພ້ອມເຉລີຍ', 'Teacher JSON with keys','ชุดครู JSON พร้อมเฉลย')}
  </Btn></Row>
}

export function BackupSummary({incoming}) {
  const {state,t}=useStudy()
  const labels = {
    review:t('ມື້ທີ່ທົບທວນ','Review days','วันที่ทบทวน'), dictation:t('ຂຽນຕາມສຽງ','Dictation','เขียนตามเสียง'),
    flashcards:t('ບັດຄຳ','Flashcards','บัตรคำ'),
    notes:t('ບັນທຶກ','Notes','โน้ต'),archive:t('ສະສົມ','Portfolio','ผลงาน'),revisions:t('ຄຳແປ','Translations','คำแปล'),
    results:t('ຜົນສອບ','Results','ผลสอบ'),lessons:t('ບົດຮຽນ','Lessons','บทเรียน'),
    words:t('ຄຳສັບ','Words','คำศัพท์'),drafts:t('ຮ່າງ','Drafts','ร่าง'),questions:t('ຄຳຖາມ','Questions','คำถาม'),sets:t('ຊຸດຝຶກ','Tests','ชุดฝึก'),
  }
  return <>
    <Txt bold>{t('ປັດຈຸບັນ / ນຳເຂົ້າ / ໃໝ່ / ຊ້ຳ / ຈະຫາຍຖ້າແທນທີ່','Current / Incoming / New / Same ID / Lost if replaced','ปัจจุบัน / นำเข้า / ใหม่ / รหัสซ้ำ / หายหากแทนที่')}</Txt>
    {compareBackup(state,incoming).map(v=><Muted key={v.name}>{labels[v.name]} · {v.current} / {v.incoming} / {v.added} / {v.overlap} / {v.removed}</Muted>)}
  </>
}

export default function DataBackup({ testsOnly = false }) {
  const { state, t, commit, refresh, go } = useStudy()
  const [preview,setPreview]=useState(null)
  const input = useRef(null)
  const [status, setStatus] = useState('')
  if (Platform.OS !== 'web') return null

  async function load(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setPreview(null)
    setStatus('')
    let data
    try {
      data = parseFile(await file.text(), testsOnly)
    } catch {
      setStatus('invalid')
      return
    }
    if (!testsOnly) {setPreview(data); return}
    const changes = testsOnly ? { catalog: mergeTest(state.catalog, data, randomUUID) } : data
    setStatus(commit(changes) ? 'loaded' : 'failed')
    refresh()
  }
  function reset() {
    if (!window.confirm(t('ລ້າງຜົນສອບ ການສອບທີ່ຍັງບໍ່ຈົບ ລະດັບ ແລະ ສະຖິຕິການຝຶກບໍ? ຈະເກັບບັນທຶກ ຮ່າງ ຄຳສັບທີ່ບັນທຶກ ແລະ ຊຸດຝຶກໄວ້.',
      'Clear exam history, active tests, level and practice progress? Notes, drafts, saved words and teacher tests will be kept.'))) return
    setStatus(commit(resetProgress(state)) ? 'reset' : 'failed')
    refresh()
  }

  return <Card>
    <Txt bold size="section">{testsOnly ? t('ແບ່ງປັນຊຸດຝຶກ JSON', 'Share test JSON') : t('ຂໍ້ມູນ ແລະ ການສຳຮອງ', 'Data & Backup')}</Txt>
    <Muted>{testsOnly
      ? t('ເປີດຊຸດຝຶກເພື່ອສົ່ງອອກພ້ອມເຉລີຍ. ນຳເຂົ້າເປັນສຳເນົາໃໝ່.', 'Open a test to export it with its answer keys. Imports add a new copy.')
      : t('ໄຟລ໌ສຳຮອງລວມທັງບັນທຶກສ່ວນຕົວ. ເກັບໄວ້ໃຫ້ປອດໄພ.', 'Backups include private notes and drafts. Keep the file safe.')}</Muted>
    <input ref={input} hidden type="file" accept=".json,application/json" onChange={load} />
    <Row>
      {!testsOnly && <Btn primary onPress={() => download(backup(state))}>{t('ສົ່ງອອກ JSON', 'Export JSON')}</Btn>}
      <Btn onPress={() => input.current.click()}>{testsOnly ? t('ນຳເຂົ້າຊຸດຝຶກ JSON', 'Import test JSON') : t('ນຳເຂົ້າ JSON', 'Import JSON')}</Btn>
      {!testsOnly && <Btn onPress={reset}>{t('ລ້າງຄວາມຄືບໜ້າ', 'Reset progress')}</Btn>}
      {testsOnly && status === 'loaded' && <Btn onPress={() => go('library')}>{t('ຝຶກສອບ', 'Mock exams')}</Btn>}
    </Row>
    {preview && <>
      <BackupSummary incoming={preview} />
      <Muted>{t('ຈະແທນທີ່ທຸກຢ່າງ ລວມທັງການສອບທີ່ຄ້າງ','Replaces all data, including active attempts. Save the downloaded copy securely.','แทนที่ข้อมูลทั้งหมดรวมถึงข้อสอบที่ค้าง เก็บไฟล์สำรองที่ดาวน์โหลดไว้ให้ปลอดภัย')}</Muted>
      <Btn disabled={state.storageIssue} onPress={()=>{
        download(backup(state))
        setStatus(commit(preview)?'loaded':'failed')
        setPreview(null)
        refresh()
      }}>{t('ສຳຮອງແລ້ວແທນທີ່','Back up and replace','สำรองแล้วแทนที่')}</Btn>
      <Btn onPress={()=>setPreview(null)}>{t('ຍົກເລີກ','Cancel')}</Btn>
    </>}
    {!!status && <Muted accessibilityLiveRegion="polite">{{
      invalid: t('ໄຟລ໌ບໍ່ຖືກຕ້ອງ. ຂໍ້ມູນບໍ່ປ່ຽນແປງ.', 'Invalid file. No data changed.'),
      loaded: t('ນຳເຂົ້າແລ້ວ', 'Import complete.'),
      reset: t('ລ້າງຄວາມຄືບໜ້າແລ້ວ', 'Progress reset.'),
      failed: t('ບັນທຶກບໍ່ໄດ້. ກວດພື້ນທີ່ເກັບຂໍ້ມູນ.', 'Could not save. Check device storage.'),
    }[status]}</Muted>}
  </Card>
}
