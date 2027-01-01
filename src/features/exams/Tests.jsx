import {glossesFor,lemma,normalizeTerm,dictionary} from '../words/glossary'
import {loadWords} from '../words/wordData'
import Recordings from '../audio/Recordings'
import {Portfolio,FollowUp} from '../study/PracticeTools'
import Feedback from '../../components/Feedback'
import React, { useEffect, useState } from 'react'
import { Modal, View } from 'react-native'
import { Check, CircleDot, Clock3, Flag, NotebookPen, Timer, Trophy } from 'lucide-react-native'
import { AnswerFeedback, AnswerMark, AnswerOption, SheetCell } from '../../components/AnswerFeedback'
import { Achievement, Reveal } from '../../components/Motion'
import { course, missedQuestions } from '../../content/curriculum'
import Progress, { DisplaySettings } from '../progress/Progress.jsx'
import DataBackup from '../account/DataBackup'
import Account from '../account/Account'
import Rewards from '../progress/Rewards'
import Offline from '../../application/Offline'
import WritingReview from '../study/WritingReview'
import { examLibrary, examSkills } from './mockExams'
import ExamFilters from './ExamFilters'
import { ListeningPlayer } from '../audio/Listening'
import { dictationMisses, dictationRoute } from '../audio/dictation'
import { Voice } from '../audio/Speaking'
import { pronunciation } from '../audio/speechPractice'
import { examDate, hasAnswer, isCorrect } from '../../core/practice'
import { Bar, Btn, Card, Heading, Input, LinkGrid, LinkRow, Muted, Row, Txt, useStudy } from '../../components/ui'
export function TestLibrary() {
  const { p, t, go, state, title, begin, attempts, checkDeadline } = useStudy(),
    [lev, setLev] = useState(''),
    [skill, setSkill] = useState(''),
    [pick, setPick] = useState(null),
    [mode, setMode] = useState('timed'),
    [replaceId, setReplaceId] = useState(null),
    [failed, setFailed] = useState(false)
  const { bank, sets } = examLibrary(state.catalog, lev, skill)
  const a = state.session.active
  const limited = !!pick?.limit && attempts(pick.id) >= pick.limit
  function start(id) {
    setReplaceId(null)
    const expired = checkDeadline()
    if (expired) return go('result/' + expired)
    if (begin(pick, bank, id, mode)) go('exam')
    else setFailed(true)
  }
  return (
    <>
      <Heading
        title={t('ຫ້ອງຝຶກສອບ', 'Mock exams')}
        sub={t(
          'ເລືອກຊຸດສອບ ແລະ ໂໝດຝຶກ. ສົ່ງຄຳຕອບເພື່ອເບິ່ງຜົນ.',
          'Choose a test and a mode. Submit your answers to review the results.',
          'เลือกชุดข้อสอบและโหมดฝึก ส่งคำตอบเพื่อดูผลและทบทวน',
        )}
      />
      {a && (
        <LinkRow
          title={t('ເຮັດຊຸດເດີມຕໍ່', 'Resume current test')}
          detail={title(a.set)}
          icon={Timer}
          onPress={() => go('exam')}
        />
      )}
      {pick ? (
        <Reveal kind="detail">
          <Card>
            <Txt bold size="section">
              {title(pick)}
            </Txt>
            <Muted>
              {pick.ids.length} {t('ຂໍ້', 'questions')} · {mode === 'practice' ? t('ບໍ່ຈັບເວລາ','No time limit','ไม่จำกัดเวลา') : pick.minutes + ' ' + t('ນາທີ', 'min')} ·{' '}
              {pick.skill === 'Writing' ? t('ກວດດ້ວຍຕົນເອງຫຼັງສົ່ງ', 'Self-assessed after submission') : t('ເກນຜ່ານ', 'Pass mark') + ' ' + pick.pass + '%'}
            </Muted>
            {!pick.limit && !pick.log && <Row>
              <Btn selected={mode === 'practice'} onPress={() => setMode('practice')}>{t('ຝຶກບໍ່ຈັບເວລາ','Untimed practice','ฝึกไม่จับเวลา')}</Btn>
              <Btn selected={mode === 'timed'} onPress={() => setMode('timed')}>{t('ຈັບເວລາ','Timed','จับเวลา')}</Btn>
              <Btn selected={mode === 'simulation'} onPress={() => setMode('simulation')}>{t('ຈຳລອງການສອບ','Simulation','จำลองการสอบ')}</Btn>
            </Row>}
            <Muted>{mode==='practice'?t('ຂໍຄຳໃບ້ໄດ້','Hints available before submitting.','ขอคำใบ้ก่อนส่งได้'):t('ເວລາບໍ່ຢຸດເມື່ອປິດຫຼືໂຫຼດໃໝ່','The clock keeps running when you leave or refresh.','เวลาจะเดินต่อเมื่อออกจากหน้าหรือรีเฟรช')}</Muted>
            {!!pick.limit && (
              <Muted>
                {t('ຈຳນວນຄັ້ງ', 'Attempts')}: {attempts(pick.id)} / {pick.limit}
              </Muted>
            )}
            {(pick.log || mode === 'simulation') && (
              <Muted>
                {t(
                  'ຊຸດນີ້ນັບຄັ້ງທີ່ອອກຈາກໜ້າສອບ.',
                  'This test records how often you leave the app during the exam.',
                )}
              </Muted>
            )}
            {limited ? <Muted>{t('ເຈົ້າສອບຄົບຈຳນວນຄັ້ງແລ້ວ.', 'Attempt limit reached.')}</Muted> : a && (
              <Muted accessibilityLiveRegion="polite">{t(
                'ເຈົ້າມີຊຸດສອບທີ່ຍັງເຮັດບໍ່ແລ້ວ. ເຮັດຕໍ່ ຫຼື ຍົກເລີກຊຸດເດີມກ່ອນເລີ່ມຊຸດໃໝ່.',
                'You have a test in progress. Resume or discard it before starting a new one.',
              )}</Muted>
            )}
            {failed && <Muted accessibilityRole="alert">{t('ເລີ່ມຊຸດໃໝ່ບໍ່ໄດ້. ກວດພື້ນທີ່ເກັບຂໍ້ມູນ.', 'Could not start the test. Check device storage.')}</Muted>}
            <Row>
              {a && !limited ? (
                <Btn onPress={() => setReplaceId(a.id)}>{t('ຍົກເລີກຊຸດເດີມ ແລະ ເລີ່ມຊຸດໃໝ່', 'Discard & start new')}</Btn>
              ) : (
                <Btn primary disabled={limited} onPress={() => start()}>{t('ເລີ່ມສອບ', 'Begin test')}</Btn>
              )}
              <Btn onPress={() => { setPick(null); setFailed(false) }}>{t('ກັບຄືນ', 'Back to sets')}</Btn>
            </Row>
            {a && replaceId === a.id && (
              <Modal transparent animationType="none" onRequestClose={() => setReplaceId(null)}>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 12, backgroundColor: p.scrim }}>
                  <Card style={{ width: '100%', maxWidth: 460 }}>
                    <Txt bold size="section">{t('ຍົກເລີກຊຸດສອບເດີມບໍ?', 'Discard current test?')}</Txt>
                    <Muted>{t(
                      'ຄຳຕອບໃນຊຸດ “' + title(a.set) + '” ຈະຖືກລຶບໂດຍບໍ່ບັນທຶກຄະແນນ. ຈະເລີ່ມ “' + title(pick) + '” ທັນທີ.',
                      'Your answers for “' + title(a.set) + '” will be lost without a score. “' + title(pick) + '” will start immediately.',
                      'คำตอบในชุด “' + title(a.set) + '” จะถูกลบโดยไม่บันทึกคะแนน และจะเริ่มชุด “' + title(pick) + '” ทันที',
                    )}</Muted>
                    <Row>
                      <Btn onPress={() => setReplaceId(null)}>{t('ຍົກເລີກ', 'Cancel')}</Btn>
                      <Btn primary onPress={() => start(replaceId)}>{t('ຢືນຢັນ ແລະ ເລີ່ມຊຸດໃໝ່', 'Confirm & start new')}</Btn>
                    </Row>
                  </Card>
                </View>
              </Modal>
            )}
          </Card>
        </Reveal>
      ) : (
        <>
          <Card>
            <ExamFilters level={lev} setLevel={setLev} skill={skill} setSkill={setSkill} />
          </Card>
          <Muted>
            {sets.length} {t('ຊຸດຝຶກ', 'practice sets')}
          </Muted>
          <LinkGrid>{sets.map((s) => (
            <LinkRow
              key={s.id}
              icon={Clock3}
              title={title(s)}
              level={s.level}
              detail={
                s.ids.length +
                ' ' +
                t('ຂໍ້', 'questions') +
                ' · ' +
                s.minutes +
                t(' ນາທີ', ' min')
              }
              onPress={() => { setMode('timed'); setPick(s) }}
            />
          ))}</LinkGrid>
        </>
      )}
    </>
  )
}
export function Question({ q, value, change, disabled, checked, t, retry = false }) {
  if (q.type === 'speaking') {
    if (disabled) return <Txt bold>{q.prompt}</Txt>
    return <Voice ex={{ text: q.prompt }} answer={value} onAnswer={change} />
  }
  return <>
    {q.skill === 'Listening' ? <ListeningPlayer text={q.passage} /> : !!q.passage && <Txt>{q.passage}</Txt>}
    {retry ? <Txt bold size="section">{q.prompt}</Txt> : (
      <Reveal kind="slide" replay={q.id}>
        <Txt bold size="section">{q.prompt}</Txt>
      </Reveal>
    )}
    <Options q={q} t={t} disabled={disabled} checked={checked} value={value} change={change} />
  </>
}
function Options({ q, value, change, disabled, checked, t }) {
  if (q.type === 'writing') return <Input multiline label={t('ຂຽນຄຳຕອບ', 'Write your response')} value={value || ''} onChangeText={change} />
  if (q.type === 'fill')
    return (
      <Input
        label={t('ຄຳຕອບ', 'Your answer')}
        editable={!disabled}
        autoCapitalize="none"
        value={String(value || '')}
        onChangeText={change}
      />
    )
  const multi = q.type === 'multiple',
    list = Array.isArray(value) ? value : []
  return (
    <View className="gap-2">
      {multi && <Muted>{t('ເລືອກທຸກຄຳຕອບທີ່ຖືກ', 'Select all that apply')}</Muted>}
      {q.options.map((o) => (
        <AnswerOption
          key={o}
          checked={checked}
          correct={q.key.includes(o)}
          selected={multi ? list.includes(o) : value === o}
          disabled={disabled}
          onPress={() =>
            change(multi ? (list.includes(o) ? list.filter((v) => v !== o) : [...list, o]) : o)
          }
        >
          {o}
        </AnswerOption>
      ))}
    </View>
  )
}

