import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Modal, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native'
import {
  ArrowLeft, BookA, BookOpen, BookOpenCheck, ChevronDown, ChevronRight, ChevronUp, CircleAlert, CircleHelp,
  Dumbbell, FileText, GraduationCap, Grid2X2, Headphones, History, Layers,
  ListChecks, Mic, NotebookPen, Search, Timer, X,
} from 'lucide-react-native'
import { Bar, LevelBadge, Txt, useStudy } from '../components/ui'
import { course, searchLessons } from '../content/curriculum'

const practice = {
  key: 'practice', label: ['ຝຶກຝົນ', 'Practice', 'ฝึกฝน'], icon: Dumbbell,
  children: [
    { key: 'cards', label: ['ບັດຄຳ', 'Flashcards'], icon: Layers },
    { key: 'build', label: ['ຮຽງປະໂຫຍກ', 'Sentence builder'], icon: ListChecks },
    { key: 'speak', label: ['ຝຶກເວົ້າ', 'Speaking studio'], icon: Mic },
    { key: 'listen', label: ['ຝຶກຟັງ', 'Listening studio'], icon: Headphones },
  ],
}
const menu = [
  { key: 'learn', label: ['ໜ້າຫຼັກ', 'Overview'], icon: Grid2X2 },
  { key: 'notes', label: ['ບັນທຶກຂອງຂ້ອຍ', 'My notes'], icon: FileText },
  { key: 'grammar', label: ['ໄວຍາກອນ', 'Grammar lab'], icon: BookOpenCheck },
  { key: 'courses', label: ['ບົດຮຽນ', 'Lesson library'], icon: BookOpen },
  { key: 'path/reading', label: ['ອ່ານແລະຂຽນ', 'Read & write'], icon: NotebookPen },
  { key: 'words', label: ['ຄັງຄຳສັບ', 'Word bank'], icon: BookA },
  practice,
  { key: 'library', label: ['ຝຶກສອບ', 'Mock exams'], icon: Timer },
  { key: 'mistakes', label: ['ຂໍ້ທີ່ພາດ', 'Mistake notebook'], icon: CircleAlert },
  { key: 'history', label: ['ຜົນການຮຽນ', 'My progress'], icon: History },
  { key: 'studio', label: ['ຫ້ອງຄູ', 'Teacher studio'], icon: GraduationCap },
  { key: 'about', label: ['ກ່ຽວກັບ Folio ແລະ ຄູ່ມື', 'About & Guide', 'เกี่ยวกับ Folio และคู่มือ'], icon: CircleHelp },
]
export const navigation = menu.flatMap(item => item.children ?? [item])

const web = Platform.OS === 'web'

function MenuRow({ item, active, nested, expanded, onPress }) {
  const { p, t, ui, wide } = useStudy()
  const Icon = item.icon
  const Chevron = expanded ? ChevronUp : ChevronDown
  const color = active ? p.accent : p.ink

  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      accessibilityState={item.children ? { expanded } : { selected: active }}
      aria-expanded={expanded} aria-current={active && !item.children ? 'page' : undefined}
      style={({ pressed, hovered }) => ({
        flexDirection: 'row', alignItems: 'center', gap: 13, minHeight: wide ? 36 : 44,
        paddingVertical: active ? 2 : 6, paddingHorizontal: 11, borderRadius: ui.controlRadius,
        backgroundColor: active ? p.tint : pressed || hovered ? p.hover : 'transparent',
      })}>
      {active && <View style={{ position: 'absolute', left: nested ? -2 : 0, top: 6, bottom: 6,
        width: 3, borderRadius: 3, backgroundColor: p.accent }} />}
      {!nested && <Icon size={18} strokeWidth={active ? 2 : 1.6} color={active ? p.accent : p.dim} />}
      {/* Violet on the soft selection fill meets AA at large bold text size. */}
      <Txt color={color} size={active && ui.scale === 1 ? 19 : 'body'} bold={active} style={{ flex: 1 }}>
        {t(...item.label)}
      </Txt>
      {item.children && <Chevron size={16} strokeWidth={1.8} color={active ? p.accent : p.dim} />}
    </Pressable>
  )
}

