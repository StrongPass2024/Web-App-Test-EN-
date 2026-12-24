import React, { useState } from 'react'
import { View } from 'react-native'
import { Btn, Card, Input, Muted, Row, Txt, useStudy } from './ui'
import { budgets } from './planner'

export default function Plan({ plan }) {
  const { state, save, p, t, go, skillName } = useStudy()
  const [open, setOpen] = useState(false)
  const prefs = state.preferences
  const [date,setDate] = useState(prefs.examDate || '')
  const [goal,setGoal] = useState(prefs.goal || '')
  const valid = !date || (/^\d{4}-\d\d-\d\d$/.test(date) && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().startsWith(date))
  const reasons = {
    resume: t('ຮຽນຕໍ່','Continue lesson'),
    missed: t('ທົບທວນຂໍ້ທີ່ຜິດ','Missed on a test','เคยตอบผิดในข้อสอบ'),
    weak: plan.weak && skillName(plan.weak.skill) + ' · ' + plan.weak.percent + '%',
    level: t('ລະດັບທີ່ແນະນຳ','Suggested level') + ' · ' + plan.level,
  }
  const reviews = {
    'words/due': t('ຄຳຕ້ອງທວນ','Due','ถึงเวลาทบทวน') + ' · ' + plan.due,
    mistakes: t('ຂໍ້ທີ່ພາດ','Mistake notebook'), grammar:skillName('Grammar'), words:skillName('Vocabulary'),
    'path/reading':skillName('Reading'), listen:skillName('Listening'), speak:skillName('Speaking'),
  }
  return <Card>
    <Row>
      <Txt bold size={20}>{t('ແຜນການຮຽນ','Study plan')}</Txt>
      <Muted>{prefs.minutes || 10} {t('ນາທີ','min')} · {plan.level}</Muted>
      <Btn onPress={() => setOpen(!open)}>{open ? t('ຫຍໍ້','Collapse','ย่อ') : t('ແຜນ 7 ມື້','7-day plan','แผน 7 วัน')}</Btn>
    </Row>
    {!!prefs.goal && <Txt>{prefs.goal}</Txt>}
    {prefs.examDate && <Muted>{prefs.examDate} · {plan.countdown >= 0 ? plan.countdown + ' ' + t('ມື້ກ່ອນສອບ','days until the exam','วันก่อนสอบ') : t('ຜ່ານແລ້ວ','Past exam','สอบไปแล้ว')}</Muted>}
    {open && <>
      <Row>{budgets.map(minutes => <Btn key={minutes} selected={minutes === (prefs.minutes || 10)}
        onPress={() => { prefs.minutes = minutes; save('preferences') }}>{minutes} {t('ນາທີ','min')}</Btn>)}</Row>
      <Input label={t('ເປົ້າໝາຍ','Goal','เป้าหมาย')} maxLength={120} value={goal} onChangeText={setGoal} />
      <Input label={t('ວັນສອບ','Exam date','วันสอบ') + ' (YYYY-MM-DD)'} value={date} maxLength={10} onChangeText={setDate} />
      {!valid && <Muted accessibilityRole="alert">YYYY-MM-DD</Muted>}
      <Btn disabled={!valid} onPress={() => { Object.assign(prefs,{goal,examDate:date}); save('preferences'); setOpen(false) }}>{t('ບັນທຶກ','Save')}</Btn>
    </>}
    {plan.week.slice(0, open ? 7 : 1).map(item => <View key={item.day} style={{gap:6, paddingTop:8,borderTopWidth:1,borderColor:p.line}}>
      <Muted>{new Date(item.day*86400000).toLocaleDateString(state.lang,{timeZone:'UTC',day:'numeric',month:'short'})} · {reasons[item.reason]}</Muted>
      <Row>
        <Btn selected onPress={() => go('lesson/' + item.lesson.id)}>{t(...item.lesson.title)} · {item.lessonMinutes} {t('ນາທີ','min')}</Btn>
        {item.reviewMinutes > 0 && <Btn onPress={() => go(item.review)}>{reviews[item.review] || t('ບັດຄຳ','Flashcards')} · {item.reviewMinutes} {t('ນາທີ','min')}</Btn>}
      </Row>
    </View>)}
    {(plan.due > 0 || plan.missed > 0) && <Row>
      {plan.due > 0 && <Btn onPress={() => go('words/due')}>{reviews['words/due']}</Btn>}
      {plan.missed > 0 && <Btn onPress={() => go('mistakes')}>{reviews.mistakes} · {plan.missed}</Btn>}
    </Row>}
  </Card>
}
