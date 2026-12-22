import React, { memo, useCallback, useRef, useState } from 'react'
import { Pressable, TextInput, View, ScrollView, useWindowDimensions } from 'react-native'
import { getRandomBytes } from 'expo-crypto'
import {
  ArrowLeft, ArrowUpRight, BookA, BookOpen, Check, CheckCheck, ChevronRight,
  ListChecks, NotebookPen, Pin, Plus, RotateCcw, Search, Tag, Trash2, X,
} from 'lucide-react-native'
import { Btn, Card, Heading, Muted, Row, Txt, useStudy } from './ui'
import { course } from './curriculum'
import { blankNote, hasContent, noteTags, removeFromTrash, updateNotebook, visibleNotes } from './notebook'
import NoteArt from './NoteArt'

// Local IDs also need to work on a phone opening the development server over HTTP.
function newId() {
  return Array.from(getRandomBytes(16), byte => byte.toString(16).padStart(2, '0')).join('')
}

const colors = [
  ['ມ່ວງ', 'Lavender', '#9d90f5', '#efecff', '#393452'],
  ['ເຫຼືອງ', 'Honey', '#efb43f', '#fff3ce', '#473b2c'],
  ['ຂຽວ', 'Mint', '#53b899', '#def7ed', '#23433e'],
  ['ບົວ', 'Rose', '#ef8ba1', '#ffe7ed', '#4e3242'],
  ['ຟ້າ', 'Sky', '#6aadee', '#e1f1ff', '#263e56'],
]

function Field({ inputRef, label, style, ...props }) {
  const { p, state } = useStudy()
  return (
    <TextInput
      ref={inputRef}
      accessibilityLabel={label}
      placeholder={label}
      placeholderTextColor={p.dim}
      selectionColor={p.brand}
      style={[{
        color: p.ink, fontSize: 16, padding: 0, minWidth: 0,
        fontFamily: state.lang === 'lo' ? 'Folio' : undefined,
      }, style]}
      {...props}
    />
  )
}

function Tool({ icon: Icon, label, onPress, selected, disabled }) {
  const { p } = useStudy()
  const color = selected ? p.brand : p.ink
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected, disabled }}
      disabled={disabled} onPress={onPress}
      className="items-center justify-center rounded-xl"
      style={({ pressed }) => ({
        width: 38, height: 38, opacity: disabled ? 0.35 : pressed ? 0.6 : 1,
        backgroundColor: selected || pressed ? p.card : 'transparent',
      })}
    >
      <Icon size={18} color={color} fill={selected ? color : 'none'} />
    </Pressable>
  )
}

function SaveStatus({ saved }) {
  const { p, state, t } = useStudy()
  if (state.storageIssue) return <Muted size={13}>{t('ບັນທຶກລົງອຸປະກອນບໍ່ໄດ້', 'Unable to save on this device')}</Muted>
  return (
    <View className="flex-row items-center gap-1.5">
      <CheckCheck size={16} color={saved ? p.brand : p.dim} />
      <Muted size={13}>
        {saved ? t('ບັນທຶກໃນອຸປະກອນແລ້ວ', 'Saved on this device') :
          t('ບັນທຶກອັດຕະໂນມັດໃນອຸປະກອນ', 'Autosaves on this device')}
      </Muted>
    </View>
  )
}

function useNotebook() {
  const { state, persist, refresh } = useStudy()
  // Persist each edit immediately without redrawing the navigation or lesson on each keystroke.
  const [notes, setNotes] = useState(state.notes)
  function commit(notes) {
    if (notes === state.notes) return
    const hadIssue = state.storageIssue
    state.notes = notes
    persist('notes')
    setNotes(notes)
    if (!hadIssue && state.storageIssue) refresh()
  }
  return {
    notes,
    write(note) {
      const next = updateNotebook(state.notes, note)
      commit(next)
      return next.find(item => item.id === note.id) || note
    },
    purge: id => commit(removeFromTrash(state.notes, id)),
  }
}