export function GradedAnswer({ q, value, ok = isCorrect(q, value) }) {
  const { t } = useStudy()
  let response = value
  if (q.type === 'speaking' && value) {
    response = value.matches
      ? t('ຄຳທີ່ກົງກັນ', 'Words matched') + ' · ' + value.matches.filter(Boolean).length + '/' + value.matches.length
      : t('ປະເມີນຕົນເອງ', 'Self-assessed') + ' · ' + (value.self ? '≥ 80%' : '< 80%')
  }
  return <AnswerFeedback ok={ok} value={response} answer={q.key.join(q.type === 'multiple' ? ', ' : ' / ')} />
}

function ReviewSheet({ rows }) {
  const { t } = useStudy()
  const [index, select] = useState(null)
  const count = rows.filter(row => row.ok).length
  const item = rows[index]
  return (
    <Card style={{ flexGrow: 1 }}>
      <Txt bold size="subtitle">{t('ໃບຄຳຕອບ', 'Answer sheet')}</Txt>
      <Row>
        <AnswerMark ok label={t('ຖືກຕ້ອງ', 'Correct') + ' · ' + count} />
        <AnswerMark ok={false} label={t('ບໍ່ຖືກຕ້ອງ', 'Incorrect', 'ไม่ถูกต้อง') + ' · ' + (rows.length - count)} />
      </Row>
      <Muted>{t('ເລືອກເລກຂໍ້ເພື່ອທົບທວນຄຳຕອບ', 'Select a number to review your answer.', 'เลือกเลขข้อเพื่อทบทวนคำตอบ')}</Muted>
      <Row>
        {rows.map(({ q, ok }, i) => <SheetCell key={q.id} index={i + 1} ok={ok} selected={index === i}
          onPress={() => select(index === i ? null : i)} />)}
      </Row>
      {item && <>
        <Txt bold>{index + 1}. {item.q.prompt}</Txt>
        <GradedAnswer {...item} />
      </>}
    </Card>
  )
}

