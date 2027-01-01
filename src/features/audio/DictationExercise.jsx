import React, { useEffect, useRef, useState } from 'react'
import { View } from 'react-native'
import { ArrowRight, Check, Languages, Lightbulb, RotateCcw } from 'lucide-react-native'
import { Btn, Card, Input, LevelBadge, Muted, Row, Txt, useStudy } from '../../components/ui'
import { dictationResult, dictationRoute, diffWords } from './dictation'

function WordDiff({ result, text, saved }) {
  const { t, p, go } = useStudy()
  const feedback = useRef(null)
  useEffect(() => {
    feedback.current?.scrollIntoView?.({ block: 'center' })
  }, [])
  return <View ref={feedback} accessibilityLiveRegion="polite" style={{ gap: 8 }}>
    <Row>
      <Txt bold color={result.ok ? p.success : p.danger}>{result.ok
        ? '✓ ' + t('ຖືກຕ້ອງ', 'Correct', 'ถูกต้อง')
        : '✗ ' + t('ບໍ່ຖືກຕ້ອງ', 'Incorrect', 'ไม่ถูกต้อง')}</Txt>
      <Muted>{t('ຄຳທີ່ກົງກັນ', 'Words matched', 'คำที่ตรงกัน')} · {result.matched} / {result.total}</Muted>
    </Row>
    <Row>{result.parts.map(({ kind, word, typed }, index) => {
      const missing = kind === 'missing', correct = kind === 'correct'
      const color = missing ? p.warning : correct ? p.success : p.danger
      return <View key={index} dataSet={{ diff: kind }} style={{
        flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 4, maxWidth: '100%',
        borderRadius: 8, paddingHorizontal: 7, paddingVertical: 4,
        ...(missing && { borderWidth: 1, borderColor: p.warning }),
        backgroundColor: missing ? p.honey : correct ? p.successSoft : p.dangerSoft,
      }}>
        <Txt bold color={color}>{missing ? '+' : correct ? '✓' : '✗'}</Txt>
        {!!typed && <Txt color={color} style={{ textDecorationLine: 'line-through', flexShrink: 1 }}>{typed}</Txt>}
        {!!word && <Txt bold color={missing ? p.honeyInk : correct ? p.success : p.ink}>{word}</Txt>}
      </View>
    })}</Row>
    {result.parts.some(p => p.kind === 'missing') && <Txt size="label" color={p.warning}>
      + {t('ຄຳທີ່ຂາດ', 'Missing words', 'คำที่ตกหล่น')}
    </Txt>}
    {!result.ok && <Txt bold>{text}</Txt>}
    {saved && !result.ok && <Btn style={{ alignSelf: 'flex-start' }} onPress={() => go('mistakes')}>
      {t('ເພີ່ມໃສ່ປຶ້ມຂໍ້ທີ່ພາດແລ້ວ', 'Added to Mistake notebook', 'เพิ่มลงในสมุดข้อผิดพลาดแล้ว')}
    </Btn>}
  </View>
}

export default function DictationExercise({ sentence, parts, next, children }) {
  const { t, state, recordPractice, refresh, go } = useStudy()
  const [value, setValue] = useState('')
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const { id, lesson, text, index } = sentence
  const last = index + 1 === parts.length
  function check() {
    if (result || !value.trim()) return
    const diff = diffWords(text, value, state.preferences.ignorePunctuation !== false)
    const dictation = { ...state.dictation, [id]: dictationResult(state.dictation[id], diff) }
    if (recordPractice({ dictation }, [{ skill: 'Listening', ok: diff.ok }])) setResult(diff)
    refresh()
  }
  return <Card>
    <Row>
      <LevelBadge level={lesson.level} /><Txt bold size="section">{t(...lesson.title)}</Txt>
      <Muted>{index + 1} / {parts.length}</Muted>
    </Row>
    <Row><Muted>{t('ປະໂຫຍກ', 'Sentence', 'ประโยค')}</Muted>
      {parts.map((s, i) => <Btn key={s.id} selected={index === i} onPress={() => go(dictationRoute(lesson, i))}>
        {i + 1}{state.dictation[s.id]?.correct ? ' ✓' : ''}
      </Btn>)}
    </Row>
    <DictationPrompt key={attempt} sentence={sentence} value={value} setValue={setValue} result={result} check={check}>
      {children}
    </DictationPrompt>
    {result && <Row>
      <Btn icon={RotateCcw} onPress={() => {
        setResult(null)
        setValue('')
        setAttempt(attempt + 1)
      }}>{t('ລອງອີກຄັ້ງ', 'Try again', 'ลองอีกครั้ง')}</Btn>
      {(!last || next) && <Btn primary icon={ArrowRight} onPress={() =>
        go(last ? dictationRoute(next) : dictationRoute(lesson, index + 1))}>
        {t('ປະໂຫຍກຕໍ່ໄປ', 'Next sentence', 'ประโยคถัดไป')}
      </Btn>}
    </Row>}
  </Card>
}