function LessonResults({ lessons, onOpen }) {
  const { t, p, ui } = useStudy()
  const [limit, setLimit] = useState(8)
  return (
    <View nativeID="folio-lesson-results">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 11,
        paddingVertical: 6 }}>
        <BookOpen size={15} color={p.brand} />
        <Txt bold size="label" style={{ flex: 1 }} color={p.brand}>
          {t('ບົດຮຽນ', 'Lessons', 'บทเรียน')}
        </Txt>
        <Txt accessibilityLiveRegion="polite" size="caption" color={p.dim}>{lessons.length}</Txt>
      </View>
      {lessons.slice(0, limit).map(lesson => {
        const title = t(...lesson.title)
        return (
          <Pressable key={lesson.id} accessibilityRole="button" onPress={() => onOpen('lesson/' + lesson.id)}
            style={({ pressed, hovered }) => ({
              flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 10, paddingVertical: 6,
              borderRadius: ui.controlRadius,
              backgroundColor: pressed || hovered ? p.tint : 'transparent',
            })}>
            <LevelBadge level={lesson.level} />
            <View style={{ flex: 1 }}>
              <Txt bold size="label">{title}</Txt>
              <Txt size="caption" color={p.dim}>
                {title !== lesson.title[1] ? lesson.title[1] + ' · ' : ''}
                {lesson.minutes}{'\u00a0'}{t('ນາທີ', 'min', 'นาที')}
              </Txt>
            </View>
            <ChevronRight size={15} color={p.dim} />
          </Pressable>
        )
      })}
      {lessons.length > limit && (
        <Pressable accessibilityRole="button" onPress={() => setLimit(n => n + 8)}
          style={{ alignItems: 'center', padding: 12, borderRadius: ui.controlRadius, backgroundColor: p.tint }}>
          <Txt bold size="label" color={p.brand}>{t('ເບິ່ງເພີ່ມ', 'Show more lessons', 'ดูบทเรียนเพิ่มเติม')}</Txt>
        </Pressable>
      )}
    </View>
  )
}

export function HeaderSearch({ drawerSearch }) {
  const { t, p, ui } = useStudy()
  const { width } = useWindowDimensions()
  const inline = web && width >= 600 && ui.scale === 1
  const [open, setOpen] = useState(false)
  const input = useRef(null)
  useEffect(() => {
    if (inline) setOpen(false)
  }, [inline])
  useEffect(() => {
    if (!web) return
    function focusSearch(event) {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey || event.code !== 'KeyK') return
      event.preventDefault()
      if (drawerSearch) drawerSearch.current?.focus()
      else if (inline || open) input.current?.focus()
      else setOpen(true)
    }
    window.addEventListener('keydown', focusSearch, true)
    return () => window.removeEventListener('keydown', focusSearch, true)
  }, [drawerSearch, inline, open])

  if (inline) return <SearchBox searchRef={input} inline />
  const close = () => setOpen(false)
  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={t('ຄົ້ນຫາທຸກບົດຮຽນ', 'Search all lessons', 'ค้นหาทุกบทเรียน')}
        onPress={() => setOpen(true)}
        style={({ pressed, hovered }) => ({
          width: 40, height: 44, alignItems: 'center', justifyContent: 'center',
          borderRadius: ui.controlRadius, backgroundColor: pressed || hovered ? p.tint : 'transparent',
        })}>
        <Search size={20} color={p.ink} />
      </Pressable>
      {open && (
        <Modal transparent visible onRequestClose={close} supportedOrientations={['portrait', 'landscape']}>
          <SafeAreaView style={{ flex: 1, backgroundColor: p.scrim }}>
            <Pressable accessible={false} focusable={false} aria-hidden style={StyleSheet.absoluteFill} onPress={close} />
            <View style={{ alignSelf: 'center', width: '100%', maxWidth: 440, padding: 10 }}>
              <View style={{ backgroundColor: p.card, borderRadius: ui.card.borderRadius, padding: 8 }}>
                <SearchBox searchRef={input} onClose={close} />
              </View>
            </View>
          </SafeAreaView>
        </Modal>
      )}
    </>
  )
}

