import React, { useEffect, useState } from 'react'
import { View } from 'react-native'
import { ArrowLeft, ArrowRight, Check, CircleCheck, Timer, X } from 'lucide-react-native'
import { Bar, Btn, Card, Heading, LevelBadge, Muted, Row, Txt, useStudy } from '../../components/ui'
import { Reveal } from '../../components/Motion'
import { hasAnswer, isCorrect } from '../../core/practice'
import { Question, GradedAnswer } from '../exams/Tests'
import { ListeningPlayer } from '../audio/Listening'
import { DictationPrompt } from '../audio/DictationExercise'
import { diffWords } from '../audio/dictation'
import { studyDay, streak } from '../progress/progress'
import { translation } from '../teacher/quality'
import { loadStarter, loadWords } from '../words/wordData'
import { finishReview, reviewLevel, reviewQueue } from './reviewQueue'

const title = t => t('ທົບທວນມື້ນີ້ໃນ 5 ນາທີ', "Today's 5-min Review", 'ทบทวนวันนี้ใน 5 นาที')
const done = t => t('ສຳເລັດສຳລັບມື້ນີ້', 'Done for today', 'เสร็จแล้วสำหรับวันนี้')
const again = t => t('ຝຶກອີກຮອບ', 'Practice another round', 'ฝึกอีกรอบ')

async function reviewWords(state) {
  // Use the small offline pack for beginners without scheduled cards.
  if (reviewLevel(state).startsWith('A') && !Object.keys(state.flashcards).length &&
      !Object.values(state.words).some(w => w.due != null || w.misses)) {
    const starter = await loadStarter().catch(() => null)
    if (starter?.length) return starter
  }
  return loadWords()
}

export function ReviewCard() {
  const { state, t, p, go } = useStudy()
  const result = state.review[studyDay()]
  const Icon = result ? CircleCheck : Timer
  return <Card style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', borderColor: p.accent }}>
    <View style={{ backgroundColor: result ? p.successSoft : p.tint, padding: 11, borderRadius: 16 }}>
      <Icon color={result ? p.success : p.brand} size={26} />
    </View>
    <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 210 }}>
      <Row><Txt size="section" bold>{title(t)}</Txt><LevelBadge level={reviewLevel(state)} /></Row>
      {result ? <Txt bold size="label" color={p.success}>{done(t)} · {result.lastScore} / {result.lastTotal}</Txt>
        : <Muted>{t('ບັດຄຳ ຂໍ້ທີ່ພາດ ແລະ ປະໂຫຍກ · 5–7 ຂໍ້', 'Flashcards, past mistakes and sentences · 5–7 questions',
          'บัตรคำ ข้อที่เคยพลาด และประโยค · 5–7 ข้อ')}</Muted>}
    </View>
    <Btn primary icon={ArrowRight} onPress={() => go('review')}>
      {result ? again(t) : t('ເລີ່ມທົບທວນ', 'Start review', 'เริ่มทบทวน')}
    </Btn>
  </Card>
}

function Explanation({ item }) {
  const { t, state, explanation } = useStudy()
  const { word, q, lesson, example, sentence } = item
  if (example) return <><Txt>{example.text}</Txt><Muted>{t(...example.note)}</Muted></>
  if (word) {
    const meaning = state.lang !== 'en' && translation(word, 'meanings', word.meanings[0], state.lang, state.revisions)
    return <>
      <Txt bold>{word.word} · {meaning || q.prompt}</Txt>
      {!!word.examples[0] && <Muted>{word.examples[0]}</Muted>}
    </>
  }
  if (lesson) return <Muted>{t(...lesson.intro)}</Muted>
  if (sentence) return <Muted>{t(sentence.lo, sentence.lo + ' · ' + sentence.th, sentence.th)}</Muted>
  return <>
    {q.skill === 'Listening' && q.passage !== explanation(q) && <Txt>{q.passage}</Txt>}
    <Muted>{explanation(q)}</Muted>
  </>
}

