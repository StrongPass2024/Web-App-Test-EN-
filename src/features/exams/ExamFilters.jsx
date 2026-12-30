import React from 'react'
import { examSkills } from './mockExams'
import { Btn, LevelFilter, Row, useStudy } from '../../components/ui'

export default function ExamFilters({ level, skill, setLevel, setSkill }) {
  const { t, skillName } = useStudy()
  return <>
    <LevelFilter value={level} onChange={setLevel} />
    <Row>
      {['', ...examSkills].map(n => (
        <Btn key={n} selected={skill === n} onPress={() => setSkill(n)}>
          {n ? skillName(n) : t('ທຸກທັກສະ', 'All skills')}
        </Btn>
      ))}
    </Row>
  </>
}