// Both modes use the same listening and feedback controls. Review saves at the end of the round.
export function DictationPrompt({ sentence, value, setValue, result, check, review = false, children }) {
  const { t, p, state, save } = useStudy()
  const [hint, setHint] = useState(false)
  const [translation, setTranslation] = useState(false)
  const { text, lo, th } = sentence
  const words = text.split(/\s+/)
  const ignore = state.preferences.ignorePunctuation !== false
  return <>
    <React.Fragment key={result ? 'checked' : 'listen'}>{children}</React.Fragment>
    <Row>
      <Btn icon={Lightbulb} selected={hint} onPress={() => setHint(!hint)}>{hint
        ? t('ເຊື່ອງຄຳໃບ້', 'Hide hint', 'ซ่อนคำใบ้') : t('ເບິ່ງຄຳໃບ້', 'Show hint', 'ดูคำใบ้')}</Btn>
      <Btn icon={Languages} selected={translation} onPress={() => setTranslation(!translation)}>{translation
        ? t('ເຊື່ອງຄຳແປ', 'Hide translation', 'ซ่อนคำแปล') : t('ເບິ່ງຄຳແປ', 'Show translation', 'ดูคำแปล')}</Btn>
    </Row>
    {hint && <Txt bold color={p.brand} accessibilityLiveRegion="polite">{words.length} {t('ຄຳ', words.length === 1 ? 'word' : 'words', 'คำ')} · {words.map(w => w[0] + '…').join(' ')}</Txt>}
    {translation && <View style={{ backgroundColor: p.tint, padding: 10, borderRadius: 10 }}>
      {state.lang !== 'th' && <Txt>{lo}</Txt>}
      {state.lang !== 'lo' && <Txt>{th}</Txt>}
    </View>}
    <Input label={t('ພິມຕາມສຽງ', 'Type what you hear', 'พิมพ์ตามที่ได้ยิน')}
      multiline blurOnSubmit returnKeyType="done" maxLength={1000} autoCapitalize="none"
      autoCorrect={false} spellCheck={false} value={value} editable={!result}
      onChangeText={setValue} onSubmitEditing={check} />
    {result ? <WordDiff result={result} text={text} saved={!review} /> : <>
      <Row>
        {!review && <Btn primary icon={Check} style={{ width: 'auto' }} disabled={!value.trim()} onPress={check}>{t('ກວດຄຳຕອບ', 'Check answer', 'ตรวจคำตอบ')}</Btn>}
        <Btn selected={ignore} icon={ignore ? Check : undefined} onPress={() => {
          state.preferences.ignorePunctuation = !ignore
          save('preferences')
        }}>{t('ບໍ່ກວດວັກຕອນ', 'Ignore punctuation', 'ไม่ตรวจเครื่องหมายวรรคตอน')}</Btn>
      </Row>
      <Muted>{review ? t('ກົດ Enter ເພື່ອກວດ ລະບົບຈະບັນທຶກຜົນເມື່ອຈົບຮອບ',
        'Press Enter to check. Finish the round to save your result.',
        'กด Enter เพื่อตรวจ ระบบจะบันทึกผลเมื่อจบรอบ')
        : t('ກົດ Enter ເພື່ອກວດ ປະໂຫຍກທີ່ຕອບຜິດຈະຖືກບັນທຶກໃນປຶ້ມຂໍ້ທີ່ພາດ',
        'Press Enter to check. Incorrect sentences go to your Mistake notebook.',
        'กด Enter เพื่อตรวจ ระบบจะบันทึกประโยคที่ตอบผิดลงสมุดข้อผิดพลาด')}</Muted>
    </>}
  </>
}
