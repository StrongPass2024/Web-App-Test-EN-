import React, { useRef, useState } from 'react'
import { Platform } from 'react-native'
import { randomUUID } from 'expo-crypto'
import { Btn, Card, Muted, Row, Txt, useStudy } from './ui'
import { backup, mergeTest, parseFile, resetProgress, shareTest } from './storageBackup'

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
  return <Btn onPress={() => {
    const draft = prepare()
    if (draft) download(shareTest(draft.catalog, draft.test))
  }}>
    {t('ສົ່ງອອກຊຸດຝຶກ JSON', 'Export test JSON')}
  </Btn>
}

export default function DataBackup({ testsOnly = false }) {
  const { state, t, commit, refresh, go } = useStudy()
  const input = useRef(null)
  const [status, setStatus] = useState('')
  if (Platform.OS !== 'web') return null

  async function load(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setStatus('')
    let data
    try {
      data = parseFile(await file.text(), testsOnly)
    } catch {
      setStatus('invalid')
      return
    }
    if (!testsOnly && !window.confirm(t('ຂຽນທັບຂໍ້ມູນ Folio ທັງໝົດໃນອຸປະກອນນີ້ບໍ?', 'Replace all Folio data on this device with this backup?'))) return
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
    <Txt bold size={20}>{testsOnly ? t('ແບ່ງປັນຊຸດຝຶກ JSON', 'Share test JSON') : t('ຂໍ້ມູນ ແລະ ການສຳຮອງ', 'Data & Backup')}</Txt>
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
    {!!status && <Muted accessibilityLiveRegion="polite">{{
      invalid: t('ໄຟລ໌ບໍ່ຖືກຕ້ອງ. ຂໍ້ມູນບໍ່ປ່ຽນແປງ.', 'Invalid file. No data changed.'),
      loaded: t('ນຳເຂົ້າແລ້ວ', 'Import complete.'),
      reset: t('ລ້າງຄວາມຄືບໜ້າແລ້ວ', 'Progress reset.'),
      failed: t('ບັນທຶກບໍ່ໄດ້. ກວດພື້ນທີ່ເກັບຂໍ້ມູນ.', 'Could not save. Check device storage.'),
    }[status]}</Muted>}
  </Card>
}
