import React, { useState } from 'react'
import DataBackup, { ExportTest } from './DataBackup'
import { Reveal } from './Motion'
import { randomUUID } from 'expo-crypto'
import { Btn, Card, Heading, Input, LinkRow, Muted, Row, Txt, useStudy } from './ui'
import { skills, levels, shuffle } from './practice'
const lines = (s) =>
  s
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean)
export default function Author() {
  const { state, title, t, skillName } = useStudy(),
    [editor, setEditor] = useState(null),
    [search, setSearch] = useState(''),
    [tab, setTab] = useState('sets')
  if (editor)
    return editor.kind === 'q' ? (
      <Reveal style={{ gap: 14 }}>
        <Question item={editor.item} close={() => setEditor(null)} />
      </Reveal>
    ) : (
      <Reveal style={{ gap: 14 }}>
        <SetForm item={editor.item} close={() => setEditor(null)} />
      </Reveal>
    )
  const qview = tab === 'questions'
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
        <Btn primary onPress={() => setEditor({ kind: 'q' })}>
          {t('ເພີ່ມຄຳຖາມ', 'Add question')}
        </Btn>
        <Btn onPress={() => setEditor({ kind: 's' })}>{t('ສ້າງຊຸດຝຶກ', 'Build test')}</Btn>
      </Row>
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
      </Card>
      {(qview ? state.catalog.questions : state.catalog.sets)
        .filter((v) =>
          [v.prompt, v.title, v.en, v.skill, v.level]
            .join(' ')
            .toLowerCase()
            .includes(search.toLowerCase()),
        )
        .map(v => (
          <LinkRow
            key={v.id}
            title={qview ? v.prompt : title(v)}
            detail={v.level + ' · ' + skillName(v.skill)}
            onPress={() => setEditor({ kind: qview ? 'q' : 's', item: v })}
          />
        ))}
    </>
  )
}
function Question({ item, close }) {
  const { state, t, save, setMeta, explanation, skillName } = useStudy()
  const [d, set] = useState(() => ({
      skill: 'Grammar',
      level: 'A1',
      type: 'single',
      prompt: '',
      passage: '',
      ...item,
      options: (item?.options || []).join('\n'),
      key: (item?.key || []).join('\n'),
      why: item ? explanation(item) : '',
    })),
    [err, error] = useState('')
  const put = (k, v) => set({ ...d, [k]: v })
  function submit() {
    const opts = d.type === 'fill' ? [] : lines(d.options),
      key = lines(d.key),
      used = state.catalog.sets.filter((s) => s.ids.includes(item?.id))
    if (
      !d.prompt.trim() ||
      !d.why.trim() ||
      !key.length ||
      new Set(key).size !== key.length ||
      (d.type === 'single' && key.length !== 1) ||
      (d.type === 'multiple' && key.length < 2) ||
      (d.type !== 'fill' &&
        (opts.length < 2 ||
          new Set(opts).size !== opts.length ||
          key.some((k) => !opts.includes(k)))) ||
      (used.length && d.skill === 'Listening')
    ) {
      error(
        t(
          'ກວດຄຳຖາມ ຄຳອະທິບາຍ ແລະ ຕົວເລືອກ. ຂໍ້ທີ່ໃຊ້ໃນຊຸດຝຶກຕ້ອງເປັນແບບຂຽນ.',
          'Provide a prompt, explanation and distinct valid keys. Multiple choice needs at least two keys. Tests use written questions.',
        ),
      )
      return
    }
    const q = {
      id: item?.id || randomUUID(),
      skill: d.skill,
      level: d.level,
      type: d.type,
      prompt: d.prompt.trim(),
      passage: d.passage.trim(),
      options: opts,
      key,
      explanation: state.lang === 'lo' ? item?.explanation || d.why : d.why,
      explanationLo:
        state.lang === 'lo' ? d.why : item?.explanation === d.why ? item?.explanationLo : '',
    }
    if (item) Object.assign(item, q)
    else state.catalog.questions.push(q)
    used.forEach((s) => Object.assign(s, setMeta(s.ids)))
    save('catalog')
    close()
  }
  return (
    <>
      <Heading title={t('ແກ້ໄຂຄຳຖາມ', 'Question editor')} />
      <Card>
        {[
          ['skill', skills],
          ['level', levels],
          ['type', ['single', 'multiple', 'fill']],
        ].map(([k, values]) => (
          <Row key={k}>
            {values.map((v) => (
              <Btn key={v} selected={d[k] === v} onPress={() => put(k, v)}>
                {k === 'skill' ? skillName(v) : k === 'type' ? t({ single: 'ເລືອກໜຶ່ງຂໍ້', multiple: 'ເລືອກຫຼາຍຂໍ້', fill: 'ຕື່ມຄຳ' }[v], v) : v}
              </Btn>
            ))}
          </Row>
        ))}
        {[
          ['prompt', t('ຄຳຖາມ', 'Prompt')],
          ['passage', t('ບົດອ່ານ', 'Passage')],
          ...(d.type === 'fill'
            ? []
            : [['options', t('ຕົວເລືອກ (ແຖວລະຂໍ້)', 'Options (one per line)')]]),
          ['key', t('ເຉລີຍ (ແຖວລະຂໍ້)', 'Answer keys (one per line)')],
          ['why', t('ຄຳອະທິບາຍ', 'Explanation')],
        ].map(([k, label]) => (
          <Input key={k} multiline label={label} value={d[k]} onChangeText={(v) => put(k, v)} />
        ))}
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
function SetForm({ item, close }) {
  const { state, t, save, setMeta, laoTitle } = useStudy()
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
    [query, search] = useState(''),
    [count, setCount] = useState('3'),
    [err, error] = useState('')
  const put = (k, v) => set({ ...d, [k]: v })
  const pool = state.catalog.questions.filter(
    (q) =>
      q.skill !== 'Listening' &&
      [q.skill, q.level, q.prompt].join(' ').toLowerCase().includes(query.toLowerCase()),
  )
  function submit() {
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
      ...d,
      title: d.title.trim(),
      id: item?.id || randomUUID(),
      minutes: +d.minutes,
      pass: +d.pass,
      limit: +d.limit,
      ...setMeta(d.ids),
    }
    if (item) Object.assign(item, s)
    else state.catalog.sets.unshift(s)
    save('catalog')
    close()
  }
  return (
    <>
      <Heading title={t('ສ້າງຊຸດຝຶກ', 'Test editor')} />
      {item && <ExportTest item={item} />}
      <Card>
        {[
          ['title', t('ຊື່ຊຸດຝຶກ', 'Test title')],
          ['en', t('ຊື່ອັງກິດ', 'English title')],
          ['minutes', t('ເວລາ (1–240 ນາທີ)', 'Time (1–240 minutes)')],
          ['pass', t('ເກນຜ່ານ (%)', 'Pass mark (%)')],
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
        <Input
          label={t('ຄົ້ນຫາຕາມລະດັບ ທັກສະ ຫຼື ຄຳຖາມ', 'Search level, skill or question')}
          value={query}
          onChangeText={search}
        />
        <Input label={t('ຈຳນວນທີ່ຈະສຸ່ມ', 'Number to draw')} value={count} onChangeText={setCount} />
        <Btn
          onPress={() => {
            if (!Number.isInteger(+count) || +count < 1 || +count > pool.length) {
              error(t('ກວດຈຳນວນ', 'Choose a valid draw size'))
              return
            }
            error('')
            put(
              'ids',
              shuffle(pool)
                .slice(0, +count)
                .map((q) => q.id),
            )
          }}
        >
          {t('ສຸ່ມແທນລາຍການເກົ່າ', 'Replace with random draw')}
        </Btn>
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
        {pool.map((q) => (
          <Btn
            key={q.id}
            selected={d.ids.includes(q.id)}
            onPress={() =>
              put(
                'ids',
                d.ids.includes(q.id) ? d.ids.filter((id) => id !== q.id) : [...d.ids, q.id],
              )
            }
          >
            {q.prompt}
          </Btn>
        ))}
      </Card>
    </>
  )
}
