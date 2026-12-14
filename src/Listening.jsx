import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Platform, View } from 'react-native'
import * as Speech from 'expo-speech'
import { Headphones, Square } from 'lucide-react-native'
import { Btn, Card, Heading, Muted, Row, Txt, useStudy } from './ui'
import { listeningLessons } from './listening'

export default function Listening() {
  const { t } = useStudy()
  const [index, setIndex] = useState(0)
  const [manifest, setManifest] = useState({})
  useEffect(() => {
    if (Platform.OS !== 'web') return
    const controller = new AbortController()
    fetch(new URL('audio/listening/manifest.json', window.location.href), { signal: controller.signal })
      .then(r => r.ok ? r.json() : {})
      .then(setManifest).catch(() => {})
    return () => controller.abort()
  }, [])
  return <>
    <Heading title={t('ຝຶກຟັງ', 'Listening studio')} sub={t('ຟັງ ແລ້ວຕອບຄຳຖາມ. ລອງຟັງກ່ອນເປີດຂໍ້ຄວາມ.', 'Listen and answer. Try listening before revealing the transcript.')} />
    <Row>{listeningLessons.map((lesson, i) => <Btn key={lesson.id} selected={i === index} onPress={() => setIndex(i)}>{i + 1}. {t(...lesson.title)}</Btn>)}</Row>
    <Exercise key={index} lesson={listeningLessons[index]} entry={manifest[listeningLessons[index].id]} />
    <Row>
      <Btn disabled={index === 0} onPress={() => setIndex(index - 1)}>{t('ກ່ອນໜ້າ', 'Previous')}</Btn>
      <Muted>{index + 1} / {listeningLessons.length}</Muted>
      <Btn disabled={index === listeningLessons.length - 1} onPress={() => setIndex(index + 1)}>{t('ຕໍ່ໄປ', 'Next')}</Btn>
    </Row>
  </>
}

function Exercise({ lesson, entry }) {
  const { t, p } = useStudy()
  const [reveal, setReveal] = useState(false)
  const [answer, setAnswer] = useState(null)
  const [checked, setChecked] = useState(false)
  const [slow, setSlow] = useState(false)
  const [error, setError] = useState('')
  const [audioFailed, setAudioFailed] = useState(false)
  const audio = useRef(null)
  const attachAudio = useCallback(element => {
    if (!element) audio.current?.pause()
    audio.current = element
  }, [])
  const ready = Platform.OS === 'web' && entry?.text === lesson.text && /^\w[\w-]*\.wav$/.test(entry?.file || '') && !audioFailed
  useEffect(() => { if (audio.current) audio.current.playbackRate = slow ? 0.75 : 1 }, [slow, ready])
  useEffect(() => () => {
    Speech.stop().catch(() => {})
    audio.current?.pause()
  }, [])
  function speak() {
    setError('')
    Speech.stop().then(() => Speech.speak(lesson.text, {
      language: 'en-US', rate: slow ? 0.7 : 0.9,
      onError: () => setError(t('ບໍ່ສາມາດຫຼິ້ນສຽງໄດ້', 'Audio is unavailable on this device.')),
    })).catch(() => setError(t('ບໍ່ສາມາດຫຼິ້ນສຽງໄດ້', 'Audio is unavailable on this device.')))
  }
  return <Card>
    <Muted>{lesson.level} · {t(...lesson.title)}</Muted>
    <Txt bold size={22}>{t('ຟັງຢ່າງຕັ້ງໃຈ', 'Listen closely')}</Txt>
    <Muted>{ready
      ? t('ສຽງສ້າງໂດຍ AI ຈາກ OpenAI', 'AI-generated voice by OpenAI')
      : t('ສຽງຈາກອຸປະກອນ — ສຽງ OpenAI ຍັງບໍ່ພ້ອມ', 'Device voice — OpenAI audio is not available yet.')}</Muted>
    {ready ? <audio controls preload="metadata" aria-label="OpenAI listening audio"
      ref={attachAudio}
      src={new URL('audio/listening/' + entry.file, window.location.href).href}
      onError={() => setAudioFailed(true)} style={{ width: '100%' }} />
      : <Row><Btn primary icon={Headphones} onPress={speak}>{t('ຟັງ', 'Listen / replay')}</Btn><Btn icon={Square} onPress={() => Speech.stop()}>{t('ຢຸດ', 'Stop')}</Btn></Row>}
    <Row><Btn selected={slow} onPress={() => { Speech.stop(); setSlow(!slow) }}>{slow ? t('ຊ້າ', 'Slow') : t('ປົກກະຕິ', 'Normal speed')}</Btn>
      <Btn selected={reveal} onPress={() => setReveal(!reveal)}>{reveal ? t('ເຊື່ອງຂໍ້ຄວາມ', 'Hide transcript') : t('ເບິ່ງຂໍ້ຄວາມ', 'Show transcript')}</Btn></Row>
    {!!error && <Txt accessibilityRole="alert">{error}</Txt>}
    {reveal && <Txt>{lesson.text}</Txt>}
    <Txt bold>{lesson.question}</Txt>
    <View style={{ gap: 8 }}>{lesson.options.map((option, i) => <Btn key={option} selected={answer === i} disabled={checked} onPress={() => setAnswer(i)}>{option}</Btn>)}</View>
    <Row><Btn primary disabled={answer === null || checked} onPress={() => setChecked(true)}>{t('ກວດຄຳຕອບ', 'Check answer')}</Btn>
      {checked && <Btn onPress={() => { setChecked(false); setAnswer(null); setReveal(false) }}>{t('ລອງອີກຄັ້ງ', 'Try again')}</Btn>}</Row>
    {checked && <Txt accessibilityLiveRegion="polite" color={p.brand}>{answer === lesson.answer ? t('ຖືກຕ້ອງ!', 'Correct!') : t('ຄຳຕອບທີ່ຖືກ: ', 'Correct answer: ') + lesson.options[lesson.answer]}</Txt>}
  </Card>
}
