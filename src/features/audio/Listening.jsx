import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Platform, View } from 'react-native'
import * as Speech from 'expo-speech'
import { Headphones, Keyboard, Repeat, Square } from 'lucide-react-native'
import { Btn, Card, Heading, LevelBadge, Muted, Row, Txt, useStudy } from '../../components/ui'
import { VoiceSelector, useEnglishVoice } from './VoiceSelector'
import { Reveal } from '../../components/Motion'
import { levels } from '../../core/practice'
import { listeningLessons } from '../../content/listening'
import { audioEntry } from './audioCatalog'
import { audioUrl, useAudioManifest } from './useAudioManifest'
import { AnswerOption } from '../../components/AnswerFeedback'
import { dictationRoute, sentences } from './dictation'
import DictationExercise from './DictationExercise'

export default function Listening({ id, mode, part }) {
  const { t, state, go } = useStudy()
  const selected = listeningLessons.find(l => l.id === id) || listeningLessons[0]
  const dictating = mode === 'dictation' || id === 'dictation'
  const setSelected = l => go(dictating ? dictationRoute(l) : 'listen/' + l.id)
  const list = listeningLessons.filter(l => l.level === selected.level)
  const index = list.indexOf(selected)
  const parts = sentences.get(selected.id)
  const sentence = parts[Number(part)] || parts[0]
  const completed = lesson => dictating
    ? sentences.get(lesson.id).every(s => state.dictation[s.id]?.correct)
    : state.listening[lesson.id]
  const manifest = useAudioManifest()
  return <>
    <Heading title={t('ຝຶກຟັງ', 'Listening studio')} sub={dictating
      ? t('ຟັງທີລະປະໂຫຍກ ແລ້ວພິມສິ່ງທີ່ໄດ້ຍິນ', 'Listen to one sentence at a time and type what you hear.', 'ฟังทีละประโยคแล้วพิมพ์ตามที่ได้ยิน')
      : t('ຟັງ ແລ້ວຕອບຄຳຖາມ. ລອງຟັງກ່ອນເປີດຂໍ້ຄວາມ.', 'Listen and answer. Try listening before revealing the transcript.')} />
    <Row>
      <Btn icon={Headphones} selected={!dictating} onPress={() => go('listen/' + selected.id)}>{t('ຟັງແລ້ວຕອບ', 'Listen & answer', 'ฟังแล้วตอบ')}</Btn>
      <Btn icon={Keyboard} selected={dictating} onPress={() => go(dictationRoute(selected, sentence.index))}>{t('ຂຽນຕາມສຽງ', 'Dictation', 'เขียนตามเสียง')}</Btn>
    </Row>
    <Row>{levels.map(level => <Btn key={level} level={level} selected={selected.level === level}
      onPress={() => setSelected(listeningLessons.find(l => l.level === level))}>{level}</Btn>)}</Row>
    <Muted>{list.filter(completed).length} / {list.length} · {t('ຕອບຖືກແລ້ວ', 'Answered correctly')}</Muted>
    <Row>{list.map((lesson, i) => <Btn key={lesson.id} selected={i === index} label={t(...lesson.title)}
      onPress={() => setSelected(lesson)}>{i + 1}{completed(lesson) ? ' ✓' : ''}</Btn>)}</Row>
    {dictating ? <DictationExercise key={sentence.id} sentence={sentence} parts={parts} next={list[index + 1]}>
      <ListeningPlayer text={sentence.text} repeatable />
    </DictationExercise> : <Exercise key={selected.id} lesson={selected} entry={audioEntry(manifest, selected.id, selected.text)} />}
    <Row>
      <Btn disabled={index === 0} onPress={() => setSelected(list[index - 1])}>{t('ກ່ອນໜ້າ', 'Previous')}</Btn>
      <Muted>{index + 1} / {list.length}</Muted>
      <Btn disabled={index === list.length - 1} onPress={() => setSelected(list[index + 1])}>{t('ຕໍ່ໄປ', 'Next')}</Btn>
      {selected.lessonId && <Btn onPress={() => go('lesson/' + selected.lessonId)}>{t('ອ່ານແລະຂຽນ', 'Read & write')}</Btn>}
    </Row>
  </>
}

