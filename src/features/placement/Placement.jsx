import React from 'react'
import Adaptive from './Adaptive.jsx'
import { AnswerFeedback } from '../../components/AnswerFeedback'
import { Reveal } from '../../components/Motion'
import { advance } from './adaptive.js'
import { placement, recommend } from './placementTest'
import { Bar, Btn, Card, Heading, Muted, Row, Txt, useStudy } from '../../components/ui'

export default function Placement({mode}) {
  const { state, t, save, go, activity, skillName } = useStudy()
  const { answers, choice } = state.placement || { answers: [], choice: null }
  function update(answers, choice = null) {
    state.placement = { answers, choice }
    save('placement')
  }
  const q = placement[answers.length]
  const result = recommend(answers)
  React.useEffect(()=>{
    if (mode==='adaptive' && !state.adaptive) { state.adaptive=advance(); save('adaptive') }
  },[mode])
  if (mode==='adaptive') return state.adaptive ? <>
    <Adaptive />
    <Btn onPress={()=>go('placement')}>{t('ກັບໄປຊຸດ 12 ຂໍ້','Standard placement · 12 questions','กลับไปแบบปกติ 12 ข้อ')}</Btn>
  </> : null
  return <>
    <Heading title={t('ທົດສອບວັດລະດັບ', 'Placement test')}
      sub={t('ຜົນ CEFR ເປັນການປະເມີນເບື້ອງຕົ້ນເພື່ອເລືອກລະດັບຮຽນ', 'Preliminary CEFR estimate to help you choose a starting level.', 'ผล CEFR เป็นการประเมินเบื้องต้นเพื่อเลือกระดับเริ่มเรียน')} />
    <Btn onPress={() => go('placement/adaptive')}>
      {t('ວັດລະດັບແບບປັບຄວາມຍາກ · 16 ຂໍ້','Adaptive placement · 16 questions','วัดระดับแบบปรับความยาก · 16 ข้อ')}
    </Btn>
    <Card>
      <Bar value={answers.length} total={placement.length} />
      {q ? <>
        <Muted>{answers.length + 1} / {placement.length} · {skillName(q.skill)}</Muted>
        {q.passage && <Txt>{q.passage}</Txt>}
        <Reveal kind="slide" replay={answers.length}><Txt bold size="section">{q.prompt}</Txt></Reveal>
        {q.options.map((option, i) => <Btn key={option} selected={choice === i} onPress={() => update(answers, i)}>{option}</Btn>)}
        <Btn primary disabled={choice === null} onPress={() => {
          update([...answers, choice])
          activity()
        }}>{answers.length + 1 === placement.length ? t('ເບິ່ງຜົນ', 'See result') : t('ຕໍ່ໄປ', 'Next')}</Btn>
      </> : <>
        <Txt size="section" bold>{t('ລະດັບທີ່ແນະນຳ', 'Suggested level')} · {result.level}</Txt>
        <Muted>{result.score} / {placement.length}</Muted>
        <Row>{['Grammar', 'Vocabulary', 'Reading'].map(skill =>
          <Txt key={skill}>{skillName(skill)} · {placement.filter((v, i) => v.skill === skill && v.answer === answers[i]).length}/4</Txt>)}</Row>
        <Btn primary onPress={() => {
          state.level = result.level
          save('level')
          go('build')
        }}>{t('ໃຊ້ລະດັບນີ້ແລະຝຶກຮຽງປະໂຫຍກ', 'Use level and build sentences')}</Btn>
        <Btn onPress={() => update([])}>{t('ລອງອີກຄັ້ງ', 'Try again')}</Btn>
      </>}
      {state.placement && !state.storageIssue && <Muted>{t('ບັນທຶກໃນອຸປະກອນແລ້ວ', 'Saved on this device')}</Muted>}

    </Card>
    {!q && placement.map((item, i) => (
      <Card key={i}>
        {item.passage && <Muted>{item.passage}</Muted>}
        <Txt bold>{i + 1}. {item.prompt}</Txt>
        <AnswerFeedback ok={item.answer === answers[i]} value={item.options[answers[i]]}
          answer={item.options[item.answer]} />
      </Card>
    ))}
  </>
}
