import React from 'react'
import { View } from 'react-native'
import { Check, X } from 'lucide-react-native'
import { Btn, Txt, useStudy } from './ui'

function verdict(p, t, ok) {
  const color = ok ? p.success : p.danger
  return {
    Icon: ok ? Check : X,
    label: ok ? t('ຖືກຕ້ອງ', 'Correct', 'ถูกต้อง') : t('ບໍ່ຖືກຕ້ອງ', 'Incorrect', 'ไม่ถูกต้อง'),
    color,
    style: { borderColor: color, backgroundColor: ok ? p.successSoft : p.dangerSoft },
  }
}

// Leave all choices neutral until the exercise has actually been checked.
export function AnswerOption({ checked, correct, selected, children, ...props }) {
  const { p, t } = useStudy()
  if (!checked || (!correct && !selected)) return <Btn {...props} selected={selected}>{children}</Btn>
  const { Icon, label, color, style } = verdict(p, t, correct)
  return (
    <Btn {...props} selected={selected} icon={Icon} color={color} style={style} live="polite">
      {children} · {label}
    </Btn>
  )
}

export function AnswerMark({ ok, label, children }) {
  const { p, t, ui } = useStudy()
  const mark = verdict(p, t, ok)
  return (
    <View dataSet={{ verdict: ok ? 'correct' : 'incorrect' }} style={{
      ...mark.style, borderWidth: 1, borderRadius: ui.controlRadius, maxWidth: '100%',
      flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 10, paddingVertical: 7,
    }}>
      <mark.Icon size={18} strokeWidth={2.6} color={mark.color} />
      <View style={{ flexShrink: 1 }}>
        <Txt size="label" bold color={mark.color}>{label || mark.label}</Txt>
        {!!children && <Txt>{children}</Txt>}
      </View>
    </View>
  )
}

export function AnswerFeedback({ ok, value, answer }) {
  const { t } = useStudy()
  const response = Array.isArray(value) ? value.join(', ') : value
  return (
    <View accessibilityLiveRegion="polite" style={{ gap: 6 }}>
      <AnswerMark ok={ok}>{response || t('ບໍ່ໄດ້ຕອບ', 'Unanswered', 'ยังไม่ตอบ')}</AnswerMark>
      {!ok && <AnswerMark ok label={t('ຄຳຕອບທີ່ຖືກ', 'Correct answer', 'คำตอบที่ถูก')}>{answer}</AnswerMark>}
    </View>
  )
}

export function SheetCell({ index, ok, selected, onPress }) {
  const { p, t } = useStudy()
  const { Icon, color, label, style } = verdict(p, t, ok)
  return (
    <Btn label={index + ' · ' + label} icon={Icon} color={color} selected={selected}
      style={{ ...style, borderWidth: selected ? 2 : 1 }} onPress={onPress}>
      {index}
    </Btn>
  )
}
