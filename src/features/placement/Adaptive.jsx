import React from 'react'
import { advance, correct, placementLength } from './adaptive.js'
import { skills } from '../../core/standards'
import { ListeningPlayer } from '../audio/Listening'
import { Reveal } from '../../components/Motion'
import { AnswerFeedback } from '../../components/AnswerFeedback'
import { Bar, Btn, Card, Heading, Muted, Txt, useStudy } from '../../components/ui'

export default function Adaptive() {
  const { state, save, t, activity, explanation, skillName, go } = useStudy()
  const a = state.adaptive
  const n = a.answers.length
  const q = a.items[n]
  function update(next) {
    state.adaptive = next
    save('adaptive')
  }
  return <>
    <Heading title={t('ວັດລະດັບແບບປັບຄວາມຍາກ','Adaptive placement','วัดระดับแบบปรับความยาก')}
      sub={t('ຜົນ CEFR ເປັນການປະເມີນເບື້ອງຕົ້ນ ບໍ່ລວມການຂຽນແລະການເວົ້າ.',
      'Preliminary CEFR estimate. Writing and speaking are assessed separately.',
      'ผล CEFR เป็นการประเมินเบื้องต้น ประเมินการเขียนและการพูดแยกต่างหาก')} />
    <Card>
      <Bar value={n} total={placementLength} />
      {q ? <>
        <Muted>{n+1} / {placementLength} · {skillName(q.skill)} · {q.level}</Muted>
        {q.skill === 'Listening' ? <ListeningPlayer key={q.id} text={q.passage} /> : !!q.passage && <Txt>{q.passage}</Txt>}
        <Reveal kind="slide" replay={n}><Txt bold size="section">{q.prompt}</Txt></Reveal>
        {q.options.map(o => <Btn key={o} selected={o === a.choice} onPress={() => update({...a,choice:o})}>{o}</Btn>)}
        <Btn primary disabled={a.choice === null} onPress={() => { update(advance(a)); activity() }}>{t('ຕໍ່ໄປ','Next')}</Btn>
      </> : <>
        <Txt bold size="section">{t('ລະດັບທີ່ແນະນຳ','Suggested level')} · {a.level}</Txt>
        {skills.map(skill => <Txt key={skill}>{skillName(skill)} · {a.items.filter((v,i) => v.skill === skill && correct(a,i)).length}/4</Txt>)}
        <Btn primary onPress={() => { state.level = a.level; save('level'); go('learn') }}>{t('ໃຊ້ລະດັບນີ້','Use this level','ใช้ระดับนี้')}</Btn>
        <Btn onPress={() => go('library')}>{t('ຝຶກຂຽນ ແລະ ເວົ້າ','Writing and speaking tests','ข้อสอบเขียนและพูด')}</Btn>
        <Btn onPress={() => update(advance())}>{t('ລອງອີກຄັ້ງ','Try again')}</Btn>
      </>}

    </Card>
    {!q && a.items.map((item,i) => <Card key={item.id}>
      <Txt bold>{i + 1}. {item.prompt}</Txt>
      <AnswerFeedback ok={correct(a,i)} value={a.answers[i]} answer={item.key[0]} />
      <Muted>{explanation(item)}</Muted>
      {!correct(a,i) && item.lessonId && <Btn onPress={() => go('lesson/' + item.lessonId)}>{t('ທົບທວນບົດຮຽນ','Review lesson')}</Btn>}
    </Card>)}
  </>
}