export function LessonNote({ lesson }) {
  const { t, go } = useStudy()
  const { notes, write } = useNotebook()
  const [open, setOpen] = useState(false)
  const [draft] = useState(() => blankNote(newId(), lesson))
  const linked = notes.find(n => !n.trashed && n.lessonId === lesson.id)
  const note = linked || draft
  return (
    <>
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <View style={{ flexGrow: 1, flexBasis: 260 }}>
          <Heading title={t(...lesson.title)} sub={lesson.level + ' · ' + lesson.minutes + ' min'} />
        </View>
        <Btn icon={NotebookPen} selected={open} onPress={() => setOpen(!open)}>
          {open ? t('ປິດບັນທຶກ', 'Close note') : linked ? t('ບັນທຶກຂອງຂ້ອຍ', 'My note') : t('ຈົດບັນທຶກ', 'Take a note')}
        </Btn>
      </View>
      {open && (
        <Card>
          <Txt bold>{linked?.title || t(...lesson.title)}</Txt>
          <Field
            label={t('ຈົດສິ່ງທີ່ຢາກຈື່ຈາກບົດຮຽນນີ້…', 'What do you want to remember from this lesson?')}
            multiline autoFocus style={{ minHeight: 100, lineHeight: 26, textAlignVertical: 'top' }}
            value={note.body}
            onChangeText={body => write({ ...note, body, title: linked ? note.title : t(...lesson.title) })}
          />
          <View className="flex-row flex-wrap items-center justify-between gap-2">
            <SaveStatus saved={!!linked} />
            {linked && <Btn icon={ArrowUpRight} onPress={() => go('notes/' + linked.id)}>
              {t('ເປີດໃນປຶ້ມບັນທຶກ', 'Open in My notes')}
            </Btn>}
          </View>
        </Card>
      )}
    </>
  )
}

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

const NotePreview = memo(function NotePreview({ item, active, open }) {
  const { p, t, state } = useStudy()
  const color = colors[item.color]
  const progress = item.tasks.filter(task => task.done).length
  const [firstLine, ...rest] = item.body.trim().split('\n')
  const title = item.title.trim() || firstLine || t('ບໍ່ມີຊື່', 'Untitled')
  const preview = (item.title.trim() ? item.body.trim() : rest.join(' ').trim()) ||
    item.tasks.find(task => task.text.trim())?.text
  return (
    <Pressable
      accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => open(item)}
      className="gap-1 rounded-2xl p-3"
      style={({ pressed }) => ({
        borderWidth: 1, borderColor: active ? color[2] : p.line,
        backgroundColor: active || pressed ? color[state.dark ? 4 : 3] : p.card,
      })}
    >
      <View className="flex-row items-center gap-2">
        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color[2] }} />
        <Txt bold numberOfLines={1} style={{ flex: 1 }}>{title}</Txt>
        {item.pinned && <Pin size={14} color={p.brand} fill={p.brand} />}
      </View>
      {!!preview && <Muted numberOfLines={2}>{preview}</Muted>}
      <View className="flex-row items-center gap-2 mt-1">
        <Muted size={12}>{dateFormat.format(item.updatedAt)}</Muted>
        {!!item.tasks.length && <Muted size={12}>✓ {progress}/{item.tasks.length}</Muted>}
        <Txt numberOfLines={1} style={{ flex: 1 }} color={p.brand} size={12}>
          {noteTags(item.tags).map(tag => '#' + tag).join(' ')}
        </Txt>
      </View>
    </Pressable>
  )
})

