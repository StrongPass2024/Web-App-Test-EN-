import {printReport} from './reports'
import React, { useState } from 'react'
import { Animated, Platform, Pressable, View, useWindowDimensions } from 'react-native'
import { Check, Type } from 'lucide-react-native'
import { useMotionValue } from '../../components/Motion'
import { Bar, Btn, Card, Muted, Row, Txt, useStudy } from '../../components/ui'
import { course } from '../../content/curriculum'
import { listeningLessons } from '../../content/listening'
import { calendarMonth, calendarTitle, skillSummary, streak, studyDay, weekSummary } from './progress.js'

export function DisplaySettings() {
  const { state, t, p, save, ui, accent } = useStudy()
  const prefs = state.preferences
  const narrow = useWindowDimensions().width < 540
  const compact = narrow && !prefs.largeText
  const colors = [
    ['lavender', t('ສີມ່ວງລາເວນເດີ', 'Lavender', 'สีลาเวนเดอร์')],
    ['teal', t('ສີຂຽວອົມຟ້າ', 'Teal', 'สีเขียวอมฟ้า')],
    ['indigo', t('ສີຄາມ', 'Indigo', 'สีคราม')],
  ]
  return <Card>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
      <Txt bold size="section">{t('ການສະແດງຜົນ ແລະ ການເຂົ້າເຖິງ', 'Display & accessibility', 'การแสดงผลและการช่วยการเข้าถึง')}</Txt>
      <Btn icon={Type} selected={!!prefs.largeText} onPress={() => {
        prefs.largeText = !prefs.largeText
        save('preferences')
      }}>{t('ຂະໜາດໂຕໜັງສື', 'Text size', 'ขนาดตัวอักษร')} · {prefs.largeText ? '100%' : '200%'}</Btn>
    </View>
    {Platform.OS === 'web' && <Row>
      <Txt bold size="label" style={narrow ? { width: '100%' } : { marginRight: 6 }}>{t('ສີເນັ້ນ', 'Accent color', 'สีเน้น')}</Txt>
      {colors.map(([value, label]) => {
        const selected = accent === value
        return <Pressable key={value} accessibilityRole="button" accessibilityLabel={label} aria-pressed={selected}
          onPress={() => {
            prefs.accent = value
            save('preferences')
          }}
          style={({ hovered, pressed }) => ({
            flexDirection: compact ? 'column' : 'row', alignItems: 'center', gap: compact ? 3 : 8,
            paddingVertical: 6, paddingLeft: 6, paddingRight: compact ? 6 : 12,
            maxWidth: '100%', minHeight: ui.controlHeight, borderRadius: compact ? ui.controlRadius : 24, borderWidth: 1,
            ...(compact ? { flex: 1, alignSelf: 'stretch' } : narrow && { width: '100%' }),
            borderColor: selected ? p.accent : p.line,
            backgroundColor: selected ? p.tint : hovered || pressed ? p.hover : p.card,
          })}>
          <View dataSet={{ swatch: value }} style={{ width: 28, height: 28, borderRadius: 14,
            backgroundColor: p.accent, alignItems: 'center', justifyContent: 'center' }}>
            {selected && <Check size={18} strokeWidth={3} color={p.onAccent} />}
          </View>
          <Txt size="label" bold={selected} style={{ flexShrink: 1, textAlign: 'center' }}>{label}</Txt>
        </Pressable>
      })}
    </Row>}
  </Card>
}

function DailyBar({ count = 0, goal, order }) {
  const { p } = useStudy()
  const height = useMotionValue(Math.min(64, 64 * count / goal), {
    layout: true, initial: 0, duration: 380, delay: order * 35,
  })
  return (
    <View style={{ height: 64, width: '60%', maxWidth: 36, borderRadius: 8, overflow: 'hidden',
      justifyContent: 'flex-end', backgroundColor: p.tint }}>
      <Animated.View style={{ backgroundColor: p.accent, height }} />
    </View>
  )
}

