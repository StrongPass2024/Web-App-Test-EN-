import Quality from './Quality.jsx'
import React, { useState } from 'react'
import { View } from 'react-native'
import DataBackup, { ExportTest } from '../account/DataBackup'
import Classroom from './Classroom'
import { Reveal } from '../../components/Motion'
import { randomUUID } from 'expo-crypto'
import { Btn, Card, Heading, Input, LinkGrid, LinkRow, Muted, Row, Txt, useStudy } from '../../components/ui'
import { levels, shuffle } from '../../core/practice'
import { examLibrary, examSkills, gradingMode, withQuestion, withTest } from '../exams/mockExams'
import { validQuestion } from '../../core/storageBackup'
import { pronunciation } from '../audio/speechPractice'
import ExamFilters from '../exams/ExamFilters'
const lines = (s) =>
  s
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean)
export default function Author({ scrollToTop }) {
  const { state, title, t, skillName } = useStudy(),
    [editor, setEditor] = useState(null),
    [level, setLevel] = useState(''),
    [skill, setSkill] = useState(''),
    [search, setSearch] = useState(''),
    [tab, setTab] = useState('sets')
  function open(next) {
    scrollToTop()
    setEditor(next)
  }
  if (editor)
    return editor.kind === 'q' ? (
      <Reveal style={{ gap: 10 }}>
        <Question item={editor.item} close={() => open(null)} />
      </Reveal>
    ) : (
      <Reveal style={{ gap: 10 }}>
        <SetForm item={editor.item} close={() => open(null)} scrollToTop={scrollToTop} />
      </Reveal>
    )
  const qview = tab === 'questions'
  const { sets, bank } = examLibrary(state.catalog, level, skill)
  const items = qview ? bank.filter(q => (!skill || skill === q.skill) && (!level || level === q.level)) : sets
  const matches = items.filter(v => [qview ? v.prompt : title(v), v.title, v.en, v.skill, skillName(v.skill), v.level]
    .join(' ').toLowerCase().includes(search.trim().toLowerCase()))
  return (
    <>
      <Heading
        title={t('ຫ້ອງຄູ', 'Teacher studio')}
        sub={t(
          'ບັນທຶກຄຳຖາມ ແລະ ຊຸດຝຶກໄວ້ໃນອຸປະກອນນີ້.',
          'Build practice sets and edit the question bank on this device.',
        )}
      />
      <Row>
        <Btn primary onPress={() => open({ kind: 'q' })}>
          {t('ເພີ່ມຄຳຖາມ', 'Add question')}
        </Btn>
        <Btn onPress={() => open({ kind: 's' })}>{t('ສ້າງຊຸດຝຶກ', 'Build test')}</Btn>
      </Row>
      <Classroom />
      <Quality bank={examLibrary(state.catalog).bank} />
      <DataBackup testsOnly />
      <Card>
        <Input label={t('ຄົ້ນຫາ', 'Search')} value={search} onChangeText={setSearch} />
        <Row>
          {['sets', 'questions'].map((v, i) => (
            <Btn key={v} selected={v === tab} onPress={() => setTab(v)}>
              {i ? t('ຄຳຖາມ', 'Questions') : t('ຊຸດຝຶກ', 'Tests')}
            </Btn>
          ))}
        </Row>
        <ExamFilters level={level} setLevel={setLevel} skill={skill} setSkill={setSkill} />
      </Card>
      <Muted>{matches.length} {qview ? t('ຄຳຖາມ', 'questions') : t('ຊຸດຝຶກ', 'practice sets')}</Muted>
      <ItemList items={matches} limit={qview ? 40 : matches.length} render={v => (
        <LinkRow
          key={v.id}
          title={qview ? v.prompt : title(v)}
          level={v.level} detail={skillName(v.skill)}
          onPress={() => open({ kind: qview ? 'q' : 's', item: v })}
        />
      )} />
    </>
  )
}

function ItemList({ items, limit = 40, render }) {
  const { t } = useStudy()
  const [extra, more] = useState(0)
  const count = limit + extra
  return <>
    <LinkGrid>{items.slice(0, count).map(render)}</LinkGrid>
    {items.length > count && <Btn onPress={() => more(extra + 40)}>{t('ສະແດງເພີ່ມ', 'Show more')}</Btn>}
  </>
}