function NoteList({ results, tab, query, filter, selected, open, split }) {
  const { p, t } = useStudy()
  const { height } = useWindowDimensions()
  const empty = tab === 'trash' ? t('ຖັງຂີ້ເຫຍື້ອຫວ່າງ', 'Trash is empty')
    : tab === 'pinned' ? t('ຍັງບໍ່ມີບັນທຶກທີ່ປັກໝຸດ', 'No pinned notes')
    : t('ຍັງບໍ່ມີບັນທຶກ', 'No notes yet')
  const list = results.map(item => (
    <NotePreview key={item.id} item={item} active={split && selected === item.id} open={open} />
  ))
  return (
    <Card style={{ width: split ? '34%' : '100%', minWidth: split ? 288 : undefined, padding: 14 }}>
      <View className="flex-row items-center gap-2 rounded-xl px-3"
        style={{ backgroundColor: p.input, borderWidth: 1, borderColor: p.line }}>
        <Search size={17} color={p.dim} />
        <Field label={t('ຄົ້ນຫາບັນທຶກ ຫຼື #ແທັກ', 'Search notes or #tags')}
          value={query} onChangeText={value => filter(tab, value)} style={{ flex: 1, minHeight: 44, fontSize: 14 }} />
        {!!query && <Tool icon={X} label={t('ລ້າງຄຳຄົ້ນ', 'Clear search')} onPress={() => filter(tab, '')} />}
      </View>
      <View className="flex-row items-center gap-1">
        {[
          ['all', null, t('ທັງໝົດ', 'All')],
          ['pinned', Pin, t('ປັກໝຸດ', 'Pinned')],
          ['trash', Trash2, t('ຖັງຂີ້ເຫຍື້ອ', 'Trash')],
        ].map(([key, Icon, label]) => (
          <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: tab === key }}
            onPress={() => filter(key, '')} className="flex-row items-center justify-center gap-1 rounded-xl"
            style={({ pressed }) => ({
              flex: key === 'all' ? 0.8 : 1.2, minHeight: 38, backgroundColor: tab === key || pressed ? p.tint : p.card,
            })}>
            {Icon && <Icon size={14} color={tab === key ? p.brand : p.dim} />}
            <Txt size={13} bold={tab === key} color={tab === key ? p.brand : p.dim}>{label}</Txt>
          </Pressable>
        ))}
      </View>
      {!results.length ? (
        <View className="items-center justify-center gap-2 px-3 py-6">
          <NoteArt />
          <Txt bold size={18}>{query ? t('ບໍ່ພົບບັນທຶກ', 'No matching notes') : empty}</Txt>
          <Muted style={{ textAlign: 'center' }}>
            {query ? t('ລອງໃຊ້ຄຳຄົ້ນອື່ນ', 'Try a different keyword or tag.')
              : tab === 'pinned' ? t('ກົດໝຸດໃນບັນທຶກເພື່ອເກັບໄວ້ທີ່ນີ້', 'Tap the pin on a note to keep it here.')
              : tab === 'trash' ? t('ກູ້ຄືນບັນທຶກທີ່ລຶບໄດ້ຢູ່ນີ້', 'You can restore deleted notes here.')
              : split ? t('ເລີ່ມຂຽນ ຫຼື ເລືອກແບບຟອມທາງຂວາ', 'Start writing or pick a template on the right.')
              : t('ກົດ “ບັນທຶກໃໝ່” ເພື່ອເລີ່ມຂຽນ', 'Tap “New note” to start writing.')}
          </Muted>
        </View>
      ) : split ? (
        <ScrollView keyboardShouldPersistTaps="handled" nestedScrollEnabled
          style={{ maxHeight: Math.max(330, height - 330) }} contentContainerStyle={{ gap: 8 }}>
          {list}
        </ScrollView>
      ) : <View className="gap-2">{list}</View>}
    </Card>
  )
}

