import React, { useState } from 'react'
import { Pressable, View } from 'react-native'
import { CheckSquare, Square } from 'lucide-react-native'
import { Btn, Muted, Txt, useStudy } from '../../components/ui'
import { sampleAnswer } from '../../content/writing'

const criteria = [
  ['ຂ້ອຍຕອບຄົບທຸກສ່ວນຂອງໂຈດ', 'I answered every part of the prompt.', 'ฉันตอบโจทย์ครบทุกส่วนแล้ว'],
  ['ປະໂຫຍກສົມບູນ ແລະ ລຽງຄວາມຄິດຊັດເຈນ', 'My sentences are complete and my ideas follow a clear order.', 'ฉันเขียนประโยคสมบูรณ์และเรียงความคิดอย่างเป็นลำดับ'],
  ['ຂ້ອຍເລືອກຄຳສັບໃຫ້ເໝາະກັບຄວາມໝາຍ', 'My vocabulary fits what I want to say.', 'ฉันเลือกคำศัพท์ได้ตรงความหมายที่ต้องการสื่อ'],
  ['ຂ້ອຍກວດໄວຍາກອນ ການສະກົດ ແລະ ເຄື່ອງໝາຍແລ້ວ', 'I checked verb forms, spelling and punctuation.', 'ฉันตรวจรูปกริยา การสะกด และเครื่องหมายวรรคตอนแล้ว'],
]

export default function WritingReview({ lessonId, reviewId = lessonId, value, sample }) {
  const { t, p, state, save, activity } = useStudy()
  const [ignored,ignore]=useState([])
  const [open, setOpen] = useState(false)
  const checks = state.rubrics[reviewId] || []
  return <View style={{ gap: 8 }}>
    {state.drafts[lessonId]===value && [
      [/\bi\b/g,'I',t('ໃຊ້ I ຕົວໃຫຍ່','Capitalise the pronoun I.','สรรพนาม I ต้องใช้ตัวพิมพ์ใหญ่')],
      [/\b(he|she|it) are\b/gi,'$1 is',t('ໃຊ້ is ກັບປະທານເອກະພົດ','Use is with a singular subject.','ใช้ is กับประธานเอกพจน์บุรุษที่สาม')],
      [/\b(we|they|you) is\b/gi,'$1 are',t('ໃຊ້ are','Use are with we, they and you.','ใช้ are กับ we, they และ you')],
    ].map(([pattern,replacement,why],i)=>{
      const corrected=value.replace(pattern,replacement)
      if(corrected===value || ignored.includes(i))return null
      return <View key={i}><Muted>{why}</Muted><Txt>{corrected}</Txt>
        <Btn onPress={()=>{state.drafts[lessonId]=corrected;state.rubrics[lessonId]=[];save('rubrics');save('drafts')}}>{t('ຍອມຮັບ','Accept','ยอมรับ')}</Btn>
        <Btn onPress={()=>ignore([...ignored,i])}>{t('ຂ້າມ','Skip')}</Btn>
      </View>
    })}
    <Btn selected={open} onPress={() => setOpen(!open)}>
      {open ? t('ເຊື່ອງຄຳຕອບຕົວຢ່າງ', 'Hide sample answer') : t('ຄຳຕອບຕົວຢ່າງ', 'Sample answer')}
    </Btn>
    {open && <View style={{ backgroundColor: p.tint, borderRadius: 12, padding: 12 }}>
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
        }} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', minHeight: 40 }}>
        <Icon size={20} color={checked ? p.brand : p.dim} />
        <Txt style={{ flex: 1 }}>{t(...criterion)}</Txt>
      </Pressable>
    })}
  </View>
}
