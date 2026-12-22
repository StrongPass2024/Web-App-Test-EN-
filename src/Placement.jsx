import React, { useState } from 'react'
import { placement, recommend } from './placementTest'
import { Bar, Btn, Card, Heading, Muted, Row, Txt, useStudy } from './ui'

export default function Placement() {
  const { state, t, save, go, activity, skillName } = useStudy()
  const [answers, setAnswers] = useState([])
  const [choice, setChoice] = useState(null)
  const q = placement[answers.length]
  const result = recommend(answers)
  return <>
    <Heading title={t('ທົດສອບວັດລະດັບ', 'Placement test')}
      sub={t('ຜົນນີ້ໃຊ້ແນະນຳຈຸດເລີ່ມຮຽນເທົ່ານັ້ນ', 'A short estimate to help you choose a starting level.')} />
    <Card>
      <Bar value={answers.length} total={placement.length} />
      {q ? <>
        <Muted>{answers.length + 1} / {placement.length} · {skillName(q.skill)}</Muted>
        {q.passage && <Txt>{q.passage}</Txt>}
        <Txt bold size={20}>{q.prompt}</Txt>
        {q.options.map((option, i) => <Btn key={option} selected={choice === i} onPress={() => setChoice(i)}>{option}</Btn>)}
        <Btn primary disabled={choice === null} onPress={() => {
          setAnswers([...answers, choice])
          setChoice(null)
          activity()
        }}>{answers.length + 1 === placement.length ? t('ເບິ່ງຜົນ', 'See result') : t('ຕໍ່ໄປ', 'Next')}</Btn>
      </> : <>
        <Txt size={24} bold>{t('ລະດັບທີ່ແນະນຳ', 'Suggested level')} · {result.level}</Txt>
        <Muted>{result.score} / {placement.length}</Muted>
        <Row>{['Grammar', 'Vocabulary', 'Reading'].map(skill =>
          <Txt key={skill}>{skillName(skill)} · {placement.filter((v, i) => v.skill === skill && v.answer === answers[i]).length}/4</Txt>)}</Row>
        <Btn primary onPress={() => {
          state.level = result.level
          save('level')
          go('build')
        }}>{t('ໃຊ້ລະດັບນີ້ແລະຝຶກຮຽງປະໂຫຍກ', 'Use level and build sentences')}</Btn>
        <Btn onPress={() => setAnswers([])}>{t('ລອງອີກຄັ້ງ', 'Try again')}</Btn>
      </>}
      <Btn onPress={() => go('learn')}>{t('ໜ້າຫຼັກ', 'Overview')}</Btn>
    </Card>
  </>
}
