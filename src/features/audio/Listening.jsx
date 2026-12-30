import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Platform, View } from 'react-native'
import * as Speech from 'expo-speech'
import { Headphones, Square } from 'lucide-react-native'
import { Btn, Card, Heading, Input, LevelBadge, Muted, Row, Txt, useStudy } from '../../components/ui'
import { VoiceSelector, useEnglishVoice } from './VoiceSelector'
import { Reveal } from '../../components/Motion'
import { levels } from '../../core/practice'
import { listeningLessons } from '../../content/listening'
import { audioEntry } from './audioCatalog'
import { audioUrl, useAudioManifest } from './useAudioManifest'
import { AnswerFeedback, AnswerOption } from '../../components/AnswerFeedback'

export default function Listening({ id }) {
  const { t, state, go } = useStudy()
  const selected = listeningLessons.find(l => l.id === id) || listeningLessons[0]
  const setSelected = l => go('listen/' + l.id)
  const list = listeningLessons.filter(l => l.level === selected.level)
  const index = list.indexOf(selected)
  const manifest = useAudioManifest()
  return <>
    <Heading title={t('ຝຶກຟັງ', 'Listening studio')} sub={t('ຟັງ ແລ້ວຕອບຄຳຖາມ. ລອງຟັງກ່ອນເປີດຂໍ້ຄວາມ.', 'Listen and answer. Try listening before revealing the transcript.')} />
    <Row>{levels.map(level => <Btn key={level} level={level} selected={selected.level === level}
      onPress={() => setSelected(listeningLessons.find(l => l.level === level))}>{level}</Btn>)}</Row>
    <Muted>{list.filter(l => state.listening[l.id]).length} / {list.length} · {t('ຕອບຖືກແລ້ວ', 'Answered correctly')}</Muted>
    <Row>{list.map((lesson, i) => <Btn key={lesson.id} selected={i === index} label={t(...lesson.title)}
      onPress={() => setSelected(lesson)}>{i + 1}{state.listening[lesson.id] ? ' ✓' : ''}</Btn>)}</Row>
    <Exercise key={selected.id} lesson={selected} entry={audioEntry(manifest, selected.id, selected.text)} />
    <Row>
      <Btn disabled={index === 0} onPress={() => setSelected(list[index - 1])}>{t('ກ່ອນໜ້າ', 'Previous')}</Btn>
      <Muted>{index + 1} / {list.length}</Muted>
      <Btn disabled={index === list.length - 1} onPress={() => setSelected(list[index + 1])}>{t('ຕໍ່ໄປ', 'Next')}</Btn>
      {selected.lessonId && <Btn onPress={() => go('lesson/' + selected.lessonId)}>{t('ອ່ານແລະຂຽນ', 'Read & write')}</Btn>}
    </Row>
  </>
}

export function ListeningPlayer({ text, entry, children, repeatable=false }) {
  const { t, slowListening: slow, setSlowListening: setSlow } = useStudy()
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
  const [repeating,setRepeating]=useState(false)
  const stop = () => {
    generation.current++
    return Speech.stop().catch(() => {})
  }
  useEffect(() => { if (audio.current) audio.current.playbackRate = slow ? 0.75 : 1 }, [slow, ready])
  useEffect(() => () => {
    stop()
    audio.current?.pause()
  }, [])
  async function speak() {
    setError('')
    const stopped = stop()
    const token = generation.current
    const failed = () => {
      if (token === generation.current) setError(t('ບໍ່ສາມາດຫຼິ້ນສຽງໄດ້', 'Audio is unavailable on this device.'))
    }
    await stopped
    if (token !== generation.current) return
    if (Platform.OS === 'web' && (!window.speechSynthesis || !window.SpeechSynthesisUtterance)) return failed()
    try {
      const play=()=>Speech.speak(text, {
        onDone:()=>{if(loop.current && generation.current===token)play()},
        language: voice?.lang || 'en-US', voice: voice?.voiceURI, rate: slow ? 0.7 : 0.9,
        onError: failed,
      })
      play()
    } catch { failed() }
  }
  return <>
    <VoiceSelector voices={voices} voice={voice} stop={stop} hasClip={hasClip} />
    <Muted>{ready
      ? t('ສຽງສ້າງໂດຍ AI ຈາກ OpenAI', 'AI-generated voice by OpenAI')
      : t('ສຽງຈາກອຸປະກອນ', 'Device voice')}</Muted>
    {ready ? <audio controls preload="metadata" aria-label="OpenAI listening audio"
      ref={attachAudio}
      src={audioUrl(entry.file)}
      onError={() => setAudioFailed(true)} style={{ width: '100%' }} />
      : <Row><Btn primary icon={Headphones} onPress={speak}>{t('ຟັງ', 'Listen / replay')}</Btn><Btn icon={Square} onPress={()=>{loop.current=false;setRepeating(false);stop()}}>{t('ຢຸດ', 'Stop')}</Btn></Row>}
    {repeatable && !ready && <Btn selected={repeating} onPress={()=>{
      loop.current=!loop.current
      setRepeating(loop.current)
      if(loop.current)speak()
      else stop()
    }}>{t('ຟັງຊ້ຳ','Loop this sentence','วนเสียงประโยคนี้')}</Btn>}
    <Row><Btn selected={slow} onPress={() => { stop(); setSlow(!slow) }}>{slow ? t('ຊ້າ', 'Slow') : t('ປົກກະຕິ', 'Normal speed')}</Btn>
      {children}</Row>
    {!!error && <Txt accessibilityRole="alert">{error}</Txt>}
  </>
}

function Exercise({ lesson, entry }) {
  const { t, state, save, activity } = useStudy()
  const [part,select]=useState(-1)
  const [dictation,write]=useState('')
  const [show,check]=useState(false)
  const segments=lesson.text.split(/(?<=[.!?])\s+/)
  const clean=v=>v.toLowerCase().replace(/[^a-z0-9 ]/g,'').trim().replace(/\s+/g,' ')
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
    <Row><Muted>{t('ຂຽນຕາມສຽງ','Dictation','เขียนตามเสียง')}</Muted>
      {segments.map((_,i)=><Btn key={i} selected={part===i} onPress={()=>{select(part===i?-1:i);write('');check(false)}}>{i+1}</Btn>)}
    </Row>
    {part>=0 && <>
      <ListeningPlayer key={part} repeatable text={segments[part]}/>
      <Input label={t('ພິມຕາມສຽງ','Type what you hear','พิมพ์ตามที่ได้ยิน')} value={dictation} onChangeText={v=>{write(v);check(false)}}/>
      <Btn disabled={!dictation.trim()} onPress={()=>check(true)}>{t('ກວດ','Check')}</Btn>
      {show && <AnswerFeedback ok={clean(dictation) === clean(segments[part])}
        value={dictation} answer={segments[part]} />}
    </>}
    {reveal && <Reveal kind="detail"><Txt>{lesson.text}</Txt></Reveal>}
    <Txt bold>{lesson.question}</Txt>
    <View style={{ gap: 8 }}>{lesson.options.map((option, i) => (
      <AnswerOption key={option} selected={answer === i} disabled={checked}
        checked={checked} correct={i === lesson.answer} onPress={() => update(i)}>{option}</AnswerOption>
    ))}</View>
    <Row><Btn primary disabled={answer === null || checked} onPress={() => {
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