function Question({ item, close }) {
  const { state, t, commit, refresh, explanation, skillName } = useStudy()
  const [d, set] = useState(() => ({
      skill: 'Grammar',
      level: 'A1',
      prompt: '',
      passage: '',
      ...item,
      type: item && gradingMode(item) === 'objective' ? item.type : 'single',
      options: (item?.options || []).join('\n'),
      key: (item?.key || []).join('\n'),
      sample: item?.sample || '',
      why: item ? (state.lang === 'th' ? item.explanation : explanation(item)) || '' : '',
    })),
    [err, error] = useState('')
  const speaking = d.skill === 'Speaking'
  const writing = d.skill === 'Writing'
  const put = (k, v) => set({ ...d, [k]: v })
  function submit() {
    const prompt = d.prompt.trim()
    const q = {
      id: item?.id || randomUUID(),
      ...(item?.lessonId && { lessonId: item.lessonId }),
      ...(item?.th && { th: item.th }),
      skill: d.skill, level: d.level, prompt,
      type: speaking ? 'speaking' : writing ? 'writing' : d.type,
      passage: speaking ? '' : d.passage.trim(),
      options: writing || speaking || d.type === 'fill' ? [] : lines(d.options),
      key: writing ? [] : speaking ? [prompt] : lines(d.key),
    }
    if (writing) q.sample = d.sample.trim()
    else {
      q.explanation = state.lang === 'lo' ? item?.explanation || d.why : d.why
      q.explanationLo = state.lang === 'lo' ? d.why : item?.explanation === d.why ? item?.explanationLo : ''
    }
    if (!validQuestion(q, true) || (!writing && !d.why.trim())) {
      error(writing ? t('ໃສ່ໂຈດ ແລະ ຄຳຕອບຕົວຢ່າງ.', 'Enter a prompt and sample answer.')
        : speaking ? t('ໃສ່ປະໂຫຍກອັງກິດ ແລະ ຄຳອະທິບາຍ.', 'Enter an English phrase and an explanation.')
        : t('ກວດຄຳຖາມ ບົດຟັງ ຄຳອະທິບາຍ ແລະ ເຉລີຍ.', 'Check the prompt, listening transcript, explanation and answer keys.'))
      return
    }
    const catalog = withQuestion(state.catalog, q)
    if (!catalog) return error(t('ປະເພດຄຳຖາມບໍ່ກົງກັບຊຸດຝຶກ.', 'This question is incompatible with an existing test.'))
    if (!commit({ catalog })) return error(t('ບັນທຶກບໍ່ໄດ້. ກວດພື້ນທີ່ເກັບຂໍ້ມູນ.', 'Could not save. Check device storage.'))
    refresh()
    close()
  }
  return (
    <>
      <Heading title={t('ແກ້ໄຂຄຳຖາມ', 'Question editor')} />
      {item && <Muted>{t('ເມື່ອບັນທຶກ ທຸກຊຸດທີ່ໃຊ້ຄຳຖາມນີ້ຈະຖືກປັບປຸງ.', 'Saving updates every test that uses this question on this device.')}</Muted>}
      <Card>
        {[
          ['skill', examSkills],
          ['level', levels],
          ...(!speaking && !writing ? [['type', ['single', 'multiple', 'fill']]] : []),
        ].map(([k, values]) => (
          <Row key={k}>
            {values.map((v) => (
              <Btn key={v} selected={d[k] === v} onPress={() => put(k, v)}>
                {k === 'skill' ? skillName(v) : k === 'type' ? t({ single: 'ເລືອກໜຶ່ງຂໍ້', multiple: 'ເລືອກຫຼາຍຂໍ້', fill: 'ຕື່ມຄຳ' }[v], v) : v}
              </Btn>
            ))}
          </Row>
        ))}
        <Input multiline label={speaking ? t('ປະໂຫຍກສຳລັບອ່ານ', 'Read-aloud phrase') : t('ຄຳຖາມ', 'Prompt')}
          value={d.prompt} onChangeText={v => put('prompt', v)} />
        {speaking ? <Muted>IPA · {pronunciation(d.prompt)}</Muted> :
          <Input multiline label={d.skill === 'Listening' ? t('ບົດຟັງ', 'Listening transcript') : t('ບົດອ່ານ', 'Passage')}
            value={d.passage} onChangeText={v => put('passage', v)} />}
        {!speaking && !writing && <>
          {d.type !== 'fill' && <Input multiline label={t('ຕົວເລືອກ (ແຖວລະຂໍ້)', 'Options (one per line)')}
            value={d.options} onChangeText={v => put('options', v)} />}
          <Input multiline label={t('ເຉລີຍ (ແຖວລະຂໍ້)', 'Answer keys (one per line)')}
            value={d.key} onChangeText={v => put('key', v)} />
        </>}
        {writing ? <Input multiline label={t('ຄຳຕອບຕົວຢ່າງ', 'Sample answer')}
          value={d.sample} onChangeText={v => put('sample', v)} /> :
          <Input multiline label={t('ຄຳອະທິບາຍ', 'Explanation')} value={d.why} onChangeText={v => put('why', v)} />}
        {err && <Muted>{err}</Muted>}
        <Row>
          <Btn primary onPress={submit}>
            {t('ບັນທຶກ', 'Save question')}
          </Btn>
          <Btn onPress={close}>{t('ຍົກເລີກ', 'Cancel')}</Btn>
        </Row>
      </Card>
    </>
  )
}
function SetForm({ item, close, scrollToTop }) {
  const { state, t, commit, refresh, laoTitle, skillName } = useStudy()
  const [d, set] = useState(() => ({
      title: item ? laoTitle(item) : '',
      en: item?.en || '',
      minutes: String(item?.minutes ?? 10),
      pass: String(item?.pass ?? 70),
      limit: String(item?.limit ?? 0),
      shuffle: item?.shuffle ?? true,
      log: item?.log ?? false,
      ids: [...(item?.ids || [])],
    })),
    [editing, edit] = useState(null),
    [query, search] = useState(''),
    [level, setLevel] = useState(''),
    [skill, setSkill] = useState(''),
    [count, setCount] = useState('3'),
    [err, error] = useState('')
  const put = (k, v) => set({ ...d, [k]: v })
  if (editing) return <Question item={editing} close={() => { scrollToTop(); edit(null) }} />
  const { bank } = examLibrary(state.catalog)
  const byId = new Map(bank.map(q => [q.id, q]))
  const selected = d.ids.map(id => byId.get(id))
  const mode = selected.length ? gradingMode(selected[0]) : null
  const pool = bank.filter(q =>
    (!mode || gradingMode(q) === mode) && (!skill || skill === q.skill) && (!level || level === q.level) &&
    (q.skill !== 'Listening' || q.passage?.trim()) &&
    [q.skill, skillName(q.skill), q.level, q.prompt].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  )
  function prepare() {
    const ok = (v, min, max) => v.trim() !== '' && Number.isInteger(+v) && +v >= min && +v <= max
    if (
      !d.title.trim() ||
      !d.ids.length ||
      !ok(d.minutes, 1, 240) ||
      !ok(d.pass, 0, 100) ||
      !ok(d.limit, 0, 100)
    ) {
      error(
        t('ກວດຊື່ ຈຳນວນ ແລະ ເລືອກຄຳຖາມ.', 'Enter a title, valid numbers and at least one question.'),
      )
      return
    }
    const s = {
      ...item,
      ...d,
      title: d.title.trim(),
      id: item?.id || randomUUID(),
      minutes: +d.minutes,
      pass: +d.pass,
      limit: +d.limit,
    }
    const catalog = withTest(state.catalog, s)
    if (!catalog) return error(t('ແຍກຊຸດຂຽນ ແລະ ຊຸດເວົ້າອອກຈາກທັກສະອື່ນ.', 'Keep Writing and Speaking in separate tests.'))
    error('')
    return { catalog, test: catalog.sets.find(v => v.id === s.id) }
  }
  function submit() {
    const draft = prepare()
    if (!draft) return
    if (!commit({ catalog: draft.catalog })) return error(t('ບັນທຶກບໍ່ໄດ້. ກວດພື້ນທີ່ເກັບຂໍ້ມູນ.', 'Could not save. Check device storage.'))
    refresh()
    close()
  }
  return (
    <>
      <Heading title={t('ສ້າງຊຸດຝຶກ', 'Test editor')} />
      {item && <ExportTest prepare={prepare} />}
      <Card>
        {[
          ['title', t('ຊື່ຊຸດຝຶກ', 'Test title')],
          ['en', t('ຊື່ອັງກິດ', 'English title')],
          ['minutes', t('ເວລາ (1–240 ນາທີ)', 'Time (1–240 minutes)')],
          ...(mode === 'writing' ? [] : [['pass', t('ເກນຜ່ານ (%)', 'Pass mark (%)')]]),
          ['limit', t('ຈຳນວນຄັ້ງ (0 = ບໍ່ຈຳກັດ)', 'Attempt limit (0 = unlimited)')],
        ].map(([k, label]) => (
          <Input key={k} label={label} value={d[k]} onChangeText={(v) => put(k, v)} />
        ))}
        <Row>
          <Btn selected={d.shuffle} onPress={() => put('shuffle', !d.shuffle)}>
            {t('ສັບລຳດັບ', 'Shuffle questions')}
          </Btn>
          <Btn selected={d.log} onPress={() => put('log', !d.log)}>
            {t('ນັບຄັ້ງອອກ', 'Count tab exits')}
          </Btn>
        </Row>
        <Txt bold>
          {d.ids.length} {t('ຂໍ້ທີ່ເລືອກ', 'selected')}
        </Txt>
        <Row>
          <Btn primary onPress={submit}>
            {t('ບັນທຶກ', 'Save test')}
          </Btn>
          <Btn onPress={close}>{t('ຍົກເລີກ', 'Cancel')}</Btn>
        </Row>
        {err && <Muted>{err}</Muted>}
        {selected.map(q => (
          <Row key={q.id}>
            <View style={{ flex: 1, minWidth: 180 }}>
              <LinkRow title={q.prompt} level={q.level} detail={skillName(q.skill) + ' · ' + t('ແກ້ໄຂຄຳຖາມ', 'Edit question')}
                onPress={() => { scrollToTop(); edit(q) }} />
            </View>
            <Btn onPress={() => put('ids', d.ids.filter(id => id !== q.id))}>{t('ເອົາອອກ', 'Remove')}</Btn>
          </Row>
        ))}
      </Card>
      <Card>
        <Muted>{t('ແຍກຊຸດຂຽນ ແລະ ຊຸດເວົ້າອອກຈາກທັກສະອື່ນ.', 'Keep Writing and Speaking in separate tests.')}</Muted>
        <ExamFilters level={level} setLevel={setLevel} skill={skill} setSkill={setSkill} />
        <Input
          label={t('ຄົ້ນຫາຕາມລະດັບ ທັກສະ ຫຼື ຄຳຖາມ', 'Search level, skill or question')}
          value={query}
          onChangeText={search}
        />
        <Input label={t('ຈຳນວນທີ່ຈະສຸ່ມ', 'Number to draw')} value={count} onChangeText={setCount} />
        <Btn onPress={() => {
          const candidates = mode || skill || new Set(pool.map(gradingMode)).size === 1
            ? pool : pool.filter(q => gradingMode(q) === 'objective')
          if (!Number.isInteger(+count) || +count < 1 || +count > candidates.length) {
            error(t('ກວດຈຳນວນ', 'Choose a valid draw size'))
            return
          }
          error('')
          put('ids', shuffle(candidates).slice(0, +count).map(q => q.id))
        }}>
          {t('ສຸ່ມແທນລາຍການເກົ່າ', 'Replace with random draw')}
        </Btn>
        <ItemList items={pool.filter(q => !d.ids.includes(q.id))} render={q => (
          <Btn key={q.id} onPress={() => put('ids', [...d.ids, q.id])}>{q.prompt}</Btn>
        )} />
      </Card>
    </>
  )
}