function Templates({ change }) {
  const { t } = useStudy()
  const templates = [
    [BookA, t('ຄຳສັບ', 'Vocabulary'), 2,
      t('ຄຳສັບ\n\nຄວາມໝາຍ\n\nປະໂຫຍກຕົວຢ່າງ\n', 'Word or phrase\n\nMeaning\n\nExample sentence\n')],
    [BookOpen, t('ໄວຍາກອນ', 'Grammar'), 0,
      t('ຫຼັກການໃຊ້\n\nໂຄງສ້າງ\n\nຕົວຢ່າງ\n\nຂໍ້ຄວນລະວັງ\n', 'When to use it\n\nStructure\n\nExamples\n\nCommon mistakes\n')],
    [ListChecks, t('ແຜນທົບທວນ', 'Study plan'), 1, ''],
  ]
  return (
    <Row>
      {templates.map(([Icon, title, color, body]) => (
        <Pressable key={title} accessibilityRole="button"
          onPress={() => change({
            title, color, body,
            tasks: body ? [] : [
              t('ທົບທວນບົດຮຽນ', 'Review the lesson'),
              t('ຝຶກຄຳສັບ', 'Practise vocabulary'),
              t('ລອງເຮັດຂໍ້ສອບ', 'Take a practice test'),
            ].map(text => ({ id: newId(), text, done: false })),
          })}
          className="flex-row items-center gap-2 px-3 py-2 rounded-xl"
          style={({ pressed }) => ({
            backgroundColor: colors[color][3], opacity: pressed ? 0.7 : 1,
          })}>
          <Icon size={16} color="#413a70" />
          <Txt bold size={13} color="#342f5e">{title}</Txt>
        </Pressable>
      ))}
    </Row>
  )
}

function Checklist({ tasks, change, readOnly }) {
  const { t, p } = useStudy()
  const focus = useRef(null)
  function add() {
    const id = newId()
    focus.current = id
    change({ tasks: [...tasks, { id, text: '', done: false }] })
  }
  function edit(id, patch) {
    change({ tasks: tasks.map(task => task.id === id ? { ...task, ...patch } : task) })
  }
  return (
    <View className="gap-1">
      {tasks.map(task => (
        <View key={task.id} className="flex-row items-center gap-2">
          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: task.done }}
            accessibilityLabel={task.text || t('ລາຍການ', 'Task')} disabled={readOnly}
            onPress={() => edit(task.id, { done: !task.done })} hitSlop={6}
            className="items-center justify-center rounded-md"
            style={{ width: 21, height: 21, borderWidth: 1.5, borderColor: task.done ? p.brand : p.dim,
              backgroundColor: task.done ? p.brand : p.card }}>
            {task.done && <Check size={15} color={p.card} />}
          </Pressable>
          <Field label={t('ລາຍການ', 'Task')} value={task.text} editable={!readOnly}
            autoFocus={focus.current === task.id} onChangeText={text => edit(task.id, { text })}
            onSubmitEditing={add} style={{
              flex: 1, minHeight: 38, textDecorationLine: task.done ? 'line-through' : 'none',
              color: task.done ? p.dim : p.ink,
            }} />
          {!readOnly && <Tool icon={X} label={t('ລຶບລາຍການ', 'Remove task')}
            onPress={() => change({ tasks: tasks.filter(item => item.id !== task.id) })} />}
        </View>
      ))}
      {!readOnly && (
        <Pressable accessibilityRole="button" onPress={add}
          className="flex-row items-center self-start gap-2" style={{ minHeight: 40 }}>
          <Plus size={18} color={p.brand} />
          <Txt bold color={p.brand} size={14}>{tasks.length ? t('ເພີ່ມລາຍການ', 'Add task') : t('ເພີ່ມລາຍການກວດສອບ', 'Add checklist')}</Txt>
        </Pressable>
      )}
    </View>
  )
}

