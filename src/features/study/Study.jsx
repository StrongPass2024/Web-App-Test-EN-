import Listen from '../audio/Listen'
import Recall from './Recall'
import { ReviewCard } from './DailyReview'
import {Versions,FollowUp,Dialogue} from './PracticeTools'
import {lessonThai} from '../../i18n/lessonThai'
import React, { useEffect, useState } from 'react'
import { Pressable, View, useWindowDimensions } from 'react-native'
import {
  ArrowRight,
  BookA,
  BookOpen,
  BookmarkCheck,
  Check,
  ChevronRight,
  FileCheck2,
  GraduationCap,
  Headphones,
  Layers,
  ListChecks,
  NotebookPen,
  NotebookTabs,
  Timer,
} from 'lucide-react-native'
import { course, searchLessons } from '../../content/curriculum'
import { paths } from '../../content/paths'
import { levels, shuffle } from '../../core/practice'
import { readings } from '../../content/reading'
import { listeningLessons } from '../../content/listening'
import { wordStats, wordCount, supplementalCount, markWord } from '../words/wordPractice'
import { Bar, Btn, Card, Heading, Input, LevelBadge, LevelFilter, LinkGrid, LinkRow, Muted, Row, Txt, useStudy } from '../../components/ui'
import { Achievement, FlipSurface, Reveal } from '../../components/Motion'
import WritingReview from './WritingReview'
import DeckFilters, { filterDeck } from './DeckFilters'
import BookArt from '../../components/BookArt'
import { LessonNote } from '../notes/Notes'
import { streak } from '../progress/progress.js'
import Passage from './Passage'
import Plan from '../progress/Plan'
import Tutor from './Tutor'
import { plan } from '../progress/planner'
import { AnswerFeedback, AnswerOption } from '../../components/AnswerFeedback'
const spaces = [
  ['grammar', BookOpen, 'Grammar lab', 'ໄວຍາກອນ', 'plum'],
  ['library', Timer, 'Mock exams', 'ຫ້ອງຝຶກສອບ', 'blue'],
  ['mistakes', NotebookPen, 'Mistake notebook', 'ປຶ້ມຂໍ້ທີ່ພາດ', 'leaf'],
]
export function Dashboard() {
  const { state, t, go, p, ui, completed, save } = useStudy(),
    large = useWindowDimensions().width >= 730 && !state.preferences.largeText
  const schedule = plan(state)
  const next = schedule.week[0].lesson
  const recent = state.session.results[0]
  const stats = wordStats(state.words)
  return (
    <>
      <Heading
        title={t('ຫ້ອງຮຽນກ່ອນສອບ', 'Your study desk')}
        sub={t(
          'ທົບທວນກົດໄວຍາກອນ ລອງເຮັດຂໍ້ສອບ ແລ້ວກັບມາແກ້ຈຸດທີ່ພາດ.',
          'Study a rule, try it under exam conditions, then revisit what you missed.',
        )}
        action={<Btn icon={NotebookTabs} onPress={() => go('notes')}>
          {t('ບັນທຶກຂອງຂ້ອຍ', 'My notes')}
        </Btn>}
      />
      <ReviewCard />
      {!state.preferences.purpose && <Card style={large && {flexDirection:'row',flexWrap:'wrap',alignItems:'center',justifyContent:'space-between'}}>
        <Txt bold>{t('ເປົ້າໝາຍຂອງເຈົ້າ','What are you learning for?','อยากเรียนไปใช้เรื่องอะไร')}</Txt>
        <Row>{[t('ຊີວິດປະຈຳວັນ','Everyday English','ชีวิตประจำวัน'),t('ກຽມສອບ','Exam preparation','เตรียมสอบ'),t('ຮຽນຕາມຫ້ອງ','Classwork','เรียนตามห้อง'),t('ຂ້າມ','Skip')].map((label,i)=>
          <Btn key={i} style={!large && {flexBasis:state.preferences.largeText?'100%':'46%',flexGrow:1}}
            onPress={()=>{state.preferences.purpose=['daily','exam','class','skip'][i];save('preferences')}}>{label}</Btn>)}</Row>
      </Card>}
      <View
        className="overflow-hidden"
        style={{
          backgroundColor: p.hero, ...ui.card, borderWidth: 1, borderColor: p.line,
          flexDirection: 'row', alignItems: 'center',
        }}
      >
        <View pointerEvents="none" style={{position:'absolute',right:'-5%',top:'-35%',width:'46%',aspectRatio:1,borderRadius:600,backgroundColor:p.heroDetail}} />
        <View pointerEvents="none" style={{position:'absolute',right:'12%',bottom:'-70%',width:'34%',aspectRatio:1,borderRadius:600,backgroundColor:p.heroDetail}} />
        <View style={{ flex: 1, gap: 6 }}>
          <Row>
            <View
              className="rounded-full px-3 py-1 flex-row items-center gap-2"
              style={{ backgroundColor: p.card }}
            >
              <BookmarkCheck size={14} color={p.brand} />
              <Txt bold size="caption" color={p.brand}>
                {t('ບົດຮຽນຂອງເຈົ້າ', 'Your next lesson')}
              </Txt>
            </View>
            <LevelBadge level={next.level} />
            <Txt size="label" color={p.ink}>
              {schedule.week[0].lessonMinutes} {t('ນາທີ', 'min')}
            </Txt>
          </Row>
          <Txt
            size="section"
            color={p.ink}
            bold
            style={{ letterSpacing: -0.2 }}
          >
            {t(...next.title)}
          </Txt>
          <Txt numberOfLines={3} color={p.ink} style={{ maxWidth: 570 }}>
            {next.form || t(...next.intro)}
          </Txt>
          <Btn primary icon={ArrowRight} style={{ alignSelf: 'flex-start', marginTop: 4 }} onPress={() => go('lesson/' + next.id)}>
            {schedule.week[0].rest?t('ຮຽນໃນວັນພັກ','Study on rest day','เรียนในวันพัก'):t('ເລີ່ມມື້ນີ້','Start today','เริ่มวันนี้')}
          </Btn>
        </View>
        {!state.preferences.largeText && <Reveal kind="book" delay={90} style={{ width: large ? '32%' : '29%' }}>
          <BookArt height={large ? 138 : 84} />
        </Reveal>}
      </View>
      {schedule.returning && !schedule.week[0].rest && <Muted>{t('ກັບມາຝຶກ 5 ນາທີ','Welcome back · five-minute practice','กลับมาเริ่มเบา ๆ ด้วยการฝึก 5 นาที')}</Muted>}
      <Plan plan={schedule} />
      {schedule.week[0].reason==='missed' && next.track==='grammar' && <FollowUp key={next.id} lessonId={next.id}
        exclude={state.session.results.slice(0,1).flatMap(r=>r.rows.map(row=>row.q.id))}/>}
      <LinkRow title={t('ພາລະກິດ · ປ່ຽນເວລາລົດ','Mission · A change of departure time','ภารกิจ · รถเปลี่ยนเวลา')} icon={Headphones} onPress={()=>go('mission')}/>
      <Tutor />
      <LinkRow icon={BookmarkCheck} title={t('ຜົນການຮຽນ', 'My progress')}
        detail={t('ຝຶກຕິດຕໍ່ກັນ', 'Daily streak') + ' · ' + streak(state.daily) + '   /   ' + t('ເປົ້າໝາຍຄຳສັບປະຈຳວັນ', 'Daily word goal') + ' · ' + stats.today + '/' + state.preferences.wordGoal}
        onPress={() => go('history')} />
      <LinkGrid>{['placement','adaptive'].map((kind,i)=>{
        const total=i?16:12
        const done=state[kind]?.answers.length || 0
        const action=done===total?t('ເບິ່ງຜົນ','See result'):state[kind]?t('ເຮັດຕໍ່','Resume','ทำต่อ'):t('ເລີ່ມ','Start','เริ่ม')
        return <LinkRow key={kind} icon={GraduationCap}
          title={(i?t('ວັດລະດັບແບບປັບຄວາມຍາກ','Adaptive placement','วัดระดับแบบปรับความยาก'):t('ທົດສອບວັດລະດັບ','Placement test'))+' · '+total+' '+t('ຂໍ້','questions')}
          detail={action+' · '+done+' / '+total+' · CEFR A1–C2'}
          onPress={()=>go(i?'placement/adaptive':'placement')} />
      })}</LinkGrid>
      {state.session.active && (
        <LinkRow
          icon={Timer}
          title={t('ເຮັດຊຸດເດີມຕໍ່', 'Resume current test')}
          onPress={() => go('exam')}
        />
      )}
      <View style={{ flexDirection: large ? 'row' : 'column', gap: ui.page.gap }}>
        {[
          ['words', BookA, t('ຄັງຄຳສັບ', 'Word bank'), (wordCount+supplementalCount) + ' ' + t('ຄຳ', 'words') + ' · ' + stats.due + ' ' + t('ຄຳຕ້ອງທວນ', 'due')],
          ['path/reading', NotebookPen, t('ອ່ານແລະຂຽນ', 'Read & write'), readings.length + ' ' + t('ເລື່ອງ', 'texts') + ' · A1–C2'],
          ['listen', Headphones, t('ຝຶກຟັງ', 'Listening'), listeningLessons.length + ' ' + t('ບົດຝຶກ', 'exercises') + ' · A1–C2'],
        ].map(([route, icon, title, detail]) => (
          <View key={route} style={{ flex: large ? 1 : undefined }}>
            <LinkRow title={title} detail={detail} icon={icon} onPress={() => go(route)} />
          </View>
        ))}
      </View>
      <Txt bold size="section">
        {t('ເຄື່ອງມືກຽມສອບ', 'Exam prep toolkit')}
      </Txt>
      <View style={{ flexDirection: large ? 'row' : 'column', gap: ui.page.gap }}>
        {spaces.map(([to, Icon, en, lo, tone], i) => (
          <Reveal key={to} delay={80 + i * 65} style={{ flex: large ? 1 : undefined }}>
            <Pressable
              accessibilityRole="button"
              onPress={() => go(to)}
              className="gap-2"
              style={({ pressed }) => ({
                flex: large ? 1 : undefined,
                ...ui.card,
                backgroundColor: pressed ? p.hover : p[tone],
                borderWidth: 1, borderColor: p.line,
              })}
            >
              <View className="flex-row justify-between items-center">
                <View className="rounded-lg p-2" style={{ backgroundColor: p.card }}>
                  <Icon color={p[tone + 'Ink']} size={19} />
                </View>
                <ChevronRight color={p[tone + 'Ink']} size={18} />
              </View>
              <View>
                <Txt bold color={p[tone + 'Ink']} size="subtitle">
                  {t(lo, en)}
                </Txt>
                <Txt color={p[tone + 'Ink']} size="label">
                  {
                    [
                      course.filter(l => l.track === 'grammar').length + t(' ບົດ · A1 ຫາ C2', ' lessons · A1 to C2'),
                      t('ຈັບເວລາ ແລະ ເບິ່ງຄຳຕອບ', 'Timed sets with answer review'),
                      t('ຝຶກຄືນຈາກຜົນສອບ', 'Retry questions from your results'),
                    ][i]
                  }
                </Txt>
              </View>
            </Pressable>
          </Reveal>
        ))}
      </View>
      <View style={{ flexDirection: large ? 'row' : 'column', gap: ui.page.gap }}>
        <Card style={{ flex: 1 }}>
          <Txt bold size="section">
            {t('ຄວາມຄືບໜ້າ', 'Course progress')}
          </Txt>
          <Txt size="section" bold color={p.brand}>
            {completed} / {course.length}
          </Txt>
          <Bar value={completed} total={course.length} />
          <Muted>{t('ບົດຮຽນທີ່ຮຽນຈົບ', 'Lessons completed')}</Muted>
        </Card>
        <Card style={{ flex: 1 }}>
          <Txt bold size="section">
            {t('ຝຶກຈື່ ແລະ ຝຶກສຽງ', 'Recall and pronunciation')}
          </Txt>
          <Row>
            <Btn icon={Layers} onPress={() => go('cards')}>
              {t('ບັດຄຳ', 'Flashcards')}
            </Btn>
            <Btn icon={ListChecks} onPress={() => go('build')}>
              {t('ຮຽງປະໂຫຍກ', 'Build a sentence')}
            </Btn>
            <Btn icon={Headphones} onPress={() => go('speak')}>
              {t('ຝຶກເວົ້າ', 'Speaking')}
            </Btn>
          </Row>
          {recent && (
            <Muted>
              {recent.rows[0].q.type === 'writing' ? t('ຕອບແລ້ວ', 'Writing responses') : t('ຄະແນນຫຼ້າສຸດ', 'Latest score')} · {recent.score}/{recent.rows.length}
            </Muted>
          )}
        </Card>
      </View>
    </>
  )
}
export function Directory({ page, id }) {
  const { t, state, go, view, remember, refresh } = useStudy()
  const {filter='',query='',draftsOnly=false}=view
  const change = patch=>{remember({...patch,y:0});refresh()}
  const isGrammar = page === 'grammar',
    track = paths.find((p) => p.id === id)

  const list = searchLessons(query).filter(
    (l) =>
      (!isGrammar || l.track === 'grammar') &&
      (!track || l.track === id) &&
      (!filter || l.level === filter) &&
      (!draftsOnly || state.drafts[l.id]?.trim()),
  )
  return (
    <>
      <Heading
        title={
          isGrammar
            ? t('ຫ້ອງໄວຍາກອນ', 'Grammar lab')
            : track
              ? t(...track.title)
              : t('ຄັງບົດຮຽນ', 'Lesson library')
        }
        sub={
          isGrammar
            ? t(
                'ອ່ານສູດ ທຽບຕົວຢ່າງ ແລ້ວລອງຕອບ.',
                'Explore a pattern, compare examples and try two exam questions.',
              )
            : t('ເລືອກຕາມຫົວຂໍ້ ຫຼື ລະດັບ.', 'Find a topic or choose a level.')
        }
      />
      {!isGrammar && (
        <Row>
          <Btn selected={!track} onPress={() => go('courses')}>
            {t('ທັງໝົດ', 'All')}
          </Btn>
          {paths.map((s) => (
            <Btn key={s.id} selected={s.id === id} onPress={() => go('path/' + s.id)}>
              {t(...s.title)}
            </Btn>
          ))}
        </Row>
      )}
      <Card>
        <Input search label={t('ຄົ້ນຫາບົດຮຽນ', 'Search lessons')} value={query} onChangeText={query=>change({query})} />
        <LevelFilter value={filter} onChange={level => change({filter:level})}
          options={levels.filter(n => course.some(l => l.level === n && (!isGrammar || l.track === 'grammar') && (!track || l.track === id)))} />
        {id === 'reading' && <Btn style={{alignSelf:'flex-start'}} selected={draftsOnly} icon={NotebookPen} onPress={() => change({draftsOnly:!draftsOnly})}>
            {t('ຮ່າງຂອງຂ້ອຍ', 'My drafts')}
        </Btn>}
      </Card>
      <Muted>
        {list.length} {t('ບົດຮຽນ', 'lessons')}
      </Muted>
      <LinkGrid>{list.map((l, i) => (
        <LinkRow
          key={l.id}
          order={track && track.id !== 'reading' ? i : undefined}
          title={t(...l.title)}
          subtitle={isGrammar && state.lang !== 'en' && t(...l.title) !== l.title[1] ? l.title[1] : null}
          level={l.level}
          detail={
            l.minutes + ' ' + t('ນາທີ', 'min') + (state.learning[l.id]?.completed ? ' · ✓' : '') +
            (state.drafts[l.id]?.trim() ? t(' · ມີຮ່າງ', ' · Draft') : '')
          }
          icon={l.track === 'grammar' ? GraduationCap : BookOpen}
          onPress={() => go('lesson/' + l.id)}
        />
      ))}</LinkGrid>
    </>
  )
}
function Writing({ lesson }) {
  const { state, save, t, persist, activity } = useStudy()
  const value = state.drafts[lesson.id] || ''
  const count = value.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g)?.length || 0
  return <Card>
    <Txt bold size="section">{t('ຝຶກຂຽນ', 'Your writing')}</Txt>
    <Txt>{lesson.write}</Txt>
    <Input multiline label={t('ຂຽນເປັນພາສາອັງກິດ', 'Write in English')} value={value}
      onChangeText={text => {
        state.drafts[lesson.id] = text
        if (text.trim() && (!state.rubrics[lesson.id] || state.rubrics[lesson.id].length)) {
          state.rubrics[lesson.id] = []
          persist('rubrics')
        }
        if (text.trim()) activity()
        save('drafts')
      }} />
    <Muted>{count} {t('ຄຳ', count===1?'word':'words','คำ')}{!state.storageIssue && t(' · ບັນທຶກໃນອຸປະກອນອັດຕະໂນມັດ', ' · Autosaved on this device')}</Muted>
    <Versions lesson={lesson.id} value={value}/>
    <WritingReview lessonId={lesson.id} value={value} />
  </Card>
}
export function Lesson({ id }) {
  const { state, p, t, go, save, activity, wide } = useStudy(),
    l = course.find((x) => x.id === id)
  useEffect(() => {
    if (l && !state.learning[id]) {
      state.learning[id] = { stage: 'read', index: 0, completed: false }
      save('learning')
    }
  }, [id])
  const [evidence,pick]=useState('')
  const override = ['lo', 'en', 'th'].includes(state.preferences.explain) ? state.preferences.explain : null
  const lang = override || state.lang
  const explain = (lo,en,th) => lang==='lo'?lo:lang==='th' && th ? th : en
  const setExplanation = code => {
    if (code) state.preferences.explain = code
    else delete state.preferences.explain
    save('preferences')
  }
  if (!l) return <LinkRow title={t('ເບິ່ງບົດຮຽນ', 'Browse lessons')} onPress={() => go('courses')} />
  const entry = state.learning[id] || {},
    stage = entry.stage || 'read',
    idx = l.checks[entry.index] ? entry.index : 0,
    q = l.checks[idx],
    choice = q.options.includes(entry.selected) ? q.options.indexOf(entry.selected) : null
  const step = (stage, index = 0) => {
    state.learning[id] = { stage, index, sentence:entry.sentence ?? 0, completed: !!entry.completed || stage === 'done' }
    save('learning')
  }
  const parts=Math.min(l.examples.length,Math.ceil(l.minutes/(state.preferences.minutes || 10)))
  const section=Math.min(entry.section || 0,parts-1)
  const jump=i=>{entry.section=i;save('learning')}
  const next = course.find(
    (x) => x.track === l.track && x.id !== id && !state.learning[x.id]?.completed,
  )
  return (
    <>
      <LessonNote lesson={l} />
      {l.passage && <Row>
        <Btn icon={BookOpen} onPress={() => go('path/reading')}>{t('ທຸກເລື່ອງ', 'All texts')}</Btn>
        <Btn icon={Headphones} onPress={() => go('listen/' + id)}>{t('ຟັງເລື່ອງນີ້', 'Listen to this text')}</Btn>
      </Row>}
      <Row>
        {[[null, t('ຕາມພາສາເມນູ', 'Match menu language', 'ตามภาษาเมนู')],
          ['lo','ຄຳອະທິບາຍລາວ'], ['en','English notes'], ['th','คำอธิบายไทย']].map(([code, label]) =>
          <Btn key={code || 'auto'} selected={override === code} onPress={() => setExplanation(code)}
            style={!wide && {flexBasis:state.preferences.largeText?'100%':'46%',flexGrow:1}}>{label}</Btn>
        )}
      </Row>
      {id==='borrowing-things' && <Dialogue/>}
      {stage === 'read' ? (
        <>
          <Card>
            <Txt bold size="section">
              {l.passage ? t('ບົດອ່ານ', 'Reading passage') : t('ຫຼັກການໃຊ້', 'How it works')}
            </Txt>
            {l.form && (
              <View className="rounded-xl p-3" style={{ backgroundColor: p.tint }}>
                <Txt color={p.brand} bold size="subtitle">
                  {l.form}
                </Txt>
              </View>
            )}
            {l.passage ? <Passage lesson={l} /> : <Txt>{explain(...l.intro)}</Txt>}
            {l.passage && <Muted>{t('ອ່ານເລື່ອງ ສັງເກດຄຳສັບໃນຕົວຢ່າງ ແລ້ວຕອບຄຳຖາມ ແລະ ຝຶກຂຽນດ້ວຍຄຳຂອງເຈົ້າເອງ.', 'Notice the words in the examples, answer the questions and write a response in your own words.')}</Muted>}
          </Card>
          <Card>
            <Txt bold size="section">
              {t('ຄຳອະທິບາຍ ແລະ ຕົວຢ່າງ', 'Explanations and examples')}
            </Txt>
            {parts>1 && <Row>{Array.from({length:parts},(_,i)=><Btn key={i} selected={section===i} onPress={()=>jump(i)}>
              {t('ຕອນ','Part','ช่วง')} {i+1}/{parts}
            </Btn>)}</Row>}
            {l.examples.map((ex, i) => Math.floor(i*parts/l.examples.length)===section && (
              <View key={ex.text} className="gap-1 py-2">
                <Txt bold>{ex.text}</Txt>
                <Muted>{explain(...ex.note)}</Muted>
              </View>
            ))}
            {l.contrast && (
              <View className="rounded-xl p-3 gap-1" style={{ backgroundColor: p.tint }}>
                <Txt size="label" bold color={p.brand}>
                  {t('ແກ້ຈຸດທີ່ມັກຜິດ', 'Common exam trap')}
                </Txt>
                <AnswerFeedback ok={false} value={l.contrast[0]} answer={l.contrast[1]} />
              </View>
            )}
          </Card>
          <Row>
            {section+1<parts?<Btn primary onPress={()=>jump(section+1)}>{t('ຕໍ່ໄປ','Next')}</Btn>:
            <Btn primary icon={ListChecks} onPress={() => step('quiz')}>
              {t('ລອງເຮັດໂຈດ', 'Try the questions')}
            </Btn>}
            <Btn icon={Headphones} onPress={() => go('speak/' + id)}>
              {t('ຝຶກສຽງ', 'Practise aloud')}
            </Btn>
            <Btn icon={Layers} onPress={() => go('cards/' + id)}>
              {t('ບັດຄຳ', 'Flashcards')}
            </Btn>
          </Row>
        </>
      ) : stage === 'quiz' ? (
        <Card>
          <Muted>
            {idx + 1} / {l.checks.length}
          </Muted>
          <Bar value={idx} total={l.checks.length} />
          {l.passage && idx===0 && <>
            <Muted>{t('ເລືອກຫຼັກຖານ','Select a sentence as evidence','เลือกประโยคที่เป็นหลักฐาน')}</Muted>
            {l.sentences.map(sentence => <AnswerOption key={sentence} selected={sentence === evidence}
              checked={!!evidence && choice !== null} correct={sentence === l.evidence}
              onPress={() => pick(sentence)}>{sentence}</AnswerOption>)}
          </>}
          <Reveal kind="slide" replay={idx}>
            <Txt size="section" bold>
              {q.prompt}
            </Txt>
          </Reveal>
          {q.options.map((opt, i) => (
            <AnswerOption
              key={opt}
              checked={choice !== null}
              correct={i === q.answer}
              selected={choice === i}
              disabled={choice === q.answer}
              onPress={() => {
                if (choice === null) activity(l.track === 'grammar' ? 'Grammar' : idx === 0 ? 'Reading' : 'Vocabulary', Number(i === q.answer))
                entry.selected = opt
                save('learning')
              }}
            >
              {opt}
            </AnswerOption>
          ))}
          {choice !== null && (
            <Reveal kind="pop" replay={choice}>
              <View accessibilityLiveRegion="polite" className="gap-2">
                <Txt>{explain(q.why[0], q.why[1], q.th || q.why[2] || lessonThai[id])}</Txt>
              </View>
            </Reveal>
          )}
          {choice!==null && choice!==q.answer && l.track==='grammar' && <FollowUp key={idx} lessonId={id} lang={lang} exclude={[id+'-'+idx]}/>}
          <Row>
            {choice === q.answer && (
              <Btn
                primary
                onPress={() => (idx + 1 === l.checks.length ? step('done') : step('quiz', idx + 1))}
              >
                {t('ໄປຕໍ່', 'Continue')}
              </Btn>
            )}
            <Btn onPress={() => step('read')}>{t('ທົບທວນບົດຮຽນ', 'Review lesson')}</Btn>
          </Row>
        </Card>
      ) : (
        <Reveal>
          <Card>
            <Achievement>
              <FileCheck2 color={p.brand} size={26} />
            </Achievement>
            <Txt size="section" bold>
              {t('ຈົບບົດຮຽນແລ້ວ', 'Lesson complete!')}
            </Txt>
            <Row>
              {next && (
                <Btn primary onPress={() => go('lesson/' + next.id)}>
                  {t('ບົດຕໍ່ໄປ', 'Next lesson')}
                </Btn>
              )}
              <Btn onPress={() => go('library')}>{t('ຝຶກສອບ', 'Try a mock exam')}</Btn>
              <Btn onPress={() => step('read')}>{t('ອ່ານຄືນ', 'Review')}</Btn>
            </Row>
          </Card>
        </Reveal>
      )}
      {l.write && stage !== 'quiz' && <Writing lesson={l} />}
    </>
  )
}
export function Flashcards({ id }) {
  const { t, p, state, recordPractice, refresh } = useStudy()
  const lesson = course.find(l => l.id === id)
  const [filters, setFilters] = useState({ level: lesson?.level || '', topic: lesson?.id || '' })
  const deck = (selection = filters) =>
    shuffle(
      filterDeck(course, selection).flatMap((l) =>
        l.examples.map((ex, i) => ({ l, ex, id: l.id + '-' + i })),
      ),
    )
  const [queue, setQueue] = useState(deck),
    [back, flip] = useState(false),
    card = queue[0]
  const rate = (again) => {
    const flashcards = { ...state.flashcards, [card.id]: markWord(state.flashcards[card.id], !again) }
    const saved = recordPractice({ flashcards })
    refresh()
    if (!saved) return
    setQueue(again ? [...queue.slice(1), card] : queue.slice(1))
    flip(false)
  }
  return (
    <>
      <Heading title={t('ບັດຄຳ', 'Flashcards')} />
      <DeckFilters lessons={course} value={filters} onChange={selection => {
        setFilters(selection)
        setQueue(deck(selection))
        flip(false)
      }} />
      {card ? (
        <Card>
          <Row>
            <LevelBadge level={card.l.level} />
            <Muted style={{ flexGrow: 1, flexShrink: 1 }}>
              {t(...card.l.title)} · {queue.length} {t('ບັດທີ່ເຫຼືອ', 'remaining')}
            </Muted>
            <Listen text={card.ex.text} />
          </Row>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={back ? t(...card.ex.note) : card.ex.text}
            accessibilityHint={t('ແຕະເພື່ອພິກບັດ', 'Tap to flip')}
            onPress={() => flip((value) => !value)}
          >
            <FlipSurface
              key={card.ex.text}
              back={back}
              color={p.tint}
              frontFace={
                <>
                  <Layers color={p.brand} />
                  <Txt bold size="section" style={{ textAlign: 'center' }}>
                    {card.ex.text}
                  </Txt>
                  <Muted>{t('ແຕະເພື່ອພິກບັດ', 'Tap to flip')}</Muted>
                </>
              }
              backFace={
                <>
                  <BookOpen color={p.brand} />
                  <Txt bold size="section" style={{ textAlign: 'center' }}>
                    {t(...card.ex.note)}
                  </Txt>
                  <Muted>{t('ແຕະເພື່ອພິກບັດ', 'Tap to flip')}</Muted>
                </>
              }
            />
          </Pressable>
          <Row>
            <Btn disabled={!back} onPress={() => rate(true)}>
              {t('ຝຶກອີກ', 'Study again')}
            </Btn>
            <Btn disabled={!back} primary onPress={() => rate(false)}>
              {t('ຈື່ໄດ້', 'Got it')}
            </Btn>
          </Row>
        </Card>
      ) : (
        <Card>
          <Txt bold>{t('ທົບທວນຄົບແລ້ວ', 'Deck complete')}</Txt>
          <Btn onPress={() => setQueue(deck())}>{t('ສັບບັດ', 'Shuffle again')}</Btn>
        </Card>
      )}
      <Recall lesson={lesson}/>
      <Dialogue/>
    </>
  )
}
