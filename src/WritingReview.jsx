import React, { useState } from 'react'
import { Pressable, View } from 'react-native'
import { CheckSquare, Square } from 'lucide-react-native'
import { Btn, Muted, Txt, useStudy } from './ui'
import { sampleAnswer } from './writing'

const criteria = [
  ['ຂ້ອຍຕອບຄົບທຸກສ່ວນຂອງໂຈດ', 'I answered every part of the prompt.'],
  ['ປະໂຫຍກສົມບູນ ແລະ ລຽງຄວາມຄິດຊັດເຈນ', 'My sentences are complete and my ideas follow a clear order.'],
  ['ຂ້ອຍເລືອກຄຳສັບໃຫ້ເໝາະກັບຄວາມໝາຍ', 'My vocabulary fits what I want to say.'],
  ['ຂ້ອຍກວດໄວຍາກອນ ການສະກົດ ແລະ ເຄື່ອງໝາຍແລ້ວ', 'I checked verb forms, spelling and punctuation.'],
]

export default function WritingReview({ lessonId, reviewId = lessonId, value, sample }) {
  const { t, p, state, save, activity } = useStudy()
  const [open, setOpen] = useState(false)
  const checks = state.rubrics[reviewId] || []
  return <View style={{ gap: 8 }}>
    <Btn selected={open} onPress={() => setOpen(!open)}>
      {open ? t('ເຊື່ອງຄຳຕອບຕົວຢ່າງ', 'Hide sample answer') : t('ຄຳຕອບຕົວຢ່າງ', 'Sample answer')}
    </Btn>
    {open && <View style={{ backgroundColor: p.tint, borderRadius: 14, padding: 14 }}>
      <Txt>{sample || sampleAnswer(lessonId)}</Txt>
    </View>}
    <Txt bold>{t('ລາຍການກວດວຽກຂຽນດ້ວຍຕົນເອງ', 'Self-check rubric')} · {checks.length}/{criteria.length}</Txt>
    {!value.trim() && <Muted>{t('ຂຽນຄຳຕອບກ່ອນກວດ', 'Write an answer to use the checklist.')}</Muted>}
    {criteria.map((criterion, i) => {
      const checked = checks.includes(i)
      const Icon = checked ? CheckSquare : Square
      return <Pressable key={i} accessibilityRole="checkbox" accessibilityState={{ checked }}
        disabled={!value.trim()} onPress={() => {
          state.rubrics[reviewId] = checked ? checks.filter(v => v !== i) : [...checks, i]
          activity()
          save('rubrics')
        }} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', minHeight: 42 }}>
        <Icon size={20} color={checked ? p.brand : p.dim} />
        <Txt size={15} style={{ flex: 1 }}>{t(...criterion)}</Txt>
      </Pressable>
    })}
  </View>
}