export default function Progress() {
  const { state, t, skillName, go, p, save } = useStudy()
  const steps=[
    t('ເລືອກເມນູ','Choose an item','เลือกเมนู'),
    t('ສັ່ງຢ່າງສຸພາບ','Order politely','สั่งอย่างสุภาพ'),
    t('ຢືນຢັນອາຫານ','Confirm the order','ยืนยันรายการ')
  ]
  const goals=state.preferences.ordering || []
  const { wordGoal } = state.preferences
  const [week, setWeek] = useState(0)
  const today = studyDay()
  const review = state.review[today]
  const dictations = Object.values(state.dictation)
  const weekly=weekSummary(state.session.results,today)
  function missedTitle(id) {
    const lesson = course.find(l => l.id === id) || listeningLessons.find(l => 'listen-' + l.id === id)
    if (lesson) return t(...lesson.title)
    const q = weekly.missedQuestions.get(id)
    if (id === 'listen-starter-' + q.level) {
      return t('ຝຶກຟັງເບື້ອງຕົ້ນ', 'Listening starter', 'แบบฝึกฟังเบื้องต้น') + ' ' + q.level
    }
    return `${skillName(q.skill)} ${q.level} · ${q.prompt}`
  }
  const topics = weekly.repeated.map(([id, count]) => ({ id, count, title: missedTitle(id) }))
  function missedTopic({ id, title }) {
    const duplicates = topics.filter(topic => topic.title === title)
    if (duplicates.length === 1) return title
    const detail = key => {
      const q = weekly.missedQuestions.get(key)
      return [skillName(q.skill), q.level].filter(Boolean).join(' · ')
    }
    const same = duplicates.filter(topic => detail(topic.id) === detail(id))
    const number = same.length > 1 ? ' · ' + (same.findIndex(topic => topic.id === id) + 1) : ''
    return title + ' · ' + detail(id) + number
  }
  const done=course.filter(l=>state.learning[l.id]?.completed)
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
    return <Muted size="caption">{label} · {count}/{items.length}</Muted>
  }
  const end = today - week * 7
  return <>
    <Card>
      <Txt bold>{t('ຜົນສອບ 7 ມື້','Exams · last seven days','ผลสอบ 7 วันล่าสุด')}</Txt>
      {!weekly.changes.length && <Muted>{t('ຍັງບໍ່ມີຄະແນນ','No graded tests yet','ยังไม่มีผลสอบที่ให้คะแนน')}</Muted>}
      {weekly.changes.map(v=><Txt key={v.skill}>{skillName(v.skill)} · {v.hits}/{v.n} {v.delta===null?'':(v.delta>0?'+':'')+v.delta+' '+t('ຈຸດເປີເຊັນ','percentage points vs last week','จุดเปอร์เซ็นต์เทียบสัปดาห์ก่อน')}</Txt>)}
      {topics.map(topic=>
        <Muted key={topic.id}>{t('ຜິດຊ້ຳ','Repeated misses','ผิดซ้ำ')} · {missedTopic(topic)} × {topic.count}</Muted>
      )}
      <Txt bold>{t('ສັ່ງອາຫານ · ກວດເອງ','Ordering lunch · self-check','สั่งอาหาร · ประเมินด้วยตัวเอง')} · {goals.length}/3</Txt>
      <Row>{steps.map((label,i)=><Btn key={i} selected={goals.includes(i)} onPress={()=>{
        state.preferences.ordering=goals.includes(i)?goals.filter(n=>n!==i):[...goals,i]
        save('preferences')
      }}>{label}</Btn>)}</Row>
      {weakest && <Btn onPress={()=>go(routes[weakest.skill])}>{t('ຝຶກຕໍ່','Next goal','เป้าหมายถัดไป')} · {skillName(weakest.skill)}</Btn>}
      {Platform.OS==='web' && <Btn onPress={()=>printReport('Folio · '+t('ບັນທຶກການຮຽນ','Learning record','บันทึกการเรียน'),[
        [t('ບໍ່ແມ່ນໃບຢັ້ງຢືນ CEFR','Personal record only. No CEFR qualification.','บันทึกส่วนตัว ไม่ใช่ใบรับรอง CEFR')],
        ...done.map(l=>[l.level,t(...l.title)]),...summary.filter(v=>v.total).map(v=>[skillName(v.skill),v.correct+'/'+v.total])
      ])}>{t('ພິມລາຍງານ','Print learning record','พิมพ์ใบสรุปบทเรียนและทักษะ')}</Btn>}
    </Card>
    <Card>
      <Row>
        <Txt bold size="section">{t('ຝຶກຕິດຕໍ່ກັນ', 'Daily streak')}</Txt>
        <Txt bold color={p.accent} size="section">{days} {t('ມື້', days === 1 ? 'day' : 'days', 'วัน')}</Txt>
      </Row>
      {review && <Txt>{t('ທົບທວນມື້ນີ້', "Today's review", 'ทบทวนวันนี้')} · {review.rounds} {t('ຮອບ', review.rounds === 1 ? 'round' : 'rounds', 'รอบ')} · {review.correct}/{review.total}</Txt>}
      {!!dictations.length && <Txt>{t('ຂຽນຕາມສຽງ', 'Dictation', 'เขียนตามเสียง')} · {dictations.reduce((n, r) => n + r.correct, 0)}/{dictations.reduce((n, r) => n + r.attempts, 0)}</Txt>}
      <View style={{ flexDirection: 'row', gap: 5 }}>
        {Array.from({ length: 7 }, (_, i) => (
          <View key={i} style={{ flex: 1, height: 7, borderRadius: 999,
            backgroundColor: i < days ? p.accent : p.tint }} />
        ))}
      </View>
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
            <Txt bold size="caption" color={p.accent}>{count === undefined ? '–' : count >= wordGoal ? '✓ ' + count : count}</Txt>
            <DailyBar count={count} goal={wordGoal} order={i} />
            <Muted size="caption">{date.getUTCDate()}/{date.getUTCMonth() + 1}</Muted>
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
      <Txt bold size="section">{t('ຄວາມຄືບໜ້າແຕ່ລະທັກສະ', 'Progress by skill')}</Txt>
      <Muted>{t('ສະແດງຄຳຕອບຖືກ, ລາຍການກວດວຽກຂຽນ ແລະ ຄຳເວົ້າທີ່ກົງກັນ.', 'Based on correct answers, writing checklist completion and matched spoken words.')}</Muted>
      {summary.map(({ skill, total, correct, percent }) => <View key={skill} style={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Txt bold color={skill === weakest?.skill ? p.accent : p.ink}>{skillName(skill)}</Txt>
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
  const title = calendarTitle(start, state.lang)
  const weekdays = t('ຈ ອ ພ ພຫ ສຸ ສ ອາ', 'Mo Tu We Th Fr Sa Su', 'จ อ พ พฤ ศ ส อา').split(' ')
  return <Card>
    <Txt bold size="section">{t('ປະຕິທິນການຮຽນ', 'Study calendar', 'ปฏิทินการเรียน')}</Txt>
    <Row>
      <Btn label={t('ເດືອນກ່ອນ', 'Previous month', 'เดือนก่อน')} onPress={() => setOffset(offset - 1)}>‹</Btn>
      <Txt bold accessibilityLiveRegion="polite">{title}</Txt>
      <Btn label={t('ເດືອນຕໍ່ໄປ', 'Next month', 'เดือนถัดไป')} disabled={!offset} onPress={() => setOffset(offset + 1)}>›</Btn>
    </Row>
    <View style={{flexDirection:'row', flexWrap:'wrap'}}>
      {weekdays.map((label,i) => <Muted key={i} size="caption" style={{width:'14.28%', textAlign:'center'}}>{label}</Muted>)}
      {days.map((day,i) => {
        const studied = state.daily[day] !== undefined
        return <View key={i} style={{width:'14.28%', padding:2}}>
          {day !== null && <Txt size="label" bold={studied} color={studied ? p.brand : p.dim}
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