export default function DailyReview({ scrollToTop }) {
  const study = useStudy()
  const { state, t, go, p, refresh } = study
  const [queue, setQueue] = useState(null)
  const [round, setRound] = useState(0)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [result, setResult] = useState(null)
  useEffect(() => {
    let live = true
    reviewWords(state).then(words => {
      if (live) setQueue(reviewQueue(state, words))
    }).catch(() => { if (live) setQueue(false) })
    return () => { live = false }
  }, [round, state])
  const leave = () => go('learn')
  function restart() {
    setAnswers([])
    setResult(null)
    setQueue(null)
    setIndex(0)
    setRound(round + 1)
    scrollToTop()
  }
  const heading = <Heading title={title(t)} action={<Btn icon={X} onPress={leave}>{t('ອອກ', 'Exit', 'ออก')}</Btn>} />
  if (!queue) return <>{heading}{queue === false ? <Card>
    <Txt>{t('ໂຫຼດຄັງຄຳສັບບໍ່ໄດ້', 'Could not load the word bank.')}</Txt>
    <Btn onPress={restart}>{t('ລອງອີກຄັ້ງ', 'Try again')}</Btn>
  </Card> : <Muted>{t('ກຳລັງໂຫຼດຄຳສັບ…', 'Loading words…')}</Muted>}</>
  if (result) return <>{heading}
    <Card>
      <Txt bold size="title" color={p.brand}>{t('ຄະແນນ', 'Score', 'คะแนน')} · {result.score} / {queue.length}</Txt>
      {result.skipped < queue.length && <>
        <Txt bold color={p.success}>✓ {done(t)}</Txt>
        <Txt>{t('ຝຶກຕິດຕໍ່ກັນ', 'Daily streak')} · {streak(state.daily)}</Txt>
        <Txt>{t('ເປົ້າໝາຍຄຳສັບປະຈຳວັນ', 'Daily word goal')} · {state.daily[studyDay()] || 0} / {state.preferences.wordGoal}</Txt>
        <Bar value={state.daily[studyDay()] || 0} total={state.preferences.wordGoal} />
      </>}
      {!!result.skipped && <Muted>{t('ຂ້າມແລ້ວ', 'Skipped', 'ข้ามแล้ว')} · {result.skipped}</Muted>}
      <Row><Btn primary onPress={restart}>{again(t)}</Btn>
        <Btn onPress={leave}>{t('ໜ້າຫຼັກ', 'Overview', 'ภาพรวม')}</Btn></Row>
    </Card>
    {queue.map((item, i) => !answers[i]?.checked && <Card key={i}>
      <Txt bold>{i + 1}. {item.q.key.join(' / ')}</Txt>
      <Explanation item={item} />
    </Card>)}
  </>
  const item = queue[index]
  const q = { ...item.q }
  if (item.lesson) q.prompt = t('ເລືອກປະໂຫຍກທີ່ຖືກ', 'Choose the correct sentence.', 'เลือกประโยคที่ถูกต้อง')
  const source = {
    card: t('ບັດຄຳ', 'Flashcards'), mistake: t('ປຶ້ມຂໍ້ທີ່ພາດ', 'Mistake notebook'),
    quiz: t('ຄັງຄຳສັບ', 'Word bank'), sentence: t('ຮຽງປະໂຫຍກ', 'Sentence builder'),
  }[item.source]
  const { value = '', checked = false, ok, diff } = answers[index] || {}
  function update(next) {
    const copy = [...answers]
    copy[index] = next
    setAnswers(copy)
  }
  function check() {
    if (checked || !hasAnswer(value)) return
    const diff = item.sentence ? diffWords(q.passage, value, state.preferences.ignorePunctuation !== false) : undefined
    update({ value, checked: true, ok: diff ? diff.ok : isCorrect(q, value), diff })
  }
  const last = index === queue.length - 1
  function advance() {
    if (last) {
      const summary = finishReview(study, queue, answers)
      refresh()
      if (!summary) return
      setResult(summary)
    } else setIndex(index + 1)
    scrollToTop()
  }
  return <>{heading}
    <Card>
      <Row><Txt bold color={p.brand}>{index + 1} / {queue.length}</Txt><LevelBadge level={q.level} /><Muted>{source}</Muted></Row>
      <Bar value={index + 1} total={queue.length} />
      {item.sentence ? <DictationPrompt key={index} review sentence={item.sentence} value={value}
        setValue={value => update({ value })} check={check} result={diff}>
        <ListeningPlayer text={item.sentence.text} repeatable />
      </DictationPrompt> : <Question key={index} q={q} t={t} retry checked={checked}
        disabled={checked} value={value} change={value => update({ value })} />}
      {checked && !item.sentence && <Reveal kind="detail" style={{ gap: 6 }}>
        <Txt bold color={ok ? p.success : p.danger} accessibilityLiveRegion="polite">
          {ok ? '✓ ' + t('ຖືກຕ້ອງ', 'Correct', 'ถูกต้อง') : '✗ ' + t('ບໍ່ຖືກຕ້ອງ', 'Incorrect', 'ไม่ถูกต้อง')}
        </Txt>
        {q.type !== 'single' && <GradedAnswer q={q} value={value} ok={ok} />}
        <Explanation item={item} />
      </Reveal>}
      <Row>
        <Btn icon={ArrowLeft} disabled={!index} onPress={() => { setIndex(index - 1); scrollToTop() }}>{t('ກັບຄືນ', 'Back', 'ย้อนกลับ')}</Btn>
        {checked ? <Btn primary icon={ArrowRight} onPress={advance}>
          {last ? t('ເບິ່ງຜົນ', 'See score', 'ดูคะแนน') : t('ຕໍ່ໄປ', 'Next', 'ถัดไป')}
        </Btn> : <>
          <Btn onPress={advance}>{t('ຂ້າມ', 'Skip', 'ข้าม')}</Btn>
          <Btn primary icon={Check} disabled={!hasAnswer(value)} onPress={check}>{t('ກວດຄຳຕອບ', 'Check answer', 'ตรวจคำตอบ')}</Btn>
        </>}
      </Row>
    </Card>
  </>
}
