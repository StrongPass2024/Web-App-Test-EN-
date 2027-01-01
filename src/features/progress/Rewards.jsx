import React, { useState } from 'react'
import { Platform, View } from 'react-native'
import { Award, CheckCircle2, MapPin } from 'lucide-react-native'
import { achievements } from './achievements'
import { Bar, Btn, Card, Input, Muted, Row, Txt, useStudy } from '../../components/ui'
import { printReport } from './reports'
import { shortDate } from '../../i18n/dates'

export default function Rewards() {
  const {state,go,p,t,cloud} = useStudy()
  const [name,setName] = useState(cloud?.profile?.display_name || '')
  const a = achievements(state)
  const goal = state.preferences.wordGoal
  const weeklyGoal = 4
  const weeklyProgress = Math.min(weeklyGoal, a.thisWeek)
  const badges = [
    [a.done >= 1,t('ບົດທຳອິດ','First lesson','บทแรก')],
    [a.words >= 50,t('ຝຶກ 50 ຄຳ','50 words practised','ฝึกครบ 50 คำ')],
    [a.days >= 7,t('ຝຶກ 7 ມື້','7 days studied','เรียนครบ 7 วัน')],
    ...a.stages.map(m=>[m.count===m.total,m.level]),
  ]
  return <Card>
    <Row>
      <Award color={p.brand} size={26}/>
      <Txt bold size="section">{a.xp} XP · {t('ຂັ້ນ','Level','ขั้น')} {a.level}</Txt>
    </Row>
    <Bar value={a.xp%100} total={100}/>
    <Muted>{t('20 XP ຕໍ່ບົດ · 5 ຕໍ່ມື້ທີ່ຝຶກ · 2 ຕໍ່ຄຳໃໝ່','20 XP per completed lesson · 5 per study day · 2 per new word practised','20 XP ต่อบทที่จบ · 5 ต่อวันที่เรียน · 2 ต่อคำใหม่ที่ฝึก')}</Muted>
    <Row>
      {badges.filter(([earned])=>earned).map(([,label])=><View key={label} style={{backgroundColor:p.tint,borderRadius:999,paddingHorizontal:9,paddingVertical:5}}>
        <Txt color={p.brand} bold size="label">★ {label}</Txt>
      </View>)}
    </Row>
    <Txt bold>{t('ພາລະກິດມື້ນີ້','Daily missions','ภารกิจวันนี้')}</Txt>
    <Row>
      <Btn selected={a.active} icon={a.active ? CheckCircle2 : undefined} onPress={()=>go('learn')}>{t('ຝຶກມື້ນີ້','Study today','เรียนวันนี้')}</Btn>
      <Btn selected={a.todayWords>=goal} icon={a.todayWords>=goal ? CheckCircle2 : undefined} onPress={()=>go('words')}>
        {t('ຄຳສັບ','Vocabulary')} · {a.todayWords}/{goal}
      </Btn>
    </Row>
    <Txt bold>{t('ເປົ້າໝາຍປະຈຳອາທິດ', 'Weekly challenge', 'เป้ารายสัปดาห์')} · {weeklyProgress}/{weeklyGoal} {t('ມື້', 'days', 'วัน')}{weeklyProgress === weeklyGoal ? ' ✓' : ''}</Txt>
    <Bar value={weeklyProgress} total={weeklyGoal}/>
    <Row><MapPin color={p.brand} size={19}/><Txt bold>{t('ແຜນທີ່ການຮຽນ','Course map','แผนที่การเรียน')}</Txt></Row>
    <Row>{a.stages.map(m=><Btn key={m.level} level={m.level} selected={!m.next} onPress={()=>go(m.next ? 'lesson/'+m.next : 'courses')}>
      {m.level} · {m.count}/{m.total}
    </Btn>)}</Row>
    {a.complete && Platform.OS==='web' && <>
      <Input label={t('ຊື່','Name','ชื่อ')} value={name} maxLength={80} onChangeText={setName}/>
      <Btn primary disabled={!name.trim()} onPress={()=>printReport('Folio · Certificate of completion',[
        [name.trim()],['English practice · A1–C2 · '+a.done+' lessons completed'],['Issued '+shortDate(Date.now(), state.lang)],
        ['For personal learning records only. This is not a CEFR qualification.']
      ])}>{t('ພິມໃບຢັ້ງຢືນ','Print certificate','พิมพ์ใบจบหลักสูตร')}</Btn>
    </>}
  </Card>
}
