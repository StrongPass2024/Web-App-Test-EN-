import React, { useState } from 'react'
import { View } from 'react-native'
import { Btn, Card, Input, Muted, Row, Txt, useStudy } from '../../components/ui'
import { budgets } from './planner'
import { shortDate } from '../../i18n/dates'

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
      <Txt bold size="section">{t('ແຜນການຮຽນ','Study plan')}</Txt>
      <Muted>{prefs.minutes || 10} {t('ນາທີ','min')} · {plan.level}</Muted>
      <Btn onPress={() => setOpen(!open)}>{open ? t('ຫຍໍ້','Collapse','ย่อ') : t('ແຜນ 7 ມື້','7-day plan','แผน 7 วัน')}</Btn>
    </Row>
    {!!prefs.goal && <Txt>{prefs.goal}</Txt>}
    {prefs.examDate && <Muted>{prefs.examDate} · {plan.countdown >= 0 ? plan.countdown + ' ' + t('ມື້ກ່ອນສອບ','days until the exam','วันก่อนสอบ') : t('ຜ່ານແລ້ວ','Past exam','สอบไปแล้ว')}</Muted>}
    {open && <>
      <Btn selected={!prefs.quiet} onPress={()=>{prefs.quiet=!prefs.quiet;save('preferences')}}>
        {t('ແຈ້ງເຕືອນໃນໜ້າຫຼັກ','Home reminders','แจ้งเตือนบนหน้าแรก')} · {prefs.quiet?t('ປິດ','Off','ปิด'):t('ເປີດ','On','เปิด')}</Btn>
      <Row>{budgets.map(minutes => <Btn key={minutes} selected={minutes === (prefs.minutes || 10)}
        onPress={() => { prefs.minutes = minutes; save('preferences') }}>{minutes} {t('ນາທີ','min')}</Btn>)}</Row>
      <Input label={t('ເປົ້າໝາຍ','Goal','เป้าหมาย')} maxLength={120} value={goal} onChangeText={setGoal} />
      <Input label={t('ວັນສອບ','Exam date','วันสอบ') + ' (YYYY-MM-DD)'} value={date} maxLength={10} onChangeText={setDate} />
      {!valid && <Muted accessibilityRole="alert">YYYY-MM-DD</Muted>}
      <Btn disabled={!valid} onPress={() => { Object.assign(prefs,{goal,examDate:date}); save('preferences'); setOpen(false) }}>{t('ບັນທຶກ','Save')}</Btn>
    </>}
    {plan.week.slice(0, open ? 7 : 1).map((item,i) => <View key={item.day} style={{gap:6, paddingTop:8,borderTopWidth:1,borderColor:p.line}}>
      <Muted>{shortDate(item.day * 86400000, state.lang, { utc: true, year: false })} · {reasons[item.reason]}</Muted>
      <Row>
        {item.rest && <Txt bold>{t('ວັນພັກ','Rest day','วันพัก')}</Txt>}
        {!item.rest && open && <Btn selected onPress={() => go('lesson/' + item.lesson.id)}>{t(...item.lesson.title)} · {item.lessonMinutes} {t('ນາທີ','min')}</Btn>}
        {open && <>
          <Btn selected={item.rest} onPress={()=>{
            prefs.rest=item.rest?prefs.rest.filter(d=>d!==item.day):[...(prefs.rest||[]),item.day]
            save('preferences')
          }}>{item.rest?t('ກັບມາຮຽນ','Resume','กลับมาเรียน'):t('ພັກ','Rest','พัก')}</Btn>
          {i<6 && <Btn onPress={()=>{
            prefs.order={...prefs.order,[item.day]:plan.week[i+1].lesson.id,[item.day+1]:item.lesson.id}
            save('preferences')
          }}>{t('ສະຫຼັບກັບມື້ຕໍ່ໄປ','Swap with next day','สลับกับวันถัดไป')}</Btn>}
        </>}
        {item.reviewMinutes > 0 && <Btn onPress={() => go(item.review)}>{reviews[item.review] || t('ບັດຄຳ','Flashcards')} · {item.reviewMinutes} {t('ນາທີ','min')}</Btn>}
      </Row>
    </View>)}
    {!prefs.quiet && !plan.week[0].rest && (plan.due > 0 || plan.missed > 0) && <Row>
      {plan.due > 0 && <Btn onPress={() => go('words/due')}>{reviews['words/due']}</Btn>}
      {plan.missed > 0 && <Btn onPress={() => go('mistakes')}>{reviews.mistakes} · {plan.missed}</Btn>}
    </Row>}
  </Card>
}
