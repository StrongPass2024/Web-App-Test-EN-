import React, { useState } from 'react'
import { levels } from './practice'
import { Btn, Card, Row, useStudy } from './ui'

export default function DeckFilters({ lessons, value, onChange }) {
  const { t } = useStudy()
  const [open, setOpen] = useState(false)
  const topics = lessons.filter(l => !value.level || l.level === value.level)
  const current = topics.find(l => l.id === value.topic)
  return <Card>
    <Row>{['', ...levels].map(level =>
      <Btn key={level} selected={level === value.level} onPress={() => onChange({ level, topic: '' })}>
        {level || t('ທຸກລະດັບ', 'All levels')}
      </Btn>)}</Row>
    <Row>
      <Btn selected={open || !!current} onPress={() => setOpen(!open)}>
        {current ? t(...current.title) : t('ເລືອກຫົວຂໍ້', 'Choose topic')} {open ? '▴' : '▾'}
      </Btn>
      {current && <Btn onPress={() => onChange({ ...value, topic: '' })}>{t('ທຸກຫົວຂໍ້', 'All topics')}</Btn>}
    </Row>
    {open && <Row>{topics.map(l => <Btn key={l.id} selected={current === l} onPress={() => {
      onChange({ ...value, topic: l.id })
      setOpen(false)
    }}>{l.level} · {t(...l.title)}</Btn>)}</Row>}
  </Card>
}

export function filterDeck(lessons, { level, topic }) {
  return lessons.filter(l => (!level || l.level === level) && (!topic || l.id === topic))
}