function SearchBox({ searchRef, inline, onClose, children }) {
  const { t, go, p, ui } = useStudy()
  const { height: screenHeight } = useWindowDimensions()
  const drawer = !!children
  const container = useRef(null)
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const term = query.trim().toLowerCase()
  const lessons = useMemo(() => term ? searchLessons(term) : [], [term])
  const showResults = !!term
  useEffect(() => {
    if (!inline || !showResults) return
    function dismissOutside(event) {
      if (!container.current?.contains(event.target)) setQuery('')
    }
    document.addEventListener('pointerdown', dismissOutside)
    document.addEventListener('focusin', dismissOutside)
    return () => {
      document.removeEventListener('pointerdown', dismissOutside)
      document.removeEventListener('focusin', dismissOutside)
    }
  }, [inline, showResults])

  const matches = item => t(...item.label).toLowerCase().includes(term) ||
    item.label[1].toLowerCase().includes(term)
  const menuResults = term ? navigation.filter(item => matches(item) ||
    (practice.children.includes(item) && matches(practice))) : []
  const menuFirst = drawer || !lessons.length || menuResults.some(item =>
    [t(...item.label), item.label[1]].some(label => label.toLowerCase() === term))
  const navigate = key => {
    setQuery('')
    searchRef.current?.blur()
    onClose?.()
    go(key)
  }
  const openFirst = () => {
    if (menuFirst && menuResults.length) navigate(menuResults[0].key)
    else if (lessons.length) navigate('lesson/' + lessons[0].id)
  }
  const height = inline ? 36 : 44
  const maxHeight = Math.min(360, Math.floor(screenHeight * 0.46))
  const lessonList = lessons.length > 0 && <LessonResults lessons={lessons} onOpen={navigate} />

  return (
    <View ref={container} style={inline ? { width: 248, marginRight: 12 } : drawer && { flex: 1 }}>
      <View style={{ flexDirection: inline || drawer ? 'row' : 'row-reverse', alignItems: 'center', gap: 6,
        margin: drawer ? 10 : 0 }}>
        <View dataSet={{ searchField: 'true' }} style={{
          flex: 1, flexDirection: 'row', alignItems: 'center', minHeight: height,
          backgroundColor: p.input, borderWidth: 1, borderColor: focused ? p.accent : p.line,
          borderRadius: ui.controlRadius,
        }}>
          <View pointerEvents="none" style={{ position: 'absolute', left: 10 }}>
            <Search size={17} strokeWidth={1.8} color={focused ? p.brand : p.dim} />
          </View>
          <TextInput ref={searchRef} autoFocus={!inline && !drawer}
            accessibilityLabel={t('ຄົ້ນຫາເມນູແລະບົດຮຽນ', 'Search menus and lessons', 'ค้นหาเมนูและบทเรียน')}
            placeholder={t('ຄົ້ນຫາບົດຮຽນ', 'Search lessons')} placeholderTextColor={p.dim}
            autoCorrect={false} autoCapitalize="none" returnKeyType="search"
            value={query} onChangeText={setQuery}
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
            onKeyPress={({ nativeEvent }) => {
              if (nativeEvent.key === 'Escape') {
                setQuery('')
                searchRef.current?.blur()
              }
            }}
            onSubmitEditing={openFirst}
            style={{
              ...ui.fieldText, color: p.ink,
              ...(!inline && web && ui.scale === 1 && { fontSize: 16, lineHeight: 27 }),
              flex: 1, minWidth: 0, minHeight: height - 2, paddingLeft: 36, paddingRight: 6, paddingVertical: 4,
              ...(web && { outlineStyle: 'none' }),
            }} />
          {!!query && (
            <Pressable accessibilityRole="button" accessibilityLabel={t('ລ້າງຄຳຄົ້ນ', 'Clear menu search', 'ล้างคำค้นเมนู')}
              onPress={() => { setQuery(''); searchRef.current?.focus() }}
              style={{ width: height, height: height - 2, alignItems: 'center', justifyContent: 'center' }}>
              <X size={16} color={p.dim} />
            </Pressable>
          )}
        </View>
        {onClose && (
          <Pressable accessibilityRole="button" accessibilityLabel={drawer ? t('ປິດເມນູ', 'Close menu')
            : t('ປິດການຄົ້ນຫາ', 'Close search', 'ปิดการค้นหา')}
            onPress={onClose} style={({ pressed }) => ({
              width: 44, height: 44, alignItems: 'center', justifyContent: 'center',
              borderRadius: ui.controlRadius, backgroundColor: pressed ? p.tint : 'transparent',
            })}>
            {drawer ? <X size={20} color={p.dim} /> : <ArrowLeft size={20} color={p.ink} />}
          </Pressable>
        )}
      </View>
      {showResults ? (
        <ScrollView key={term} nativeID="folio-search-results" keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          style={inline ? {
            position: 'absolute', right: 0, top: height + 8, width: 336, maxHeight,
            borderRadius: ui.card.borderRadius, borderWidth: 1, borderColor: p.line,
            backgroundColor: p.card, boxShadow: 'var(--popup-shadow)',
          } : drawer ? { flex: 1 } : { maxHeight, marginTop: 6 }}
          contentContainerStyle={{ padding: 6 }}>
          {!menuFirst && lessonList}
          {menuResults.length > 0 && (
            <View style={{ gap: 2 }}>
              <Txt bold size="label" color={p.brand} style={{ marginHorizontal: 11, marginVertical: 5 }}>
                {t('ເມນູ', 'Menu')}
              </Txt>
              {menuResults.map(item => <MenuRow key={item.key} item={item} onPress={() => navigate(item.key)} />)}
            </View>
          )}
          {menuFirst && lessonList}
          {!menuResults.length && !lessons.length && (
            <Txt accessibilityLiveRegion="polite" size="label" color={p.dim} style={{ padding: 12 }}>
              {t('ບໍ່ພົບເມນູ ຫຼື ບົດຮຽນ', 'No matching menus or lessons', 'ไม่พบเมนูหรือบทเรียนที่ตรงกัน')}
            </Txt>
          )}
        </ScrollView>
      ) : children}
    </View>
  )
}

