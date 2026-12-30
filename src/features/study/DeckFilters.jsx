import React, { useState } from 'react'
import { Btn, Card, LevelFilter, Row, useStudy } from '../../components/ui'

export default function DeckFilters({ lessons, value, onChange }) {
  const { t } = useStudy()
  const [open, setOpen] = useState(false)
  const topics = lessons.filter(l => !value.level || l.level === value.level)
  const current = topics.find(l => l.id === value.topic)
  return <Card>
    <LevelFilter value={value.level} onChange={level => onChange({ level, topic: '' })} />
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
