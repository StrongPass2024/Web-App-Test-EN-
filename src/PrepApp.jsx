import {Mission} from './PracticeTools'
import SaveInfo from './SaveInfo'
import { UpdateNotice } from './Offline'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  AppState,
  BackHandler,
  SafeAreaView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  View,
  useWindowDimensions,
} from 'react-native'
import { useFonts } from 'expo-font'
import { randomUUID } from 'expo-crypto'
import {
  BookOpen,
  BookOpenCheck,
  BookMarked,
  BookA,
  ListChecks,
  ChevronRight,
  ClipboardCheck,
  GraduationCap,
  Grid2X2,
  Headphones,
  Layers,
  Menu,
  Mic,
  X,
  Moon,
  NotebookPen,
  NotebookTabs,
  Sun,
  Timer,
} from 'lucide-react-native'
import { Drawer, MotionProvider, PageEntrance, Reveal } from './Motion'
import { MobileTabs } from './MobileNavigation'
import '../global.css'
import { createPractice } from './practice'
import { connect } from './connect'
import { course } from './curriculum'
import { deviceStore, initialRoute, pushRoute, listenRoute } from './deviceStore'
import { StudyContext, getMetrics, Txt, Muted, Btn, Bar, light, night } from './ui'
import { Dashboard, Directory, Lesson, Flashcards } from './Study'
import { TestLibrary, Exam, Journal, Mistakes } from './Tests'
import Placement from './Placement'
import Speaking from './Speaking'
import Listening from './Listening'
import Words from './Words'
import SentenceBuilder from './SentenceBuilder'
import Author from './Author'
import Notes from './Notes'
const languages = [
  ['lo', 'ລາວ', 'ປ່ຽນເປັນພາສາລາວ'],
  ['en', 'EN', 'Switch to English'],
  ['th', 'ไทย', 'เปลี่ยนเป็นภาษาไทย'],
]
const navigation = [
  ['learn', Grid2X2, 'ໜ້າຫຼັກ', 'Overview'],
  ['notes', NotebookTabs, 'ບັນທຶກຂອງຂ້ອຍ', 'My notes'],
  ['grammar', BookOpenCheck, 'ໄວຍາກອນ', 'Grammar lab'],
  ['courses', BookOpen, 'ບົດຮຽນ', 'Lesson library'],
  ['path/reading', NotebookPen, 'ອ່ານແລະຂຽນ', 'Read & write'],
  ['words', BookA, 'ຄັງຄຳສັບ', 'Word bank'],
  ['library', Timer, 'ຝຶກສອບ', 'Mock exams'],
  ['mistakes', NotebookPen, 'ຂໍ້ທີ່ພາດ', 'Mistake notebook'],
  ['cards', Layers, 'ບັດຄຳ', 'Flashcards'],
  ['build', ListChecks, 'ຮຽງປະໂຫຍກ', 'Sentence builder'],
  ['speak', Mic, 'ຝຶກເວົ້າ', 'Speaking studio'],
  ['listen', Headphones, 'ຝຶກຟັງ', 'Listening studio'],
  ['history', BookMarked, 'ຜົນການຮຽນ', 'My progress'],
  ['studio', GraduationCap, 'ຫ້ອງຄູ', 'Teacher studio'],
]
export default function PrepApp() {
  const [practice, setPractice] = useState(null),
    [, redraw] = useState(0),
    [route, setRoute] = useState(initialRoute)
  const [menuOpen, setMenuOpen] = useState(false)
  const [slowListening, setSlowListening] = useState(false)
  const closeMenu = () => setMenuOpen(false)
  const refresh = useCallback(() => redraw((v) => v + 1), [])
  const web = Platform.OS === 'web',
    stack = useRef([]),
    scroll = useRef(null)
  const view = practice ? (practice.views ??= new Map()).get(route) || {} : {}
  if (practice) practice.views.set(route,view)
  const remember = data => Object.assign(view,data)
  const [fonts, error] = useFonts(web ? {} : {
    Folio: require('../fonts/PhetsarathOT-Regular.ttf'),
    FolioBold: require('../fonts/PhetsarathOT-Bold.ttf'),
  })
  const { width } = useWindowDimensions()
  const wide = width >= 990
  useEffect(() => {
    if (wide) setMenuOpen(false)
  }, [wide])
  const go = useCallback(
    (to) => {
      setMenuOpen(false)
      if (!web && to !== route) stack.current.push(route)
      pushRoute(to)
      setRoute(to)
    },
    [route, web],
  )
  useEffect(() => {
    let live = true
    let store
    let disconnect
    const failed = () => {
      if (store) {
        store.state.storageIssue = true
        refresh()
      }
    }
    deviceStore(failed)
      .catch(() => null)
      .then((storage) => {
        if (live) {
          store = createPractice(storage, randomUUID)
          setPractice(store)
          connect(store, next => {
            if (!live) return
            setPractice(next)
            refresh()
          }, refresh).then(stop => { if (live) disconnect = stop; else stop() })
            .catch(() => { store.cloudError = true; refresh() })
        }
      })
    return () => {
      live = false
      disconnect?.()
    }
  }, [refresh])
  useEffect(() => listenRoute(setRoute), [])
  useEffect(() => {
    if (!web || !practice) return
    function protect(event) {
      if (!practice.cloud?.queue?.busy() && (!practice.dirty.size || practice.retry())) return
      event.preventDefault()
      event.returnValue = true
    }
    window.addEventListener('beforeunload', protect)
    return () => window.removeEventListener('beforeunload', protect)
  }, [web, practice])
  useEffect(() => {
    setMenuOpen(false)
    const restore = /^(words|courses|grammar|path|library)(\/|$)/.test(route)
    scroll.current?.scrollTo({ y: restore ? view.y || 0 : 0, animated: false })
    if (web) {
      window.scrollTo(0, 0)
      const heading = document.querySelector('#root [role="heading"]')
      if (heading && document.activeElement?.getAttribute('role') === 'button') {
        heading.tabIndex = -1
        heading.focus({ preventScroll: true })
      }
    }
  }, [route, web])
  useEffect(() => {
    if (web) return
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!stack.current.length) return false
      setRoute(stack.current.pop())
      return true
    })
    return () => sub.remove()
  }, [web])
  useEffect(() => {
    if (!practice) return
    function expire() {
      const id = practice.checkDeadline()
      if (id) {
        go('result/' + id)
        refresh()
      }
    }
    function hidden() {
      expire()
      const a = practice.state.session.active
      if (route === 'exam' && a?.set.log) {
        a.exits++
        practice.save('session')
        refresh()
      }
    }
    const changed = AppState.addEventListener('change', (s) =>
      s === 'active' ? expire() : s === 'background' && hidden(),
    )
    const tick = setInterval(expire, 1000)
    expire()
    return () => {
      clearInterval(tick)
      changed.remove()
    }
  }, [practice, route, go, refresh])
  const dark = practice?.state.dark
  useEffect(() => {
    if (!web || dark === undefined) return
    const color = dark ? night.page : light.page
    document.querySelectorAll('meta[name="theme-color"]').forEach(meta => { meta.content = color })
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
  }, [web, dark])
  const lang = practice?.state.lang
  useEffect(() => {
    if (web && lang) {
      document.documentElement.lang = lang
      document.title = 'Folio · ' + ({ en: 'Exam prep', th: 'เตรียมสอบ', lo: 'ຝຶກກ່ອນສອບ' })[lang]
    }
  }, [web, lang])
  const ui = getMetrics(wide, practice?.state.preferences.largeText)
  if (!practice || (!web && !fonts && !error)) return <View accessibilityLabel="Folio" accessibilityState={{ busy: true }}
    style={{ flex: 1, backgroundColor: light.page, ...ui.page, width: '100%', alignSelf: 'center' }}>
    {[32, 180, 62, 62].map((height, i) => <View key={i} style={{ height, borderRadius: ui.card.borderRadius, width: i ? '100%' : '42%', backgroundColor: light.tint }} />)}
  </View>
  const { state, t } = practice,
    p = state.dark ? night : light,
    [page, id] = route.split('/')
  const selected =
    {
      placement: 'learn',
      path: id === 'reading' ? 'path/reading' : 'courses',
      lesson: ({ grammar: 'grammar', reading: 'path/reading' })[course.find(l => l.id === id)?.track] || 'courses',
      exam: 'library',
      result: 'history',
    }[page] || page
  const current = navigation.find((n) => n[0] === selected) || navigation[0]
  const save = (key) => {
    practice.save(key)
    refresh()
  }
  const completed = course.filter((l) => state.learning[l.id]?.completed).length
  const setLanguage = value => {
    if (value === state.lang) return
    state.lang = value
    save('lang')
  }
  const ctx = {
    ...practice, view, remember, p, go, refresh, save, setLanguage, persist: practice.save, completed, wide, ui,
    slowListening, setSlowListening,
  }
  const theme = () => {
    state.dark = !state.dark
    save('dark')
  }
  const sections = {
    learn: t('ພາບລວມ', 'Personal', 'ส่วนตัว'),
    grammar: t('ຮຽນ', 'Study', 'เรียน'),
    library: t('ທົດສອບ', 'Assessment', 'สอบ'),
    cards: t('ຝຶກຝົນ', 'Practice', 'ฝึกฝน'),
    history: t('ຕິດຕາມຜົນ', 'Progress & tools', 'ผลและเครื่องมือ'),
  }
  const tabs = [
    ['learn', Grid2X2, 'ໜ້າຫຼັກ', 'Home', 'หน้าหลัก'],
    ['courses', BookOpen, 'ຮຽນ', 'Learn', 'เรียน'],
    ['words', BookA, 'ຄຳສັບ', 'Words', 'คำศัพท์'],
    ['library', Timer, 'ສອບ', 'Tests', 'สอบ'],
    ['history', BookMarked, 'ຜົນ', 'Progress', 'ผลเรียน'],
  ]
  const nav = (
    <View nativeID="folio-navigation" style={{ gap: 2 }}>
      {navigation.map(([key, Icon, lo, en]) => {
        const active = selected === key
        return (
          <React.Fragment key={key}>
            {sections[key] && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10,
                marginHorizontal: 10, marginTop: wide ? 6 : 12, marginBottom: 3 }}>
                <Txt bold size="caption" color={p.dim}>{sections[key]}</Txt>
                <View style={{ flex: 1, height: 1, backgroundColor: p.line }} />
              </View>
            )}
            <Pressable accessibilityRole="button" accessibilityState={{ selected: active }}
              aria-current={active ? 'page' : undefined} onPress={() => go(key)}
              style={({ pressed, hovered }) => ({
                flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10,
                minHeight: wide ? 36 : 44, paddingVertical: 6, borderRadius: 12,
                backgroundColor: active ? p.brand : pressed || hovered ? p.tint : 'transparent',
              })}>
              <Icon size={19} color={active ? p.card : p.brand} />
              <Txt size={wide ? 'label' : 'body'} style={{ flex: 1 }} bold={active} color={active ? p.card : p.ink}>
                {t(lo, en)}
              </Txt>
              {active && <ChevronRight size={16} color={p.card} />}
            </Pressable>
          </React.Fragment>
        )
      })}
    </View>
  )
  const logo = (
    <View
      className="flex-row items-center gap-2"
    >
      <View className="rounded-lg bg-iris p-1.5">
        <BookOpen size={19} strokeWidth={2.4} color="#fff2a9" />
      </View>
      <Txt bold size={20} style={{ letterSpacing: -0.8 }}>
        Folio
      </Txt>
    </View>
  )
  return (
    <MotionProvider>
      <StudyContext.Provider value={ctx} key={practice.cloud?.user?.id || 'guest'}>
        <View
          style={{
            flex: 1, minHeight: 0,
            backgroundColor: p.page,
            paddingTop:
              Platform.OS === 'android' ? StatusBar.currentHeight : Platform.OS === 'ios' ? 50 : 0,
          }}
        >
          {!wide && (
            <Drawer open={menuOpen} onClose={closeMenu}>
                <SafeAreaView style={{ flex: 1, backgroundColor: p.card,
                  borderTopRightRadius: 22, borderBottomRightRadius: 22, overflow: 'hidden' }}>
                  <View
                    style={{ padding: 12, borderBottomWidth: 1, borderColor: p.line,
                      flexDirection: 'row', alignItems: 'center', gap: 12 }}
                  >
                    <View style={{ backgroundColor: p.brand, padding: 9, borderRadius: 12 }}>
                      <BookOpen size={22} color={p.card} />
                    </View>
                    <Txt bold size="section" style={{ flex: 1 }}>
                      {t('ເມນູ', 'Menu')}
                    </Txt>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t('ປິດເມນູ', 'Close menu')}
                      onPress={closeMenu}
                      style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: p.tint,
                        alignItems: 'center', justifyContent: 'center' }}
                    >
                      <X size={20} color={p.brand} />
                    </Pressable>
                  </View>
                  <ScrollView
                    style={{ flex: 1 }}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={{ padding: 10, paddingBottom: 20, gap: 2 }}
                  >
                    {nav}
                  </ScrollView>
                </SafeAreaView>
            </Drawer>
          )}
          <StatusBar barStyle={state.dark ? 'light-content' : 'dark-content'} />
          <View style={{ flex: 1, flexDirection: 'row', minHeight: 0 }}>
            {wide && (
              <View
                style={{
                  width: state.preferences.largeText ? 246 : 220,
                  borderRightWidth: 1,
                  borderColor: p.line,
                  backgroundColor: p.card,
                }}
                className="py-3 px-2.5 gap-2"
              >
                {logo}
                <ScrollView style={{ flex: 1, minHeight: 0 }}>
                  {nav}
                </ScrollView>
                <View className="gap-1 rounded-xl p-2.5" style={{ backgroundColor: p.tint }}>
                  <View className="flex-row items-center gap-1.5">
                    <ClipboardCheck color={p.brand} size={16} />
                    <Txt bold size="caption" style={{flexShrink:1}}>
                      {t('ບົດຮຽນທີ່ຈົບ', 'Lessons completed')}
                    </Txt>
                  </View>
                  <Bar value={completed} total={course.length} />
                  <Muted size="caption">
                    {completed} / {course.length}
                  </Muted>
                </View>
              </View>
            )}
            <View style={{ flex: 1, minWidth: 0, minHeight: 0 }}>
              <View
                className="flex-row flex-wrap items-center justify-between"
                style={{ backgroundColor: p.card, borderBottomWidth: 1, borderColor: p.line,
                  minHeight: 50, paddingHorizontal: ui.page.padding, paddingVertical: 4 }}
              >
                {wide ? (
                  <View className="flex-row items-center gap-2">
                    <BookOpen size={16} color={p.dim} />
                    <Muted>{t('ພາສາອັງກິດ', 'English')}</Muted>
                    <ChevronRight size={14} color={p.dim} />
                    <Txt bold>
                      {t(current[2], current[3])}
                    </Txt>
                  </View>
                ) : (
                  <View className="flex-row items-center gap-2">
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t('ເປີດເມນູ', 'Open menu')}
                      aria-expanded={menuOpen}
                      onPress={() => setMenuOpen(true)}
                      className="items-center justify-center"
                      style={({ pressed }) => ({
                        width: 44, height: 44, borderRadius: 14,
                        backgroundColor: pressed ? p.line : p.tint,
                      })}
                    >
                      <Menu size={22} color={p.brand} />
                    </Pressable>
                    {width >= 360 && !state.preferences.largeText && logo}
                  </View>
                )}
                <View className="flex-row items-center">
                  <View className="flex-row rounded-full" style={{ backgroundColor: p.page, padding: 2 }}>
                    {languages.map(([code, label, action]) => {
                      const active = lang === code
                      return <Pressable
                        key={code}
                        accessibilityRole="button"
                        accessibilityLabel={action}
                        accessibilityState={{ selected: active }}
                        aria-pressed={web ? active : undefined}
                        onPress={() => setLanguage(code)}
                        className="items-center justify-center rounded-full"
                        style={({ pressed, hovered }) => ({
                          minHeight: 36, minWidth: 40, paddingHorizontal: 6,
                          backgroundColor: active ? p.brand : pressed || hovered ? p.tint : 'transparent',
                        })}
                      >
                        <Txt bold size="label" color={active ? p.card : p.dim}>{label}</Txt>
                      </Pressable>
                    })}
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('ປ່ຽນໂໝດສີ', 'Change theme')}
                    onPress={theme}
                    className="items-center justify-center"
                    style={ui.iconButton}
                  >
                    <Reveal kind="pop" replay={state.dark}>
                      {state.dark ? <Sun size={19} color={p.ink} /> : <Moon size={19} color={p.ink} />}
                    </Reveal>
                  </Pressable>
                </View>
              </View>
              <ScrollView ref={scroll} scrollEventThrottle={60}
                onScroll={event=>remember({y:event.nativeEvent.contentOffset.y})}
                onContentSizeChange={()=>{ if (view.y && ['words','courses','grammar','path','library'].includes(page)) scroll.current?.scrollTo({y:view.y,animated:false}) }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets style={{ flex: 1 }}>
                <PageEntrance
                  style={{
                    alignSelf: 'center',
                    width: '100%',
                    ...ui.page,
                  }}
                  key={route + (practice.saving.generation || 0)}
                >
                  <UpdateNotice />
                  <SaveInfo />
                  {(practice.cloudError || practice.cloud?.error) && <Txt accessibilityRole="alert">{t('ເຊື່ອມຕໍ່ບັນຊີບໍ່ໄດ້', 'Account unavailable. Using guest data.', 'เชื่อมบัญชีไม่ได้ กำลังใช้ข้อมูลผู้เยี่ยมชม')}</Txt>}
                  {practice.cloud?.status === 'error' && <Btn onPress={practice.cloud.queue.flush}>{t('ຊິງບໍ່ສຳເລັດ ລອງໃໝ່','Cloud sync failed. Retry or restore from My progress.','ซิงก์ไม่ได้ ลองใหม่หรือกู้คืนที่ผลการเรียน')}</Btn>}
                  {state.storageIssue && (
                    <View style={{ backgroundColor: p.tint, ...ui.card, gap: 8 }}>
                      <Txt accessibilityRole="alert">{t('ບັນທຶກບໍ່ໄດ້. ກວດພື້ນທີ່ ແລະ ແຖບອື່ນ. ສຳຮອງຂໍ້ມູນກ່ອນປິດໜ້າ.', 'Storage error. Check free space and other tabs. Export a backup before leaving.')}</Txt>
                      {!!practice.blocked.size && <Muted>{t('ອ່ານບໍ່ໄດ້ ແລະ ຈະບໍ່ຂຽນທັບ', 'Unreadable data kept untouched and excluded from backup') + ' · ' + [...practice.blocked].join(', ')}</Muted>}
                      {!!practice.dirty.size && <Btn onPress={() => { practice.retry(); refresh() }}>{t('ລອງບັນທຶກອີກຄັ້ງ', 'Retry saving')}</Btn>}
                      {web && page !== 'history' && <Btn onPress={() => go('history')}>{t('ສຳຮອງຂໍ້ມູນ', 'Data & Backup')}</Btn>}
                    </View>
                  )}
                  {page === 'mission' ? <Mission/> : page === 'lesson' ? (
                    <Lesson id={id} />
                  ) : page === 'placement' ? (
                    <Placement mode={id} />
                  ) : page === 'notes' ? (
                    <Notes id={id} scrollToTop={() => scroll.current?.scrollTo({ y: 0, animated: false })} />
                  ) : ['grammar', 'courses', 'path'].includes(page) ? (
                    <Directory page={page} id={id} />
                  ) : page === 'cards' ? (
                    <Flashcards id={id} />
                  ) : page === 'words' ? (
                    <Words mode={id} scrollToTop={() => scroll.current?.scrollTo({ y: 0, animated: false })} />
                  ) : page === 'library' ? (
                    <TestLibrary />
                  ) : page === 'exam' ? (
                    <Exam />
                  ) : page === 'history' || page === 'result' ? (
                    <Journal id={id} />
                  ) : page === 'mistakes' ? (
                    <Mistakes />
                  ) : page === 'build' ? (
                    <SentenceBuilder />
                  ) : page === 'listen' ? (
                    <Listening id={id} />
                  ) : page === 'speak' ? (
                    <Speaking id={id} />
                  ) : page === 'studio' ? (
                    <Author scrollToTop={() => scroll.current?.scrollTo({ y: 0, animated: false })} />
                  ) : (
                    <Dashboard />
                  )}
                </PageEntrance>
              </ScrollView>
              {!wide && <MobileTabs tabs={tabs} selected={selected} />}
            </View>
          </View>
        </View>
      </StudyContext.Provider>
    </MotionProvider>
  )
}
