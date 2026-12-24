import React, { useState } from 'react'
import { View } from 'react-native'
import { Bar, Btn, Card, Muted, Row, Txt, useStudy } from './ui'
import { course } from './curriculum'
import { listeningLessons } from './listening'
import { calendarMonth, skillSummary, streak, studyDay } from './progress'

export default function Progress() {
  const { state, t, skillName, go, p, save } = useStudy()
  const { wordGoal } = state.preferences
  const [week, setWeek] = useState(0)
  const today = studyDay()
  const summary = skillSummary(state)
  const weakest = summary.filter(s => s.percent !== null && s.percent < 100 && s.skill !== 'Writing')
    .sort((a, b) => a.percent - b.percent)[0]
  const routes = { Grammar: 'grammar', Vocabulary: 'words', Reading: 'path/reading', Listening: 'listen', Writing: 'path/reading', Speaking: 'speak' }
  const days = streak(state.daily, today)
  const lessons = track => course.filter(l => l.track === track)
  const progress = {
    Grammar: lessons('grammar'),
    Reading: lessons('reading'),
    Listening: listeningLessons,
    Speaking: course.flatMap(l => l.examples.map((_, i) => ({ id: l.id + '-' + i }))),
  }
  function completion(skill) {
    const items = progress[skill]
    if (!items) return null
    const count = items.filter(({ id }) => skill === 'Speaking' ? state.spoken[id]
      : skill === 'Listening' ? state.listening[id] : state.learning[id]?.completed).length
    if (!count) return null
    const label = skill === 'Speaking' ? t('ປະໂຫຍກທີ່ອັດສຽງ', 'Phrases recorded') : t('ບົດທີ່ຈົບ', 'Completed')
    return <Muted size={12}>{label} · {count}/{items.length}</Muted>
  }
  const end = today - week * 7
  return <>
    <Card>
      <Row>
        <Txt bold size={20}>{t('ຝຶກຕິດຕໍ່ກັນ', 'Daily streak')}</Txt>
        <Txt bold color={p.brand} size={22}>{days} {t('ມື້', days === 1 ? 'day' : 'days', 'วัน')}</Txt>
      </Row>
      <Txt bold>{t('ເປົ້າໝາຍຄຳສັບປະຈຳວັນ', 'Daily word goal')} · {wordGoal}</Txt>
      <Row>{[5,10,15,20,30].map(n => <Btn key={n} selected={n === wordGoal}
        label={t('ເປົ້າໝາຍ', 'Goal', 'เป้าหมาย') + ' ' + n} onPress={() => {
          state.preferences.wordGoal = n
          save('preferences')
        }}>{n}</Btn>)}</Row>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {Array.from({ length: 7 }, (_, i) => {
          const day = end - 6 + i
          const count = state.daily[day]
          const date = new Date(day * 86400000)
          return <View key={day} style={{ flex: 1, gap: 5, alignItems: 'center' }}>
            <Txt bold size={12} color={p.brand}>{count === undefined ? '–' : count >= wordGoal ? '✓ ' + count : count}</Txt>
            <View style={{ height: 64, width: '60%', maxWidth: 36, borderRadius: 8, overflow: 'hidden',
              justifyContent: 'flex-end', backgroundColor: p.tint }}>
              <View style={{ backgroundColor: p.brand, height: Math.min(64, 64 * (count || 0) / wordGoal) }} />
            </View>
            <Muted size={11}>{date.getUTCDate()}/{date.getUTCMonth() + 1}</Muted>
          </View>
        })}
      </View>
      <Row>
        <Btn disabled={!Object.keys(state.daily).some(d => +d <= end - 7)} onPress={() => setWeek(week + 1)}>{t('ກ່ອນໜ້າ', 'Earlier')}</Btn>
        <Btn disabled={!week} onPress={() => setWeek(week - 1)}>{t('ຕໍ່ໄປ', 'Later')}</Btn>
      </Row>
    </Card>
    <Calendar today={today} />
    <Card>
      <Txt bold size={20}>{t('ຄວາມຄືບໜ້າແຕ່ລະທັກສະ', 'Progress by skill')}</Txt>
      <Muted>{t('ສະແດງຄຳຕອບຖືກ, ລາຍການກວດວຽກຂຽນ ແລະ ຄຳເວົ້າທີ່ກົງກັນ.', 'Based on correct answers, writing checklist completion and matched spoken words.')}</Muted>
      {summary.map(({ skill, total, correct, percent }) => <View key={skill} style={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Txt bold color={skill === weakest?.skill ? p.brand : p.ink}>{skillName(skill)}</Txt>
          <Muted>{total ? correct + '/' + total + ' · ' + percent + '%' : '—'}</Muted>
        </View>
        <Bar value={correct} total={total || 1} />
        {completion(skill)}
      </View>)}
      {weakest && <Btn selected onPress={() => go(routes[weakest.skill])}>
        {t('ຄວນຝຶກເພີ່ມ', 'Practise next')} · {skillName(weakest.skill)}
      </Btn>}
      {summary.some(s => s.skill === 'Writing' && s.percent !== null && s.percent < 100) &&
        <Btn onPress={() => go(routes.Writing)}>{t('ທົບທວນວຽກຂຽນ', 'Review your writing')}</Btn>}
    </Card>
  </>
}

function Calendar({ today }) {
  const { state, t, p } = useStudy()
  const [offset, setOffset] = useState(0)
  const { start, days } = calendarMonth(today, offset)
  const title = new Intl.DateTimeFormat(state.lang, { month:'long', year:'numeric', calendar:'gregory', timeZone:'UTC' }).format(start)
  const weekdays = t('ຈ ອ ພ ພຫ ສຸ ສ ອາ', 'Mo Tu We Th Fr Sa Su', 'จ อ พ พฤ ศ ส อา').split(' ')
  return <Card>
    <Txt bold size={20}>{t('ປະຕິທິນການຮຽນ', 'Study calendar', 'ปฏิทินการเรียน')}</Txt>
    <Row>
      <Btn label={t('ເດືອນກ່ອນ', 'Previous month', 'เดือนก่อน')} onPress={() => setOffset(offset - 1)}>‹</Btn>
      <Txt bold accessibilityLiveRegion="polite">{title}</Txt>
      <Btn label={t('ເດືອນຕໍ່ໄປ', 'Next month', 'เดือนถัดไป')} disabled={!offset} onPress={() => setOffset(offset + 1)}>›</Btn>
    </Row>
    <View style={{flexDirection:'row', flexWrap:'wrap'}}>
      {weekdays.map((label,i) => <Muted key={i} size={12} style={{width:'14.28%', textAlign:'center'}}>{label}</Muted>)}
      {days.map((day,i) => {
        const studied = state.daily[day] !== undefined
        return <View key={i} style={{width:'14.28%', padding:2}}>
          {day !== null && <Txt size={13} bold={studied} color={studied ? p.brand : p.dim}
            style={{borderWidth:1,borderColor:day === today ? p.brand : 'transparent',borderRadius:10,
              backgroundColor:studied ? p.tint : 'transparent', paddingVertical:6,textAlign:'center'}}>
            {new Date(day * 86400000).getUTCDate()}{studied ? '•' : ''}
          </Txt>}
        </View>
      })}
    </View>
    <Muted>• {t('ມື້ທີ່ຝຶກ', 'Days studied', 'วันที่เรียน')} · {days.filter(d => d !== null && state.daily[d] !== undefined).length}</Muted>
  </Card>
}