export function ListeningPlayer({ text, entry, children, repeatable=false }) {
  const { t, state, save, slowListening: slow, setSlowListening: setSlow } = useStudy()
  const speed = state.preferences.dictationSpeed || 1
  const [error, setError] = useState('')
  const [audioFailed, setAudioFailed] = useState(false)
  useEffect(() => setAudioFailed(false), [entry?.file])
  const audio = useRef(null)
  const attachAudio = useCallback(element => {
    if (!element) audio.current?.pause()
    audio.current = element
  }, [])
  const { voices, voice } = useEnglishVoice()
  const hasClip = Platform.OS === 'web' && !!entry && !audioFailed
  const ready = hasClip && !voice
  const generation = useRef(0)
  const loop = useRef(false)
  const [repeating, setRepeating] = useState(false)
  const stop = () => {
    generation.current++
    return Speech.stop().catch(() => {})
  }
  function stopLoop() {
    loop.current = false
    setRepeating(false)
    stop()
  }
  useEffect(() => { if (audio.current) audio.current.playbackRate = slow ? 0.75 : 1 }, [slow, ready])
  useEffect(() => () => {
    stop()
    audio.current?.pause()
  }, [])
  async function speak(rate = repeatable ? speed : slow ? 0.7 : 0.9) {
    setError('')
    const stopped = stop()
    const token = generation.current
    const failed = () => {
      if (token !== generation.current) return
      loop.current = false
      setRepeating(false)
      setError(t('ບໍ່ສາມາດຫຼິ້ນສຽງໄດ້', 'Audio is unavailable on this device.', 'อุปกรณ์นี้ไม่สามารถเล่นเสียงได้'))
    }
    await stopped
    if (token !== generation.current) return
    if (Platform.OS === 'web' && (!window.speechSynthesis || !window.SpeechSynthesisUtterance)) return failed()
    try {
      const play = () => Speech.speak(text, {
        onDone: () => { if (loop.current && generation.current === token) play() },
        language: voice?.lang || 'en-US', voice: voice?.voiceURI, rate,
        onError: failed,
      })
      play()
    } catch { failed() }
  }
  return <>
    <VoiceSelector voices={voices} voice={voice} stop={stopLoop} hasClip={hasClip} />
    {!!error && <Txt accessibilityRole="alert">{error}</Txt>}
    {repeatable ?
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
        <Row>
          <Btn primary icon={Headphones} onPress={() => speak()}>{t('ຟັງ', 'Listen', 'ฟัง')}</Btn>
          <Btn icon={Repeat} selected={repeating} style={{ width: 'auto' }} onPress={() => {
            if (loop.current) return stopLoop()
            loop.current = true
            setRepeating(true)
            speak()
          }}>{t('ຟັງຊ້ຳ', 'Loop', 'วนซ้ำ')}</Btn>
          <Btn icon={Square} onPress={stopLoop}>{t('ຢຸດ', 'Stop', 'หยุด')}</Btn>
        </Row>
        <Row><Muted>{t('ຄວາມໄວ', 'Speed', 'ความเร็ว')}</Muted>
          {[0.75, 1, 1.25].map(rate => <Btn key={rate} selected={rate === speed} onPress={() => {
            state.preferences.dictationSpeed = rate
            save('preferences')
            if (loop.current) speak(rate)
            else stop()
          }}>{rate}×</Btn>)}
        </Row>
      </View>
    : <>
      <Muted>{ready
        ? t('ສຽງສ້າງໂດຍ AI ຈາກ OpenAI', 'AI-generated voice by OpenAI')
        : t('ສຽງຈາກອຸປະກອນ', 'Device voice')}</Muted>
      {ready ? <audio controls preload="metadata" aria-label="OpenAI listening audio"
        ref={attachAudio}
        src={audioUrl(entry.file)}
        onError={() => setAudioFailed(true)} style={{ width: '100%' }} />
        : <Row><Btn primary icon={Headphones} onPress={() => speak()}>{t('ຟັງ', 'Listen / replay')}</Btn><Btn icon={Square} onPress={stopLoop}>{t('ຢຸດ', 'Stop')}</Btn></Row>}
      <Row><Btn selected={slow} onPress={() => { stop(); setSlow(!slow) }}>{slow ? t('ຊ້າ', 'Slow') : t('ປົກກະຕິ', 'Normal speed')}</Btn>
        {children}</Row>
    </>}
  </>
}

function Exercise({ lesson, entry }) {
  const { t, state, save, activity, p, ui } = useStudy()
  const [reveal, setReveal] = useState(false)
  const draft = state.audioQuiz[lesson.id]
  const answer = lesson.options.includes(draft?.option) ? lesson.options.indexOf(draft.option) : null
  const checked = answer !== null && draft.checked
  function update(index, checked = false) {
    if (index === null) delete state.audioQuiz[lesson.id]
    else state.audioQuiz[lesson.id] = {option:lesson.options[index],checked}
    save('audioQuiz')
  }
  return <Card>
    <Row>
      <Txt bold size="section">{t('ຟັງຢ່າງຕັ້ງໃຈ', 'Listen closely')}</Txt>
      <Row><LevelBadge level={lesson.level} /><Muted style={{ flexShrink: 1 }}>{t(...lesson.title)}</Muted></Row>
    </Row>
    <ListeningPlayer text={lesson.text} entry={entry}>
      <Btn selected={reveal} onPress={() => setReveal(!reveal)}>{reveal ? t('ເຊື່ອງຂໍ້ຄວາມ', 'Hide transcript') : t('ເບິ່ງຂໍ້ຄວາມ', 'Show transcript')}</Btn>
    </ListeningPlayer>
    {reveal && <Reveal kind="detail" accessibilityLiveRegion="polite" dataSet={{ transcript: lesson.id }}
      style={{ backgroundColor: p.tint, padding: 12, borderRadius: ui.controlRadius }}>
      <Txt>{lesson.text}</Txt>
    </Reveal>}
    <Txt bold>{lesson.question}</Txt>
    <View style={{ gap: 8 }}>{lesson.options.map((option, i) => (
      <AnswerOption key={option} selected={answer === i} disabled={checked}
        checked={checked} correct={i === lesson.answer} onPress={() => update(i)}>{option}</AnswerOption>
    ))}</View>
    <Row><Btn primary style={{ width: 'auto' }} disabled={answer === null || checked} onPress={() => {
      update(answer, true)
      activity('Listening', Number(answer === lesson.answer))
      if (answer === lesson.answer) {
        state.listening[lesson.id] = true
        save('listening')
      }
    }}>{t('ກວດຄຳຕອບ', 'Check answer')}</Btn>
      {checked && <Btn onPress={() => { update(null); setReveal(false) }}>{t('ລອງອີກຄັ້ງ', 'Try again')}</Btn>}</Row>
    {checked && <Reveal kind="detail" style={{ gap: 6 }}>
      {lesson.evidence && <Muted>{t(...lesson.evidence)}</Muted>}
    </Reveal>}
  </Card>
}
