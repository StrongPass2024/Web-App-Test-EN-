import React, { useEffect, useState } from 'react'
import { Platform } from 'react-native'
import { Muted, useStudy } from '../../components/ui'

export function useEnglishVoice() {
  const { state } = useStudy()
  const [voices, setVoices] = useState([])
  useEffect(() => {
    if (Platform.OS !== 'web') return
    const synth = window.speechSynthesis
    if (!synth?.getVoices) return
    const update = () => setVoices(synth.getVoices())
    update()
    synth.addEventListener?.('voiceschanged', update)
    return () => synth.removeEventListener?.('voiceschanged', update)
  }, [])
  const english = voices.filter(v => /^en\b/i.test(v.lang))
  return {
    voices: english,
    voice: english.find(v => v.voiceURI === state.voice),
    lao: voices.find(v => /^lo\b/i.test(v.lang)),
    thai: voices.find(v => /^th\b/i.test(v.lang)),
  }
}

export function VoiceSelector({ voices, voice, stop, hasClip }) {
  const { p, ui, state, save, t } = useStudy()
  if (Platform.OS !== 'web') return null
  const label = t('ເລືອກສຽງອ່ານ', 'Reading voice')
  return <>
    <Muted>{label} · {t('ສຽງທີ່ມີຂຶ້ນກັບອຸປະກອນ', 'Available voices depend on your device.')}</Muted>
    <select aria-label={label} value={voice?.voiceURI || ''} onChange={event => {
      stop()
      state.voice = event.target.value
      save('voice')
    }} style={{ background: p.input, border: '1px solid ' + p.line, borderRadius: ui.controlRadius,
      color: p.ink, width: '100%', padding: '6px 10px', minHeight: ui.controlHeight,
      ...ui.fieldText, lineHeight: '1.65' }}>
      <option value="">{hasClip ? t('ສຽງບົດຮຽນ', 'Lesson audio') : t('ສຽງມາດຕະຖານ', 'Device default')}</option>
      {voices.map((v, i) => <option key={v.voiceURI + i} value={v.voiceURI}>{v.name} ({v.lang})</option>)}
    </select>
  </>
}
