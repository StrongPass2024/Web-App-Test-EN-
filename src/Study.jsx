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
import { course } from './curriculum'
import { paths } from './paths'
import { levels, shuffle } from './practice'
import { readings } from './reading'
import { listeningLessons } from './listening'
import { wordStats, wordCount } from './wordPractice'
import { Bar, Btn, Card, Heading, Input, LinkRow, Muted, Row, Txt, useStudy } from './ui'
import { Achievement, FlipSurface, Reveal } from './Motion'
import WritingReview from './WritingReview'
import DeckFilters, { filterDeck } from './DeckFilters'
import BookArt from './BookArt'
import { LessonNote } from './Notes'
import { streak } from './progress'
import Passage from './Passage'
import Plan from './Plan'
import Tutor from './Tutor'
import { plan } from './planner'
const spaces = [
  ['grammar', BookOpen, 'Grammar lab', 'ໄວຍາກອນ', '#e4ddff', '#5141a4'],
  ['library', Timer, 'Mock exams', 'ຫ້ອງຝຶກສອບ', '#ffebbc', '#87551a'],
  ['mistakes', NotebookPen, 'Mistake notebook', 'ປຶ້ມຂໍ້ທີ່ພາດ', '#d5efe5', '#306451'],
]
export function Dashboard() {
  const { state, t, go, p, completed } = useStudy(),
    large = useWindowDimensions().width >= 730
  const schedule = plan(state)
  const next = schedule.week[0].lesson
  const recent = state.session.results[0]
  const stats = wordStats(state.words)
  return (
    <>
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <View style={{ flexGrow: 1, flexBasis: large ? 420 : '100%' }}>
          <Heading
            title={t('ຫ້ອງຮຽນກ່ອນສອບ', 'Your study desk')}
            sub={t(
              'ທົບທວນກົດໄວຍາກອນ ລອງເຮັດຂໍ້ສອບ ແລ້ວກັບມາແກ້ຈຸດທີ່ພາດ.',
              'Study a rule, try it under exam conditions, then revisit what you missed.',
            )}
          />
        </View>
        <Btn icon={NotebookTabs} onPress={() => go('notes')}>
          {t('ບັນທຶກຂອງຂ້ອຍ', 'My notes')}
        </Btn>
      </View>
      <View
        className="rounded-3xl overflow-hidden"
        style={{
          backgroundColor: '#4e43b1',
          padding: large ? 30 : 21,
          flexDirection: large ? 'row' : 'column-reverse',
          alignItems: large ? 'center' : 'stretch',
        }}
      >
        <View style={{ flex: large ? 1 : undefined, gap: 9 }}>
          <Row>
            <View
              className="rounded-full px-3 py-1 flex-row items-center gap-2"
              style={{ backgroundColor: '#645ac2' }}
            >
              <BookmarkCheck size={14} color="#fff0b0" />
              <Txt bold size={12} color="#fff6cb">
                {t('ບົດຮຽນຂອງເຈົ້າ', 'Your next lesson')}
              </Txt>
            </View>
            <Txt size={13} color="#ede8ff">
              {next.level} · {next.minutes} {t('ນາທີ', 'min')}
            </Txt>
          </Row>
          <Txt
            size={large ? 46 : 34}
            color="#fff"
            bold
            style={{ lineHeight: large ? 57 : 44, letterSpacing: -1.2 }}
          >
            {t(...next.title)}
          </Txt>
          <Txt size={15} color="#eeeaff" style={{ maxWidth: 570 }}>
            {next.form || t(...next.intro)}
          </Txt>
          <Pressable
            accessibilityRole="button"
            onPress={() => go('lesson/' + next.id)}
            className="flex-row items-center gap-3 self-start rounded-full px-5 py-3 mt-2 bg-lemon"
          >
            <Txt color="#322844" bold size={15}>
              {state.learning[next.id]
                ? t('ຮຽນຕໍ່', 'Continue lesson')
                : t('ເລີ່ມບົດຮຽນ', 'Start lesson')}
            </Txt>
            <ArrowRight size={17} color="#322844" />
          </Pressable>
        </View>
        <Reveal kind="book" delay={90} style={{ width: large ? '38%' : '100%' }}>
          <BookArt height={large ? 210 : 144} />
        </Reveal>
      </View>
      <Plan plan={schedule} />
      <Tutor />
      <LinkRow icon={BookmarkCheck} title={t('ຜົນການຮຽນ', 'My progress')}
        detail={t('ຝຶກຕິດຕໍ່ກັນ', 'Daily streak') + ' · ' + streak(state.daily) + '   /   ' + t('ເປົ້າໝາຍຄຳສັບປະຈຳວັນ', 'Daily word goal') + ' · ' + stats.today + '/' + state.preferences.wordGoal}
        onPress={() => go('history')} />
      <LinkRow icon={GraduationCap} title={t('ທົດສອບວັດລະດັບ', 'Placement test')}
        detail={'12 / 16 ' + t('ຂໍ້', 'questions') + ' · CEFR A1–C2' + (state.level ? ' · ' + t('ລະດັບຂອງເຈົ້າ', 'Your level') + ' ' + state.level : '')}
        onPress={() => go('placement')} />
      {state.session.active && (
        <LinkRow
          icon={Timer}
          title={t('ເຮັດຊຸດເດີມຕໍ່', 'Resume current test')}
          onPress={() => go('exam')}
        />
      )}
      <View style={{ flexDirection: large ? 'row' : 'column', gap: 12 }}>
        {[
          ['words', BookA, t('ຄັງຄຳສັບ', 'Word bank'), wordCount + ' ' + t('ຄຳ', 'words') + ' · ' + stats.due + ' ' + t('ຄຳຕ້ອງທວນ', 'due')],
          ['path/reading', NotebookPen, t('ອ່ານແລະຂຽນ', 'Read & write'), readings.length + ' ' + t('ເລື່ອງ', 'texts') + ' · A1–C2'],
          ['listen', Headphones, t('ຝຶກຟັງ', 'Listening'), listeningLessons.length + ' ' + t('ບົດຝຶກ', 'exercises') + ' · A1–C2'],
        ].map(([route, icon, title, detail]) => (
          <View key={route} style={{ flex: large ? 1 : undefined }}>
            <LinkRow title={title} detail={detail} icon={icon} onPress={() => go(route)} />
          </View>
        ))}
      </View>
      <Txt bold size={22}>
        {t('ເຄື່ອງມືກຽມສອບ', 'Exam prep toolkit')}
      </Txt>
      <View style={{ flexDirection: large ? 'row' : 'column', gap: 12 }}>
        {spaces.map(([to, Icon, en, lo, bg, ink], i) => (
          <Reveal key={to} delay={80 + i * 65} style={{ flex: large ? 1 : undefined }}>
            <Pressable
              accessibilityRole="button"
              onPress={() => go(to)}
              className="rounded-3xl p-5 gap-3"
              style={({ pressed }) => ({
                flex: large ? 1 : undefined,
                backgroundColor: bg,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <View className="flex-row justify-between items-center">
                <View className="rounded-2xl p-2.5" style={{ backgroundColor: '#ffffffa0' }}>
                  <Icon color={ink} size={23} />
                </View>
                <ChevronRight color={ink} size={18} />
              </View>
              <View>
                <Txt bold color={ink} size={19}>
                  {t(lo, en)}
                </Txt>
                <Txt color={ink} size={13}>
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
      <View style={{ flexDirection: large ? 'row' : 'column', gap: 12 }}>
        <Card style={{ flex: 1 }}>
          <Txt bold size={19}>
            {t('ຄວາມຄືບໜ້າ', 'Course progress')}
          </Txt>
          <Txt size={27} bold color={p.brand}>
            {completed} / {course.length}
          </Txt>
          <Bar value={completed} total={course.length} />
          <Muted>{t('ບົດຮຽນທີ່ຮຽນຈົບ', 'Lessons completed')}</Muted>
        </Card>
        <Card style={{ flex: 1 }}>
          <Txt bold size={19}>
            {t('ຝຶກຈື່ ແລະ ຝຶກສຽງ', 'Recall and pronunciation')}
          </Txt>
          <Row>
            <Btn icon={Layers} onPress={() => go('cards')}>
              {t('ບັດທົບທວນ', 'Flashcards')}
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
  const { t, state, go } = useStudy(),
    [filter, setFilter] = useState(''),
    [query, setQuery] = useState('')
  const isGrammar = page === 'grammar',
    track = paths.find((p) => p.id === id)
  const [draftsOnly, setDraftsOnly] = useState(false)
  const list = course.filter(
    (l) =>
      (!isGrammar || l.track === 'grammar') &&
      (!track || l.track === id) &&
      (!filter || l.level === filter) &&
      (!draftsOnly || state.drafts[l.id]?.trim()) &&
      [...l.title, ...l.intro, l.write, ...l.examples.map(e => e.text)].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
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
        <Input label={t('ຄົ້ນຫາບົດຮຽນ', 'Search lessons')} value={query} onChangeText={setQuery} />
        <Row>
          {['', ...levels.filter(n => course.some(l => l.level === n && (!isGrammar || l.track === 'grammar') && (!track || l.track === id)))].map((n) => (
            <Btn key={n} selected={filter === n} onPress={() => setFilter(n)}>
              {n || t('ທຸກລະດັບ', 'All levels')}
            </Btn>
          ))}
          {id === 'reading' && <Btn selected={draftsOnly} icon={NotebookPen} onPress={() => setDraftsOnly(!draftsOnly)}>
            {t('ຮ່າງຂອງຂ້ອຍ', 'My drafts')}
          </Btn>}
        </Row>
      </Card>
      <Muted>
        {list.length} {t('ບົດຮຽນ', 'lessons')}
      </Muted>
      {list.map((l, i) => (
        <LinkRow
          key={l.id}
          order={track && track.id !== 'reading' ? i : undefined}
          title={t(...l.title)}
          detail={
            l.level + ' · ' + l.minutes + ' ' + t('ນາທີ', 'min') + (state.learning[l.id]?.completed ? ' · ✓' : '') +
            (state.drafts[l.id]?.trim() ? t(' · ມີຮ່າງ', ' · Draft') : '')
          }
          icon={l.track === 'grammar' ? GraduationCap : BookOpen}
          onPress={() => go('lesson/' + l.id)}
        />
      ))}
    </>
  )
}
function Writing({ lesson }) {
  const { state, save, t, persist, activity } = useStudy()
  const value = state.drafts[lesson.id] || ''
  const count = value.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g)?.length || 0
  return <Card>
    <Txt bold size={20}>{t('ຝຶກຂຽນ', 'Your writing')}</Txt>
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
    <Muted>{count} {t('ຄຳ', 'words')}{!state.storageIssue && t(' · ບັນທຶກໃນອຸປະກອນອັດຕະໂນມັດ', ' · Autosaved on this device')}</Muted>
    <WritingReview lessonId={lesson.id} value={value} />
  </Card>
}
export function Lesson({ id }) {
  const { state, p, t, go, save, activity, setLanguage } = useStudy(),
    l = course.find((x) => x.id === id)
  useEffect(() => {
    if (l && !state.learning[id]) {
      state.learning[id] = { stage: 'read', index: 0, completed: false }
      save('learning')
    }
  }, [id])
  if (!l) return <LinkRow title={t('ເບິ່ງບົດຮຽນ', 'Browse lessons')} onPress={() => go('courses')} />
  const entry = state.learning[id] || {},
    stage = entry.stage || 'read',
    idx = l.checks[entry.index] ? entry.index : 0,
    q = l.checks[idx],
    choice = q.options.includes(entry.selected) ? q.options.indexOf(entry.selected) : null
  const step = (stage, index = 0) => {
    state.learning[id] = { stage, index, completed: !!entry.completed || stage === 'done' }
    save('learning')
  }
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
      {(l.passage || l.track === 'grammar') && <Row>
        <Btn selected={state.lang === 'lo'} onPress={() => setLanguage('lo')}>ຄຳອະທິບາຍລາວ</Btn>
        <Btn selected={state.lang === 'en'} onPress={() => setLanguage('en')}>English notes</Btn>
      </Row>}
      {stage === 'read' ? (
        <>
          <Card>
            <Txt bold size={20}>
              {l.passage ? t('ບົດອ່ານ', 'Reading passage') : t('ຫຼັກການໃຊ້', 'How it works')}
            </Txt>
            {l.form && (
              <View className="rounded-2xl p-4" style={{ backgroundColor: p.tint }}>
                <Txt color={p.brand} bold size={19}>
                  {l.form}
                </Txt>
              </View>
            )}
            {l.passage ? <Passage lesson={l} /> : <Txt>{t(l.intro[0], l.intro[1], l.th)}</Txt>}
            {l.passage && <Muted>{t('ອ່ານເລື່ອງ ສັງເກດຄຳສັບໃນຕົວຢ່າງ ແລ້ວຕອບຄຳຖາມ ແລະ ຝຶກຂຽນດ້ວຍຄຳຂອງເຈົ້າເອງ.', 'Notice the words in the examples, answer the questions and write a response in your own words.')}</Muted>}
          </Card>
          <Card>
            <Txt bold size={20}>
              {t('ຄຳອະທິບາຍ ແລະ ຕົວຢ່າງ', 'Explanations and examples')}
            </Txt>
            {l.examples.map((ex, i) => (
              <View key={ex.text} className="gap-1 py-2">
                <Txt bold>{ex.text}</Txt>
                <Muted>{t(...ex.note)}</Muted>
              </View>
            ))}
            {l.contrast && (
              <View className="rounded-2xl p-4 gap-1" style={{ backgroundColor: p.tint }}>
                <Txt size={13} bold color={p.brand}>
                  {t('ແກ້ຈຸດທີ່ມັກຜິດ', 'Common exam trap')}
                </Txt>
                <Txt size={15} style={{ textDecorationLine: 'line-through' }}>
                  {l.contrast[0]}
                </Txt>
                <Txt bold>✓ {l.contrast[1]}</Txt>
              </View>
            )}
          </Card>
          <Row>
            <Btn primary icon={ListChecks} onPress={() => step('quiz')}>
              {t('ລອງເຮັດໂຈດ', 'Try the questions')}
            </Btn>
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
          {l.passage && idx === 0 && <Txt>{l.passage}</Txt>}
          <Reveal kind="slide" replay={idx}>
            <Txt size={22} bold>
              {q.prompt}
            </Txt>
          </Reveal>
          {q.options.map((opt, i) => (
            <Btn
              key={opt}
              selected={choice === i}
              disabled={choice === q.answer}
              onPress={() => {
                if (choice === null) activity(l.track === 'grammar' ? 'Grammar' : idx === 0 ? 'Reading' : 'Vocabulary', Number(i === q.answer))
                entry.selected = opt
                save('learning')
              }}
            >
              {opt}
            </Btn>
          ))}
          {choice !== null && (
            <Reveal kind="pop" replay={choice}>
              <View accessibilityLiveRegion="polite" className="gap-2">
                <Txt bold color={p.brand}>
                  {choice === q.answer ? t('ຖືກຕ້ອງ', 'Correct') : t('ລອງອີກຄັ້ງ', 'Try again')}
                </Txt>
                <Txt>{t(q.why[0], q.why[1], q.th)}</Txt>
              </View>
            </Reveal>
          )}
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
              <FileCheck2 color={p.brand} size={36} />
            </Achievement>
            <Txt size={23} bold>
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
  const { t, p, activity } = useStudy()
  const lesson = course.find(l => l.id === id)
  const [filters, setFilters] = useState({ level: lesson?.level || '', topic: lesson?.id || '' })
  const deck = (selection = filters) =>
    shuffle(
      filterDeck(course, selection).flatMap((l) =>
        l.examples.map((ex) => ({ l, ex })),
      ),
    )
  const [queue, setQueue] = useState(deck),
    [back, flip] = useState(false),
    card = queue[0]
  const rate = (again) => {
    activity()
    setQueue(again ? [...queue.slice(1), card] : queue.slice(1))
    flip(false)
  }
  return (
    <>
      <Heading title={t('ບັດທົບທວນ', 'Flashcards')} />
      <DeckFilters lessons={course} value={filters} onChange={selection => {
        setFilters(selection)
        setQueue(deck(selection))
        flip(false)
      }} />
      {card ? (
        <Card>
          <Muted>
            {t(...card.l.title)} · {queue.length} {t('ບັດທີ່ເຫຼືອ', 'remaining')}
          </Muted>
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
                  <Txt bold size={22} style={{ textAlign: 'center' }}>
                    {card.ex.text}
                  </Txt>
                  <Muted>{t('ແຕະເພື່ອພິກບັດ', 'Tap to flip')}</Muted>
                </>
              }
              backFace={
                <>
                  <BookOpen color={p.brand} />
                  <Txt bold size={22} style={{ textAlign: 'center' }}>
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
    </>
  )
}