export function Exam() {
  const { state, go, t, title, save, finish, checkDeadline, activity, explanation } = useStudy(),
    [now, setNow] = useState(Date.now),
    [hint,setHint]=useState(0),
    [confirm, setConfirm] = useState(false)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(timer)
  }, [])
  const a = state.session.active
  if (!a) return <LinkRow title={t('ເລືອກຊຸດຝຶກ', 'Browse exams')} onPress={() => go('library')} />
  function current(action) {
    const expired = checkDeadline()
    if (expired) {
      go('result/' + expired)
      return
    }
    action()
  }
  const q = a.items[a.index],
    practice = a.mode === 'practice' && q.type !== 'writing',
    checked = practice && hint === 2 && hasAnswer(a.answers[q.id]),
    sec = Math.max(0, Math.ceil((a.deadline - now) / 1000)),
    done = a.items.filter((q) => hasAnswer(a.answers[q.id])).length
  const move = (i) =>
    current(() => {
      setHint(0)
      a.index = i
      save('session')
    })
  return (
    <>
      <Heading
        title={title(a.set)}
        sub={
          a.mode === 'practice' ? t('ຝຶກບໍ່ຈັບເວລາ','Untimed practice','ฝึกไม่จับเวลา') : t('ເວລາທີ່ເຫຼືອ', 'Time remaining') +
          ' · ' +
          Math.floor(sec / 60) +
          ':' +
          String(sec % 60).padStart(2, '0')
        }
      />
      {confirm ? (
        <Card>
          <Txt bold size="section">
            {t('ສົ່ງຄຳຕອບບໍ?', 'Submit this test?')}
          </Txt>
          <Muted>
            {a.items.length - done} {t('ຂໍ້ຍັງບໍ່ໄດ້ຕອບ', a.items.length - done === 1 ? 'question unanswered' : 'questions unanswered')}
          </Muted>
          <Row>{a.items.map((item,i)=>{
            const blank=!hasAnswer(a.answers[item.id])
            return (blank || a.flags[item.id] || a.unsure?.[item.id]) && <Btn key={item.id} onPress={()=>{setConfirm(false);move(i)}}>
              {i+1} · {blank?t('ບໍ່ໄດ້ຕອບ','Unanswered'):a.flags[item.id]?t('ໝາຍໄວ້','Flag'):t('ບໍ່ແນ່ໃຈ','Unsure','ไม่แน่ใจ')}
            </Btn>
          })}</Row>
          <Row>
            <Btn primary onPress={() => current(() => go('result/' + finish()))}>
              {t('ຢືນຢັນສົ່ງ', 'Confirm submission')}
            </Btn>
            <Btn onPress={() => setConfirm(false)}>{t('ເຮັດຕໍ່', 'Keep working')}</Btn>
          </Row>
        </Card>
      ) : (
        <>
          <Card>
            <Row>
              <Muted>
                {a.index + 1} / {a.items.length} · {q.level}
              </Muted>
              <Btn
                icon={Flag}
                selected={!!a.flags[q.id]}
                onPress={() =>
                  current(() => {
                    a.flags[q.id] = !a.flags[q.id]
                    save('session')
                  })
                }
              >
                {t('ໝາຍໄວ້', 'Flag')}
              </Btn>
              {q.type!=='writing' && <Btn selected={!!a.unsure?.[q.id]} onPress={()=>current(()=>{
                a.unsure ??= {}
                a.unsure[q.id]=!a.unsure[q.id]
                save('session')
              })}>{t('ບໍ່ແນ່ໃຈ','Unsure','ไม่แน่ใจ')}</Btn>}
            </Row>
            <Question
              key={q.id}
              q={q}
              checked={checked}
              value={a.answers[q.id]}
              t={t}
              change={(v) =>
                current(() => {
                  if (state.session.active !== a || a.items[a.index] !== q) return
                  if (checked) setHint(0)
                  activity()
                  a.answers[q.id] = v
                  save('session')
                })
              }
            />
            {practice && !checked && <>
              {hint === 1 && <Muted>{course.find(l=>l.id===q.lessonId)?.form || t('ກວດຄຳສຳຄັນໃນໂຈດ','Look for the key words and time markers.','ดูคำสำคัญและคำบอกเวลาในโจทย์')}</Muted>}
              <Row>
                <Btn disabled={!hasAnswer(a.answers[q.id])} onPress={() => setHint(2)}>
                  {t('ກວດແລະເບິ່ງຄຳອະທິບາຍ','Check and explain','ตรวจและดูคำอธิบาย')}
                </Btn>
                <Btn selected={hint === 1} onPress={() => setHint(hint ? 0 : 1)}>{t('ຄຳໃບ້','Hint','คำใบ้')}</Btn>
              </Row>
            </>}
            {checked && <View style={{ gap: 6 }}>
              {q.type !== 'single' && <GradedAnswer q={q} value={a.answers[q.id]} />}
              <Muted>{explanation(q)}</Muted>
            </View>}
            <Row>
              <Btn disabled={!a.index} onPress={() => move(a.index - 1)}>
                {t('ກ່ອນໜ້າ', 'Previous')}
              </Btn>
              {a.index + 1 < a.items.length && (
                <Btn primary onPress={() => move(a.index + 1)}>
                  {t('ຕໍ່ໄປ', 'Next')}
                </Btn>
              )}
              <Btn onPress={() => setConfirm(true)}>{t('ສົ່ງຄຳຕອບ', 'Submit test')}</Btn>
            </Row>
          </Card>
          <Card>
            <Txt bold>
              {t('ໃບຄຳຕອບ', 'Answer sheet')} · {done}/{a.items.length}
            </Txt>
            {!state.storageIssue && <Muted>{t('ບັນທຶກໃນອຸປະກອນແລ້ວ', 'Saved on this device')}</Muted>}
            <Bar value={done} total={a.items.length} />
            <Row>
              {a.items.map((item, i) => (
                <Btn
                  key={item.id}
                  selected={a.index === i}
                  label={(i + 1) + ' · ' + (hasAnswer(a.answers[item.id]) ? t('ຕອບແລ້ວ', 'Answered') : t('ບໍ່ໄດ້ຕອບ', 'Unanswered')) +
                    (a.flags[item.id] ? ' · ' + t('ໝາຍໄວ້', 'Flag') : '')}
                  icon={a.flags[item.id] ? Flag : hasAnswer(a.answers[item.id]) ? CircleDot : undefined}
                  onPress={() => move(i)}
                >
                  {i + 1}
                </Btn>
              ))}
            </Row>
          </Card>
        </>
      )}
    </>
  )
}
function ExplainChoice({q,value}) {
  const {t,go,explanation}=useStudy()
  const [open,toggle]=useState(false)
  const [index,store]=useState(null)
  const lesson=course.find(l=>l.id===q.lessonId)
  useEffect(()=>{
    if (!open || q.skill!=='Vocabulary')return
    let live=true
    loadWords().then(words=>{if(live)store(dictionary(words).index)}).catch(()=>{})
    return ()=>{live=false}
  },[open,q.skill])
  const selected=Array.isArray(value)?value:[value]
  return <>
    <Btn selected={open} onPress={()=>toggle(!open)}>{t('ເປັນຫຍັງຈຶ່ງຜິດ?','Why was this wrong?','ทำไมข้อนี้ผิด')}</Btn>
    {open && <>
      <Txt>{explanation(q)}</Txt>
      {lesson?.form && <Muted>{lesson.form}</Muted>}
      {lesson?.evidence && <Txt>{lesson.evidence}</Txt>}
      {index && q.options.map(option=>{
        const entry=index.get(lemma(normalizeTerm(option).replace(/^as /,''),index))
        if(!entry)return null
        const detail=glossesFor(entry.word)[0]
        const text = option + ' · ' + (detail?t(detail.lo,detail.en||entry.meanings[0],detail.th):entry.meanings[0])
        return q.key.includes(option) || selected.includes(option)
          ? <AnswerMark key={option} ok={q.key.includes(option)}>{text}</AnswerMark>
          : <Muted key={option}>{text}</Muted>
      })}
      {lesson?<Btn onPress={()=>go('lesson/'+lesson.id)}>{t('ແຫຼ່ງ','Source','ที่มา')} · {t(...lesson.title)}</Btn>:<Muted>Folio · {q.id}</Muted>}
    </>}
  </>
}

