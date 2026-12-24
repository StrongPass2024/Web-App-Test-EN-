import React from 'react'
import { examSkills } from './mockExams'
import { levels } from './practice'
import { Btn, Row, useStudy } from './ui'

export default function ExamFilters({ level, skill, setLevel, setSkill }) {
  const { t, skillName } = useStudy()
  return <>
    <Row>
      {['', ...levels].map(n => (
        <Btn key={n} selected={level === n} onPress={() => setLevel(n)}>
          {n || t('ທຸກລະດັບ', 'All levels')}
        </Btn>
      ))}
    </Row>
    <Row>
      {['', ...examSkills].map(n => (
        <Btn key={n} selected={skill === n} onPress={() => setSkill(n)}>
          {n ? skillName(n) : t('ທຸກທັກສະ', 'All skills')}
        </Btn>
      ))}
    </Row>
  </>
}