function Editor({ note, change, move, purge, titleRef, split }) {
  const { t, p, state, go } = useStudy()
  const [confirm, setConfirm] = useState(false)
  const lesson = note.lessonId && course.find(item => item.id === note.lessonId)
  const readOnly = note.trashed
  const tint = colors[note.color][state.dark ? 4 : 3]
  const templates = !readOnly && !hasContent(note) && !note.tasks.length
  return (
    <Card style={{ flex: split ? 1 : undefined, minWidth: 0, padding: 0, overflow: 'hidden', gap: 0 }}>
      <View className="flex-row flex-wrap items-center justify-between gap-1 px-3 py-2"
        style={{ backgroundColor: tint }}>
        {readOnly ? (
          confirm ? <Row>
            <Txt bold size={14}>{t('ລຶບຖາວອນບໍ? ຈະກູ້ຄືນບໍ່ໄດ້.', 'Delete forever? This cannot be undone.')}</Txt>
            <Btn onPress={() => setConfirm(false)}>{t('ຍົກເລີກ', 'Cancel')}</Btn>
            <Btn primary style={{ backgroundColor: '#ac2943', borderColor: '#ac2943' }} onPress={purge}>
              {t('ລຶບຖາວອນ', 'Delete forever')}
            </Btn>
          </Row> : <>
            <Btn icon={RotateCcw} onPress={move}>{t('ກູ້ຄືນ', 'Restore')}</Btn>
            <Btn icon={Trash2} onPress={() => setConfirm(true)}>{t('ລຶບຖາວອນ', 'Delete forever')}</Btn>
          </>
        ) : <>
          <View className="flex-row items-center">
            {colors.map(([lo, en, swatch], index) => (
              <Pressable key={en} accessibilityRole="button" accessibilityLabel={t(lo, en)}
                accessibilityState={{ selected: note.color === index }}
                onPress={() => change({ color: index })} className="items-center justify-center"
                style={{ width: 34, height: 38 }}>
                <View className="rounded-full items-center justify-center"
                  style={{ backgroundColor: swatch, height: 24, width: 24 }}>
                  {note.color === index && <Check strokeWidth={3} size={15} color="#242044" />}
                </View>
              </Pressable>
            ))}
          </View>
          <View className="flex-row">
            <Tool icon={Pin} label={note.pinned ? t('ຖອນໝຸດ', 'Unpin note') : t('ປັກໝຸດ', 'Pin note')}
              selected={note.pinned} onPress={() => change({ pinned: !note.pinned })} />
            <Tool icon={Trash2} label={t('ຍ້າຍໄປຖັງຂີ້ເຫຍື້ອ', 'Move to trash')}
              disabled={!note.updatedAt} onPress={move} />
          </View>
        </>}
      </View>
      <View style={{ padding: split ? 24 : 16, gap: 12, flexGrow: 1 }}>
        {lesson && (
          <Pressable className="flex-row items-center gap-2" accessibilityRole="button"
            onPress={() => go('lesson/' + lesson.id)}>
            <BookOpen size={16} color={p.brand} />
            <Txt bold size={14} color={p.brand} numberOfLines={1} style={{ flexShrink: 1 }}>{t(...lesson.title)}</Txt>
            <ChevronRight size={16} color={p.brand} />
          </Pressable>
        )}
        <Field inputRef={titleRef} label={t('ຊື່ບັນທຶກ', 'Note title')} value={note.title}
          editable={!readOnly} onChangeText={title => change({ title })}
          style={{ fontSize: split ? 28 : 23, fontWeight: '700', minHeight: 42,
            fontFamily: state.lang === 'lo' ? 'FolioBold' : undefined }} />
        <View className="flex-row items-center gap-2 pb-3" style={{ borderBottomWidth: 1, borderColor: p.line }}>
          <Tag size={16} color={p.dim} />
          <Field label={t('ເພີ່ມແທັກ ເຊັ່ນ #ຄຳສັບ #A2', 'Add tags, e.g. #verbs #A2')}
            value={note.tags} editable={!readOnly} autoCapitalize="none"
            onChangeText={tags => change({ tags })} style={{ color: p.brand, flex: 1, fontSize: 14, minHeight: 32 }} />
        </View>
        <Field label={t('ເລີ່ມຂຽນບັນທຶກຢູ່ນີ້…', 'Start writing here…')} multiline
          editable={!readOnly} value={note.body} onChangeText={body => change({ body })}
          style={{ minHeight: note.tasks.length ? 95 : templates ? 150 : 224,
            lineHeight: 27, textAlignVertical: 'top', flexGrow: 1 }} />
        {templates && (
          <View className="gap-2">
            <Muted bold size={13}>{t('ເລີ່ມຈາກແບບຟອມ', 'Start with a template')}</Muted>
            <Templates change={change} />
          </View>
        )}
        <Checklist tasks={note.tasks} change={change} readOnly={readOnly} />
        <View className="flex-row flex-wrap items-center justify-between gap-2 pt-3"
          style={{ borderTopWidth: 1, borderColor: p.line }}>
          <SaveStatus saved={!!note.updatedAt} />
          <Muted size={12}>{Array.from(note.body).length} {t('ຕົວອັກສອນ', 'characters')}</Muted>
        </View>
      </View>
    </Card>
  )
}

