import {KeepClip} from './Recordings'
import React, { useEffect, useRef, useState } from 'react'
import { AppState, Platform, View } from 'react-native'
import * as Speech from 'expo-speech'
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioRecorder,
} from 'expo-audio'
import { Headphones, Mic, Play, Square, Volume2 } from 'lucide-react-native'
import { Reveal, VoiceActivity } from '../../components/Motion'
import { AnswerMark } from '../../components/AnswerFeedback'
import { useEnglishVoice, VoiceSelector } from './VoiceSelector'
import { recordingWarning, wordsOf, compareSpeech, recognize, pronunciation, speechAnswer } from './speechPractice'
import { course } from '../../content/curriculum'
import { audioEntry, speakingAudioId } from './audioCatalog'
import { audioUrl, useAudioManifest } from './useAudioManifest'
import { Btn, Card, Heading, Input, LinkRow, Muted, Row, Txt, useStudy } from '../../components/ui'
export default function Speaking({ id }) {
  const manifest = useAudioManifest()
  const { t, go } = useStudy(),
    [l, choose] = useState(
      () => course.find((s) => s.id === id) || course.find((s) => s.id === 'at-the-cafe'),
    ),
    [idx, setIdx] = useState(0),
    [picker, setPicker] = useState(false),
    [query, setQuery] = useState('')
  return (
    <>
      <Heading
        title={t('ຫ້ອງຝຶກອອກສຽງ', 'Speaking studio')}
        sub={t(
          'ຟັງປະໂຫຍກ ແລ້ວອັດສຽງຂອງເຈົ້າເພື່ອຟັງທຽບ.',
          'Listen to a phrase, record your turn and compare the rhythm.',
        )}
      />
      <Row>
        <Btn onPress={() => setPicker(!picker)}>
          {picker ? t('ປິດລາຍການ', 'Close list') : t('ເລືອກບົດຮຽນ', 'Choose lesson')}
        </Btn>
        <Btn onPress={() => go('lesson/' + l.id)}>{t('ອ່ານບົດຮຽນ', 'Read lesson')}</Btn>
      </Row>
      {picker ? (
        <Card>
          <Input label={t('ຄົ້ນຫາ', 'Search')} value={query} onChangeText={setQuery} />
          {course
            .filter((s) => s.title.join(' ').toLowerCase().includes(query.toLowerCase()))
            .map((s) => (
              <LinkRow
                key={s.id}
                title={t(...s.title)}
                onPress={() => {
                  choose(s)
                  setIdx(0)
                  setPicker(false)
                }}
              />
            ))}
        </Card>
      ) : (
        <>
          <Muted>
            {t(...l.title)} · {idx + 1}/{l.examples.length}
          </Muted>
          <Voice showVoiceSelector phraseId={l.id + '-' + idx} key={l.id + idx} ex={l.examples[idx]} entry={audioEntry(manifest, speakingAudioId(l.id, idx), l.examples[idx].text)} />
          <Row>
            <Btn disabled={idx === 0} onPress={() => setIdx(idx - 1)}>
              {t('ກ່ອນໜ້າ', 'Previous')}
            </Btn>
            <Btn disabled={idx + 1 === l.examples.length} onPress={() => setIdx(idx + 1)}>
              {t('ປະໂຫຍກຕໍ່ໄປ', 'Next phrase')}
            </Btn>
          </Row>
        </>
      )}
    </>
  )
}
export function Voice({ phraseId, ex, entry, answer, onAnswer, showVoiceSelector }) {
  const exam = !!onAnswer
  const Container = exam ? React.Fragment : Card
  const { t, state, p, activity, persist } = useStudy(),
    [phase, setPhase] = useState('idle'),
    [note, setNote] = useState(''),
    [clip, setClip] = useState(''),
    [words, setWords] = useState(false),
    [nativeVoices, setNativeVoices] = useState([])
  const { voices, voice, lao: webLao, thai: webThai } = useEnglishVoice()
  const [warning,warn]=useState('')
  useEffect(()=>{
    warn('')
    if (Platform.OS!=='web' || !clip.startsWith('blob:') || !window.AudioContext)return
    let live=true
    async function inspect(){
      const context=new window.AudioContext()
      try{
        const data=await (await fetch(clip)).arrayBuffer()
        const audio=await context.decodeAudioData(data)
        if(live)warn(recordingWarning(audio.getChannelData(0),audio.sampleRate))
      } finally {await context.close()}
    }
    inspect().catch(()=>{})
    return ()=>{live=false}
  },[clip])
  const [heard, setHeard] = useState('')
  const [unavailable, setUnavailable] = useState(false)
  const cancelRecognition = useRef(null)
  const Engine = Platform.OS === 'web' && (window.SpeechRecognition || window.webkitSpeechRecognition)
  const matches = !exam && heard ? compareSpeech(ex.text, heard) : []
  const player = useAudioPlayer(null),
    recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY)
  const active = useRef(true),
    webAudio = useRef(null),
    recording = useRef(false),
    working = useRef(false),
    timer = useRef(null),
    url = useRef(null),
    generation = useRef(0)
  const canSpeak = Platform.OS !== 'web' || !!(window.speechSynthesis && window.SpeechSynthesisUtterance),
    canRecord =
      Platform.OS !== 'web' ||
      (!!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined')
  const selectedVoice = voice || nativeVoices.find(v => v.identifier === state.voice && /^en\b/i.test(v.language))
  const hasModelAudio = Platform.OS === 'web' && !!entry && !selectedVoice
  const busy = ['waiting', 'recording', 'saving', 'recognizing'].includes(phase)
  const revoke = () => {
    if (Platform.OS === 'web' && url.current?.startsWith('blob:')) URL.revokeObjectURL(url.current)
    url.current = null
  }
  function stopWebAudio() {
    const audio = webAudio.current
    if (!audio) return
    webAudio.current = null
    audio.pause()
    // Cancel any pending load before the recording's blob URL is revoked.
    audio.removeAttribute('src')
    audio.load()
  }
  function silence() {
    generation.current++
    stopWebAudio()
    Speech.stop().catch(() => {})
    player.pause()
  }
  function cancelCheck() {
    cancelRecognition.current?.()
    cancelRecognition.current = null
    if (active.current) setPhase('idle')
  }
  function checkSpeech() {
    if (busy || !Engine) return
    if (!window.confirm(t('ອະນຸຍາດໃຫ້ບຣາວເຊີປະມວນຜົນສຽງອອນລາຍບໍ?',
      'Allow the browser to send this recording for online speech recognition? Cancel to practise locally.',
      'อนุญาตให้เบราว์เซอร์ส่งเสียงไปถอดคำออนไลน์หรือไม่ กดยกเลิกเพื่อฝึกในเครื่อง'))) return
    silence()
    setNote('')
    setHeard('')
    setUnavailable(false)
    setPhase('recognizing')
    cancelRecognition.current = recognize(Engine, transcript => {
      cancelRecognition.current = null
      setPhase('idle')
      setHeard(transcript)
      if (exam) return onAnswer(speechAnswer(ex.text, transcript))
      const result = compareSpeech(ex.text, transcript)
      activity('Speaking', result.filter(v => v.matched).length, result.length)
    }, () => {
      cancelRecognition.current = null
      setUnavailable(true)
      setPhase('idle')
    })
  }
  async function stop() {
    if (!recording.current) return
    recording.current = false
    clearTimeout(timer.current)
    if (active.current) setPhase('saving')
    try {
      await recorder.stop()
      const uri = recorder.uri
      if (active.current && uri) {
        if (Platform.OS !== 'web') player.replace(uri)
        revoke()
        url.current = uri
        setClip(uri)
        if (exam) {
          // A new recording needs its own rating. Never persist the clip or its blob URL.
          setHeard('')
          onAnswer('')
        } else {
          state.spoken[phraseId] = true
          persist('spoken')
          activity()
        }
      } else if (Platform.OS === 'web' && uri?.startsWith('blob:')) URL.revokeObjectURL(uri)
    } catch {
      if (active.current) setNote(t('ອັດສຽງບໍ່ສຳເລັດ', 'Recording failed. Try another take.'))
    } finally {
      working.current = false
      await setAudioModeAsync({ allowsRecording: false }).catch(() => {})
      if (active.current) setPhase('idle')
    }
  }
  useEffect(() => {
    active.current = true
    if (Platform.OS !== 'web')
      Speech.getAvailableVoicesAsync()
        .then((v) => active.current && setNativeVoices(v))
        .catch(() => {})
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') {
        silence()
        if (cancelRecognition.current) cancelCheck()
        setPhase((current) => (current === 'speaking' ? 'idle' : current))
        stop()
      }
    })
    return () => {
      active.current = false
      cancelCheck()
      clearTimeout(timer.current)
      sub.remove()
      generation.current++
      stopWebAudio()
      Speech.stop().catch(() => {})
      stop()
      revoke()
    }
  }, [])
  async function record() {
    if (working.current) return
    working.current = true
    setPhase('waiting')
    setNote('')
    silence()
    try {
      // On web, prepareToRecordAsync requests the microphone for the actual recording.
      if (Platform.OS !== 'web') {
        const perm = await requestRecordingPermissionsAsync()
        if (!perm.granted) throw Error('mic')
      }
      if (!active.current || AppState.currentState === 'background') return
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true })
      await recorder.prepareToRecordAsync()
      recorder.record()
      recording.current = true
      if (!active.current || AppState.currentState === 'background') {
        await stop()
        return
      }
      setPhase('recording')
      timer.current = setTimeout(stop, 30000)
    } catch {
      if (active.current)
        setNote(t('ກວດສິດໄມໂຄຣໂຟນ ແລະ ລອງອີກຄັ້ງ.', 'Check microphone permission and try again.'))
      await setAudioModeAsync({ allowsRecording: false }).catch(() => {})
    } finally {
      if (!recording.current) {
        working.current = false
        if (active.current) setPhase('idle')
      }
    }
  }
  async function speak(text, rate, voice = selectedVoice, useModel = false) {
    silence()
    const token = generation.current
    setNote('')
    const end = () => {
      if (active.current && generation.current === token) setPhase('idle')
    }
    setPhase('speaking')
    if (useModel && hasModelAudio) {
      const audio = new Audio(audioUrl(entry.file))
      webAudio.current = audio
      audio.playbackRate = rate < 0.8 ? 0.75 : 1
      audio.onended = end
      const failed = () => {
        if (!active.current || generation.current !== token) return
        end()
        setNote(t('ເປີດສຽງ OpenAI ບໍ່ໄດ້. ລອງອີກຄັ້ງ.', 'OpenAI audio could not play. Please try again.'))
      }
      audio.onerror = failed
      try { await audio.play() } catch { failed() }
      return
    }
    await Speech.stop().catch(() => {})
    if (!active.current || token !== generation.current) return
    Speech.speak(text, {
      language: voice?.lang || voice?.language || 'en-US',
      voice: voice?.voiceURI || voice?.identifier,
      rate,
      onDone: end,
      onStopped: end,
      onError: () => {
        end()
        if (active.current) setNote(t('ເປີດສຽງອ່ານບໍ່ໄດ້', 'Speech playback is unavailable.'))
      },
    })
  }
  const local = state.lang === 'lo' ? webLao || nativeVoices.find(v => /^lo\b/i.test(v.language))
    : state.lang === 'th' && ex.note?.[2] ? webThai || nativeVoices.find(v => /^th\b/i.test(v.language))
    : undefined
  return (
    <Container>
      <Row>
        <Headphones size={20} color={p.brand} />
        <VoiceActivity active={phase === 'recording' || phase === 'speaking'} color={p.brand} />
      </Row>
      {exam && <Muted>{t('ອ່ານອອກສຽງຕາມຕົວຢ່າງ', 'Read aloud · Model answer')}</Muted>}
      <Reveal kind="slide">
        <Txt bold size="section">
          {ex.text}
        </Txt>
      </Reveal>
      <Txt color={p.brand}>IPA · {pronunciation(ex.text)}</Txt>
      {(exam || showVoiceSelector) && <VoiceSelector voices={voices} voice={voice} hasClip={!!entry} stop={() => {
        silence()
        if (phase === 'speaking') setPhase('idle')
      }} />}
      <Muted>{hasModelAudio
        ? t('ສຽງປະໂຫຍກສ້າງໂດຍ AI ຈາກ OpenAI', 'Phrase voice: AI-generated by OpenAI')
        : t('ສຽງຈາກອຸປະກອນ', 'Device voice')}</Muted>
      <Row>
        <Btn disabled={busy || (!canSpeak && !hasModelAudio)} icon={Volume2} onPress={() => speak(ex.text, 0.95, undefined, true)}>
          {t('ຟັງສຽງ', 'Listen')}
        </Btn>
        <Btn disabled={busy || (!canSpeak && !hasModelAudio)} onPress={() => speak(ex.text, 0.68, undefined, true)}>
          {t('ຟັງຊ້າ', 'Play slowly')}
        </Btn>
        {!exam && <Btn onPress={() => setWords(!words)}>{t('ຝຶກແຍກຄຳ', 'Word practice')}</Btn>}
        {phase === 'speaking' && (
          <Btn
            onPress={() => {
              silence()
              setPhase('idle')
            }}
          >
            {t('ຢຸດສຽງ', 'Stop audio')}
          </Btn>
        )}
      </Row>
      {words && (
        <>
          <Muted>{t('ຝຶກແຍກຄຳ: ສຽງຈາກອຸປະກອນ', 'Word practice: device voice')}</Muted>
          <Row>
            {[...new Set(wordsOf(ex.text))].map((w) => (
              <Btn disabled={busy || !canSpeak} key={w} onPress={() => speak(w, 0.75)}>
                {w} {pronunciation(w)}
              </Btn>
            ))}
          </Row>
        </>
      )}
      {!exam && ex.note && <View className="rounded-xl p-3 gap-2" style={{ backgroundColor: p.tint }}>
        <Txt>{t(...ex.note)}</Txt>
        <Muted>{t('ຄຳອະທິບາຍ: ສຽງຈາກອຸປະກອນ', 'Explanation: device voice')}</Muted>
        <Btn
          disabled={busy || !canSpeak}
          onPress={() => speak(local ? t(...ex.note) : ex.note[1], 0.88, local)}
        >
          {local ? t('ຟັງຄຳອະທິບາຍພາສາລາວ', 'Hear explanation', 'ฟังคำอธิบายภาษาไทย')
            : t('ຟັງຄຳອະທິບາຍເປັນພາສາອັງກິດ', 'Listen to the English explanation', 'ฟังคำอธิบายภาษาอังกฤษ')}
        </Btn>
      </View>}
      {exam && <Muted>{t('ເວົ້າໃຫ້ກົງຢ່າງໜ້ອຍ 80% ຕາມລຳດັບ ຫຼື ອັດສຽງແລ້ວປະເມີນຕົນເອງ.', 'Match at least 80% of the words in order, or record and rate yourself.')}</Muted>}
      {!!Engine && <Row>
        {phase === 'recognizing'
          ? <Btn icon={Square} onPress={cancelCheck}>{t('ກຳລັງຟັງ… ຍົກເລີກ', 'Listening… Cancel')}</Btn>
          : <Btn icon={Mic} disabled={busy} onPress={checkSpeech}>{t('ກວດຄຳທີ່ເວົ້າ', 'Check my speech')}</Btn>}
      </Row>}
      {!!Engine && <Muted>{t('ບຣາວເຊີອາດສົ່ງສຽງໄປປະມວນຜົນອອນລາຍ. ກວດສະເພາະຄຳທີ່ໄດ້ຍິນ.', 'Your browser may process speech online. Feedback compares recognised words only.')}</Muted>}
      {(!Engine || unavailable) && <Muted accessibilityLiveRegion="polite">{unavailable
        ? t('ຈັບຄຳເວົ້າບໍ່ໄດ້. ກວດໄມ ຫຼື ລອງອັດສຽງ.', 'No speech recognised. Check your microphone or try recording.')
        : t('ບໍ່ຮອງຮັບການຈັບຄຳເວົ້າ. ລອງອັດສຽງແລ້ວຟັງທຽບ.', 'Speech recognition unavailable. Record and compare instead.')}</Muted>}
      {!!heard && <Muted accessibilityLiveRegion="polite">{t('ໄດ້ຍິນ', 'Heard')} · {heard}</Muted>}
      {matches.length > 0 && <>
        <Txt bold>{t('ຄຳທີ່ກົງກັນ', 'Words matched')} · {matches.filter(v => v.matched).length}/{matches.length}</Txt>
        <Row>{matches.map(({ word, matched }, i) => <AnswerMark key={i} ok={matched}
          label={word + ' · ' + (matched ? t('ກົງກັນ','Matched','ตรงกัน') : t('ຝຶກອີກ','Practise again','ฝึกอีกครั้ง'))} />)}</Row>
        {matches.some(v => !v.matched) && <AnswerMark ok label={t('ປະໂຫຍກຕົວຢ່າງ','Model sentence','ประโยคตัวอย่าง')}>{ex.text}</AnswerMark>}
      </>}
      <Muted>
        {t(
          'ອັດໄດ້ສູງສຸດ 30 ວິນາທີ. ລອງຟັງທຽບຄຳທີ່ເນັ້ນສຽງ.',
          'Record up to 30 seconds. Compare the stressed words with the model.',
        )}
      </Muted>
      <Row>
        {phase === 'recording' ? (
          <Btn primary icon={Square} onPress={stop}>
            {t('ຢຸດອັດສຽງ', 'Stop recording')}
          </Btn>
        ) : (
          <Btn primary disabled={busy || !canRecord} icon={Mic} onPress={record}>
            {phase === 'waiting'
              ? t('ລໍຖ້າໄມ…', 'Waiting for microphone…')
              : t('ອັດສຽງ', 'Record my voice')}
          </Btn>
        )}
        {!!clip && (
          <Btn
            disabled={busy}
            icon={Play}
            onPress={async () => {
              silence()
              const token = generation.current
              setPhase('idle')
              setNote('')
              try {
                if (Platform.OS === 'web') {
                  // Await play so navigating away while the clip loads can safely cancel it.
                  const audio = new Audio(clip)
                  webAudio.current = audio
                  await audio.play()
                } else {
                  await player.seekTo(0)
                  if (token === generation.current) player.play()
                }
              } catch {
                if (token === generation.current) setNote(t('ເປີດສຽງບໍ່ໄດ້', 'Playback failed.'))
              }
            }}
          >
            {t('ຟັງສຽງຂອງຂ້ອຍ', 'Play my recording')}
          </Btn>
        )}
      </Row>
      {!!warning && <Muted accessibilityLiveRegion="polite">{{
        short:t('ສຽງສັ້ນເກີນໄປ','The recording is very short.','เสียงที่อัดสั้นมาก'),
        quiet:t('ສຽງຄ່ອຍເກີນໄປ','The recording is very quiet.','เสียงที่อัดเบามาก'),
        clipping:t('ສຽງດັງເກີນໄປ','The signal may be distorted.','เสียงอาจดังจนแตก'),
        steady:t('ອາດມີສຽງລົບກວນ','There may be steady background noise.','อาจมีเสียงรบกวนต่อเนื่อง'),
      }[warning]} {t('ລອງອັດໃໝ່','Try recording again.','ลองอัดใหม่อีกครั้ง')}</Muted>}
      {!exam && !!clip && <KeepClip key={clip} clip={clip} phrase={phraseId}/>}
      {exam && !!clip && !answer?.matches && <>
        <Muted>{t('ຟັງສຽງຂອງເຈົ້າ ແລ້ວເລືອກຜົນກ່ອນໄປຂໍ້ຕໍ່ໄປ.', 'Play your recording and choose a rating before leaving this question.')}</Muted>
        <Row>
          <Btn selected={answer?.self === true} disabled={busy} onPress={() => onAnswer({ self: true })}>
            {t('ກົງຢ່າງໜ້ອຍ 80%', 'Matched at least 80%')}
          </Btn>
          <Btn selected={answer?.self === false} disabled={busy} onPress={() => onAnswer({ self: false })}>
            {t('ກົງໜ້ອຍກວ່າ 80%', 'Matched under 80%')}
          </Btn>
        </Row>
      </>}
      {exam && answer?.self !== undefined && <Muted accessibilityLiveRegion="polite">
        {t('ປະເມີນຕົນເອງ', 'Self-assessed')} · {answer.self ? '≥ 80%' : '< 80%'}
      </Muted>}
      {!exam && <Muted>{t('ບໍ່ໃຊ້ໄມກໍໄດ້ ອ່ານຕາມແລະສັງເກດຄຳເນັ້ນ','Without a microphone, read along and mark the stressed words. This is ungraded.','ถ้าไม่ใช้ไมค์ ให้อ่านตามและสังเกตคำที่ลงเสียงหนัก ส่วนนี้ไม่คิดคะแนน')}</Muted>}
      {!canRecord && (
        <Muted>
          {t(
            'ໃຊ້ HTTPS ຫຼື localhost ທີ່ຮອງຮັບໄມໂຄຣໂຟນ.',
            'Use HTTPS or localhost in a browser with microphone support.',
          )}
        </Muted>
      )}
      {!canSpeak && <Muted>{t('ອຸປະກອນນີ້ບໍ່ມີສຽງອ່ານ.', 'This device has no speech playback.')}</Muted>}
      {!!note && <Muted accessibilityLiveRegion="polite">{note}</Muted>}
    </Container>
  )
}