export function Journal({ id }) {
  const { p, t, title, state, completed, go, explanation, skillName } = useStudy(),
    [wrong, setWrong] = useState(false)
  const r = state.session.results.find((x) => x.id === id)
  if (id && !r)
    return <LinkRow title={t('ເບິ່ງຜົນສອບ', 'View results')} onPress={() => go('history')} />
  if (r) {
    if (r.rows[0].q.type === 'writing') return <>
      <Heading title={title(r)} sub={examDate(r.at, state.lang) + ' · ' + t('ກວດວຽກຂຽນດ້ວຍຕົນເອງ', 'Self-assessment · no automatic grade')} />
      {r.timedOut && <Muted>{t('ສົ່ງເມື່ອໝົດເວລາ', 'Submitted when time expired')}</Muted>}
      {r.rows.map(({ q, value }) => <Card key={q.id}>
        <Muted>{q.passage}</Muted>
        <Txt bold>{q.prompt}</Txt>
        <Txt>{value || t('ບໍ່ໄດ້ຕອບ', 'Unanswered')}</Txt>
        <WritingReview lessonId={q.lessonId} sample={q.sample} reviewId={r.id + '-' + q.id} value={value} />
      </Card>)}
      <Btn onPress={() => go('history')}>{t('ຜົນການຮຽນ', 'My progress')}</Btn>
    </>
    const pct = Math.round((r.score * 100) / r.rows.length)
    const passed = r.score * 100 >= r.pass * r.rows.length
    const untested = examSkills.filter(skill => !r.rows.some(row => row.q.skill === skill))
    return (
      <>
        <Heading title={title(r)} sub={examDate(r.at, state.lang)} />
        <LinkGrid>
          <Card style={{ flexGrow: 1 }}>
            <Row>
              {passed && <Achievement><Trophy color={p.warning} size={24} /></Achievement>}
              <Txt size="section" bold>{r.score} / {r.rows.length} · {pct}%</Txt>
              <Muted>{passed ? t('ຜ່ານ', 'Passed') : t('ຍັງບໍ່ຮອດເກນ', 'Below pass mark')} · {r.pass}%</Muted>
            </Row>
            {r.timedOut && <Muted>{t('ສົ່ງເມື່ອໝົດເວລາ', 'Submitted when time expired')}</Muted>}
            {r.exits != null && (
              <Muted>
                {t('ຈຳນວນຄັ້ງທີ່ອອກ', 'Tab exits')} · {r.exits}
              </Muted>
            )}
            {examSkills.map((skill) => {
              const rows = r.rows.filter((v) => v.q.skill === skill)
              return rows.length ? (
                <Muted key={skill}>
                  {skillName(skill)} · {rows.filter((v) => v.ok).length}/{rows.length}
                </Muted>
              ) : null
            })}
            {!!untested.length && <Muted>{t('ຍັງບໍ່ໄດ້ວັດ','Not assessed','ยังไม่ได้วัด')} · {untested.map(skillName).join(', ')}</Muted>}
            <Muted>{t('ຖືກແຕ່ບໍ່ແນ່ໃຈ','Correct but unsure','ถูกแต่ไม่แน่ใจ')} · {r.rows.filter(row=>row.ok && row.unsure).length}</Muted>
          </Card>
          <ReviewSheet rows={r.rows} />
        </LinkGrid>
        <Row>
          <Btn selected={wrong} onPress={() => setWrong(!wrong)}>
            {t('ເບິ່ງແຕ່ຂໍ້ທີ່ພາດ', 'Incorrect only')}
          </Btn>
          <Btn onPress={() => go('mistakes')}>{t('ຝຶກແກ້ຂໍ້ຜິດ', 'Practise mistakes')}</Btn>
        </Row>
        {[...new Set(r.rows.filter(row => !row.ok && row.q.lessonId).map(row => row.q.lessonId))]
          .map(key => course.find(l => l.id === key)).filter(Boolean).map(l =>
            <LinkRow key={l.id} title={t(...l.title)} detail={t('ທົບທວນບົດຮຽນ','Review lesson') + ' · ' +
              r.rows.filter(row => !row.ok && row.q.lessonId === l.id).length} onPress={() => go('lesson/' + l.id)} />)}
        {r.rows.map(({ q, value, ok, unsure }, i) => (!wrong || !ok) && (
          <Card key={q.id}>
            {q.passage && <Muted>{q.passage}</Muted>}
            <Txt bold>{i + 1}. {q.prompt}</Txt>
            <GradedAnswer q={q} value={value} ok={ok} />
            {q.type === 'speaking' && <Txt>IPA · {pronunciation(q.prompt)}</Txt>}
            {unsure && <Muted>{t('ບໍ່ແນ່ໃຈ','Unsure','ไม่แน่ใจ')}</Muted>}
            {!ok && q.skill==='Grammar' && q.lessonId && <FollowUp lessonId={q.lessonId} exclude={r.rows.map(row=>row.q.id)}/>}
            <Feedback id={'question/'+q.id}/>
            {!ok && q.type!=='speaking' ? <ExplainChoice q={q} value={value}/> : explanation(q) !== q.passage && <Muted>{explanation(q)}</Muted>}
            {q.lessonId && (
              <Btn onPress={() => go('lesson/' + q.lessonId)}>
                {t('ທົບທວນບົດຮຽນ', 'Review lesson')}
              </Btn>
            )}
          </Card>
        ))}
      </>
    )
  }
  return (
    <>
      <Heading title={t('ຜົນການຮຽນ', 'My progress')} />
      <DisplaySettings />
      <Account />
      <Offline />
      <Card>
        <View className="flex-row items-center justify-between flex-wrap gap-1">
          <Txt bold>{t('ບົດຮຽນທີ່ຈົບ', 'Lessons completed')}</Txt>
          <Txt bold size="section">{completed} / {course.length}</Txt>
        </View>
        <Bar value={completed} total={course.length} />
      </Card>
      <Progress key={Object.keys(state.daily).length} />
      <Rewards />
      <Portfolio/>
      <Recordings/>
      <DataBackup />
      <Txt bold size="section">
        {t('ຜົນສອບ', 'Exam history')}
      </Txt>
      {!state.session.results.length && (
        <LinkRow
          icon={Timer}
          title={t('ເລີ່ມຝຶກສອບຄັ້ງທຳອິດ', 'Take your first mock exam')}
          onPress={() => go('library')}
        />
      )}
      {state.session.results.map((r) => (
        <LinkRow
          key={r.id}
          title={title(r)}
          detail={(r.rows[0].q.type === 'writing' ? t('ຕອບແລ້ວ', 'Answered') + ' ' : '') + r.score + '/' + r.rows.length + ' · ' + examDate(r.at, state.lang)}
          onPress={() => go('result/' + r.id)}
        />
      ))}
      {course
        .filter((l) => state.learning[l.id]?.completed)
        .map((l) => (
          <LinkRow
            key={l.id}
            title={t(...l.title)}
            icon={Check}
            onPress={() => go('lesson/' + l.id)}
          />
        ))}
    </>
  )
}
export function Mistakes() {
  const { p, state, t, go, explanation, activity, saving } = useStudy(),
    rows = missedQuestions(state.session.results,true),
    dictations = dictationMisses(state.dictation),
    [index, setIndex] = useState(0),
    [value, setValue] = useState(''),
    [checked, setChecked] = useState(false)
  const row = rows[index],
    q = row?.q
  return (
    <>
      <Heading
        title={t('ປຶ້ມຂໍ້ທີ່ພາດ', 'Mistake notebook')}
        sub={t(
          'ລອງຂໍ້ທີ່ຕອບຜິດໃນການສອບລ່າສຸດຂອງແຕ່ລະຄຳຖາມ.',
          'Retry questions you missed on your most recent attempt at each one.',
        )}
      />
      {!!dictations.length && <Card>
        <Txt bold size="section">{t('ຂຽນຕາມສຽງ', 'Dictation', 'เขียนตามเสียง')} · {dictations.length}</Txt>
        {dictations.map(({ id, lesson, index }) => <LinkRow key={id}
          title={t(...lesson.title) + ' · ' + t('ປະໂຫຍກ', 'Sentence', 'ประโยค') + ' ' + (index + 1)}
          level={lesson.level} detail={state.dictation[id].matched + ' / ' + state.dictation[id].total}
          onPress={() => go(dictationRoute(lesson, index))} />)}
      </Card>}
      {q ? (
        <Card>
          <Muted>
            {index + 1} / {rows.length}
          </Muted>
          <Question key={q.id} q={q} t={t} retry checked={checked} disabled={checked} value={value} change={setValue} />
          {checked ? (
            <Reveal style={{ gap: 12 }}>
              {q.type !== 'single' && <GradedAnswer q={q} value={value} />}
              {q.skill === 'Listening' && q.passage !== explanation(q) && <Muted>{q.passage}</Muted>}
              {q.type === 'speaking' && <Txt>IPA · {pronunciation(q.prompt)}</Txt>}
              <Muted>{explanation(q)}</Muted>
              <Row>
                <Btn
                  primary
                  onPress={() => {
                    setIndex(index + 1)
                    setValue('')
                    setChecked(false)
                  }}
                >
                  {t('ໄປຕໍ່', 'Continue')}
                </Btn>
                {q.lessonId && (
                  <Btn onPress={() => go('lesson/' + q.lessonId)}>
                    {t('ອ່ານບົດຮຽນ', 'Read lesson')}
                  </Btn>
                )}
              </Row>
            </Reveal>
          ) : (
            <Btn primary disabled={!hasAnswer(value)} onPress={() => { saving.retries++; activity(q.skill, Number(isCorrect(q, value))); setChecked(true) }}>
              {t('ກວດຄຳຕອບ', 'Check answer')}
            </Btn>
          )}
        </Card>
      ) : dictations.length && !rows.length ? null : (
        <Card>
          <NotebookPen size={24} color={p.dim} />
          <Txt bold>
            {rows.length
              ? t('ທົບທວນຄົບແລ້ວ', 'Review complete')
              : t('ຍັງບໍ່ມີຂໍ້ຜິດຈາກການສອບ', 'No missed questions to review yet')}
          </Txt>
          <Btn onPress={() => go('library')}>{t('ເລືອກຊຸດຝຶກ', 'Browse exams')}</Btn>
        </Card>
      )}
    </>
  )
}