export default function Notes({ id, scrollToTop }) {
  const { t, p } = useStudy()
  const { notes, write, purge } = useNotebook()
  const split = useWindowDimensions().width >= 800
  const initial = notes.find(item => item.id === id && !item.trashed)
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(!!initial)
  const [note, setNote] = useState(() => initial || visibleNotes(notes, 'all', '')[0] || blankNote(newId()))
  const titleRef = useRef(null)
  const results = visibleNotes(notes, tab, query)
  const count = notes.filter(item => !item.trashed).length

  const open = useCallback(item => {
    setNote(item)
    setEditing(true)
    if (!split) scrollToTop()
  }, [split, scrollToTop])
  function create() {
    setTab('all')
    setQuery('')
    open(blankNote(newId()))
    requestAnimationFrame(() => titleRef.current?.focus())
  }
  function filter(nextTab, text) {
    setTab(nextTab)
    setQuery(text)
    setNote(visibleNotes(notes, nextTab, text)[0] || (nextTab === 'all' && !text ? blankNote(newId()) : null))
  }
  function change(patch) {
    setNote(write({ ...note, ...patch }))
  }
  function remove(forever) {
    if (forever) purge(note.id)
    else write({ ...note, trashed: !note.trashed })
    setNote(results.find(item => item.id !== note.id) || (tab === 'all' && !query ? blankNote(newId()) : null))
    setEditing(false)
    scrollToTop()
  }
  return (
    <>
      <View className="flex-row items-center justify-between gap-2 mb-1">
        {editing && !split ? (
          <Btn icon={ArrowLeft} onPress={() => { setEditing(false); scrollToTop() }}>
            {t('ກັບຄືນ', 'Back')}
          </Btn>
        ) : (
          <View className="flex-row items-center gap-2" style={{ flexShrink: 1 }}>
            <Txt accessibilityRole="header" bold size={split ? 31 : 22} style={{ flexShrink: 1 }}>
              {t('ບັນທຶກຂອງຂ້ອຍ', 'My notes')}
            </Txt>
            <View className="rounded-full px-2.5 py-1" style={{ backgroundColor: p.tint }}>
              <Txt size={13} bold color={p.brand}>{count}</Txt>
            </View>
          </View>
        )}
        <Btn primary icon={Plus} onPress={create}>{t('ບັນທຶກໃໝ່', 'New note')}</Btn>
      </View>
      <View style={{ flexDirection: split ? 'row' : 'column', gap: 16 }}>
        {(split || !editing) && <NoteList results={results} tab={tab} query={query} filter={filter}
          selected={note?.id} open={open} split={split} />}
        {(split || editing) && (note ? (
          <Editor key={note.id} note={note} change={change} split={split} titleRef={titleRef}
            move={() => remove(false)} purge={() => remove(true)} />
        ) : (
          <Card style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <NotebookPen color={p.brand} size={32} />
            <Btn icon={Plus} onPress={create}>{t('ບັນທຶກໃໝ່', 'New note')}</Btn>
          </Card>
        ))}
      </View>
    </>
  )
}