export default function Sidebar({ selected, searchRef, logo, onClose }) {
  const { t, go, p, ui, wide, completed } = useStudy()
  const [expanded, setExpanded] = useState(true)
  const inPractice = practice.children.some(item => item.key === selected)
  useEffect(() => {
    if (inPractice) setExpanded(true)
  }, [selected, inPractice])

  const links = (
      <ScrollView style={{ flex: 1, minHeight: 0 }} keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: wide ? 6 : 10, paddingBottom: 8 }}>
        <View nativeID="folio-navigation" style={{ gap: 2 }}>
          {menu.map(item => (
            <React.Fragment key={item.key}>
              <MenuRow item={item} active={item.children ? inPractice : selected === item.key}
                expanded={item.children ? expanded : undefined}
                onPress={() => item.children ? setExpanded(value => !value) : go(item.key)} />
              {item.children && expanded && (
                <View style={{ marginLeft: 19, marginTop: -2, borderLeftWidth: 2, borderLeftColor: p.line }}>
                  {item.children.map(child => (
                    <MenuRow key={child.key} item={child} nested active={selected === child.key}
                      onPress={() => go(child.key)} />
                  ))}
                </View>
              )}
            </React.Fragment>
          ))}
        </View>
        {wide && (
          <View style={{ marginTop: 'auto', padding: 12, gap: 7, borderTopWidth: 1, borderColor: p.line }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'space-between' }}>
              <Txt bold size="label">{t('ບົດຮຽນທີ່ຈົບ', 'Lessons completed')}</Txt>
              <Txt bold size="label" color={p.brand}>{completed} / {course.length}</Txt>
            </View>
            <Bar value={completed} total={course.length} />
            <Txt size="caption" color={p.dim}>
              {t('ນັບສະເພາະບົດຮຽນທີ່ຈົບ ບໍ່ລວມຜົນສອບ', 'Only completed lessons count. Exam results are excluded.', 'นับเฉพาะบทเรียนที่เรียนจบ ไม่รวมผลสอบ')}
            </Txt>
          </View>
        )}
      </ScrollView>
  )
  return (
    <SafeAreaView style={{
      backgroundColor: p.card, minHeight: 0,
      ...(wide ? { width: ui.scale > 1 ? 282 : 244, borderRightWidth: 1, borderColor: p.line } : {
        flex: 1, borderTopRightRadius: 16, borderBottomRightRadius: 16, overflow: 'hidden',
      }),
    }}>
      {wide ? (
        <>
          <View style={{ minHeight: 50, justifyContent: 'center', paddingHorizontal: 16, marginBottom: 10,
            borderBottomWidth: 1, borderColor: p.line }}>
            {logo}
          </View>
          {links}
        </>
      ) : <SearchBox searchRef={searchRef} onClose={onClose}>{links}</SearchBox>}
    </SafeAreaView>
  )
}
