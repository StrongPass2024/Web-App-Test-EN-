import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  AppState,
  BackHandler,
  Modal,
  SafeAreaView,
  StyleSheet,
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
  Languages,
  Layers,
  Menu,
  X,
  Moon,
  NotebookPen,
  NotebookTabs,
  Sun,
  Timer,
} from 'lucide-react-native'
import { MotionProvider, Reveal } from './Motion'
import '../global.css'
import { createPractice } from './practice'
import { course } from './curriculum'
import { deviceStore, initialRoute, pushRoute, listenRoute } from './deviceStore'
import { StudyContext, Txt, Muted, Bar, light, night } from './ui'
import { Dashboard, Directory, Lesson, Flashcards } from './Study'
import { TestLibrary, Exam, Journal, Mistakes } from './Tests'
import Placement from './Placement'
import Speaking from './Speaking'
import Listening from './Listening'
import Words from './Words'
import SentenceBuilder from './SentenceBuilder'
import Author from './Author'
import Notes from './Notes'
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
  ['speak', Headphones, 'ຝຶກເວົ້າ', 'Speaking studio'],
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
  const [fonts, error] = useFonts({
    Folio: require('../fonts/PhetsarathOT-Regular.ttf'),
    FolioBold: require('../fonts/PhetsarathOT-Bold.ttf'),
  })
  const wide = useWindowDimensions().width >= 990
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
        }
      })
    return () => {
      live = false
    }
  }, [refresh])
  useEffect(() => listenRoute(setRoute), [])
  useEffect(() => {
    setMenuOpen(false)
    scroll.current?.scrollTo({ y: 0, animated: false })
    if (web) window.scrollTo(0, 0)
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
      document.title = 'Folio · ' + (lang === 'en' ? 'Exam prep' : 'ຝຶກກ່ອນສອບ')
    }
  }, [web, lang])
  if (!practice || (!fonts && !error)) return <View className="flex-1 bg-cloud" />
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
    state.lang = value
    save('lang')
  }
  const ctx = {
    ...practice, p, go, refresh, save, setLanguage, persist: practice.save, completed, wide,
    slowListening, setSlowListening,
  }
  const theme = () => {
    state.dark = !state.dark
    save('dark')
  }
  const nav = navigation.map(([key, Icon, lo, en]) => (
    <Pressable
      key={key}
      accessibilityRole="button"
      accessibilityState={{ selected: selected === key }}
      onPress={() => go(key)}
      className="flex-row items-center gap-3 px-3 py-2.5 rounded-xl"
      style={({ pressed }) => ({
        minHeight: 44,
        backgroundColor: selected === key || pressed ? p.tint : 'transparent',
      })}
    >
      <Icon size={18} color={selected === key ? p.brand : p.dim} />
      <Txt size={14} bold={selected === key} color={selected === key ? p.brand : p.dim}>
        {t(lo, en)}
      </Txt>
    </Pressable>
  ))
  const logo = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Folio"
      onPress={() => go('learn')}
      className="flex-row items-center gap-2"
    >
      <View className="rounded-xl bg-iris p-2">
        <BookOpen size={22} strokeWidth={2.4} color="#fff2a9" />
      </View>
      <Txt bold size={27} style={{ letterSpacing: -1.7 }}>
        Folio
      </Txt>
    </Pressable>
  )
  return (
    <MotionProvider>
      <StudyContext.Provider value={ctx}>
        <View
          className="flex-1"
          style={{
            backgroundColor: p.page,
            paddingTop:
              Platform.OS === 'android' ? StatusBar.currentHeight : Platform.OS === 'ios' ? 50 : 0,
          }}
        >
          {!wide && menuOpen && (
            <Modal
              transparent
              visible
              animationType="none"
              onRequestClose={closeMenu}
              supportedOrientations={['portrait', 'landscape', 'landscape-left', 'landscape-right']}
            >
              <View style={{ flex: 1, backgroundColor: 'rgba(18,18,38,0.44)' }}>
                <Pressable
                  accessible={false}
                  focusable={false}
                  tabIndex={-1}
                  aria-hidden
                  importantForAccessibility="no-hide-descendants"
                  style={StyleSheet.absoluteFill}
                  onPress={closeMenu}
                />
                <SafeAreaView
                  style={{ flex: 1, width: '86%', maxWidth: 340, backgroundColor: p.card }}
                >
                  <View
                    style={{ padding: 16, borderBottomWidth: 1, borderColor: p.line }}
                    className="flex-row items-center justify-between"
                  >
                    <Txt bold size={20}>
                      {t('ເມນູ', 'Menu')}
                    </Txt>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t('ປິດເມນູ', 'Close menu')}
                      onPress={closeMenu}
                      className="items-center justify-center rounded-xl"
                      style={{ width: 44, height: 44, backgroundColor: p.tint }}
                    >
                      <X size={20} color={p.brand} />
                    </Pressable>
                  </View>
                  <ScrollView
                    style={{ flex: 1 }}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={{ padding: 12, paddingBottom: 28, gap: 4 }}
                  >
                    {nav}
                  </ScrollView>
                </SafeAreaView>
              </View>
            </Modal>
          )}
          <StatusBar barStyle={state.dark ? 'light-content' : 'dark-content'} />
          <View className="flex-1 flex-row">
            {wide && (
              <View
                style={{
                  width: 216,
                  borderRightWidth: 1,
                  borderColor: p.line,
                  backgroundColor: p.card,
                }}
                className="py-6 px-4 gap-6"
              >
                {logo}
                <ScrollView>
                  <View className="gap-1">{nav}</View>
                </ScrollView>
                <View className="gap-2 rounded-2xl p-4" style={{ backgroundColor: p.tint }}>
                  <ClipboardCheck color={p.brand} size={19} />
                  <Txt bold size={14}>
                    {t('ບົດຮຽນທີ່ຈົບ', 'Lessons completed')}
                  </Txt>
                  <Bar value={completed} total={course.length} />
                  <Muted size={12}>
                    {completed} / {course.length}
                  </Muted>
                </View>
              </View>
            )}
            <View className="flex-1 min-w-0">
              <View
                className="flex-row items-center justify-between px-5 py-3"
                style={{ backgroundColor: p.card, borderBottomWidth: 1, borderColor: p.line }}
              >
                {wide ? (
                  <View className="flex-row items-center gap-2">
                    <BookOpen size={16} color={p.dim} />
                    <Muted>{t('ພາສາອັງກິດ', 'English')}</Muted>
                    <ChevronRight size={14} color={p.dim} />
                    <Txt size={14} bold>
                      {t(current[2], current[3])}
                    </Txt>
                  </View>
                ) : (
                  <View className="flex-row items-center gap-2">
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t('ເປີດເມນູ', 'Open menu')}
                      accessibilityState={{ expanded: menuOpen }}
                      onPress={() => setMenuOpen(true)}
                      className="items-center justify-center rounded-xl"
                      style={({ pressed }) => ({
                        width: 44,
                        height: 44,
                        backgroundColor: pressed ? p.tint : p.page,
                      })}
                    >
                      <Menu size={22} color={p.ink} />
                    </Pressable>
                    {logo}
                  </View>
                )}
                <View className="flex-row gap-2">
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('Switch to English', 'ປ່ຽນເປັນພາສາລາວ')}
                    onPress={() => setLanguage(lang === 'lo' ? 'en' : 'lo')}
                    className="flex-row gap-1.5 items-center px-3 rounded-full"
                    style={{ backgroundColor: p.tint, minHeight: 38 }}
                  >
                    <Languages size={16} color={p.brand} />
                    <Txt bold size={13} color={p.brand}>
                      {t('EN', 'ລາວ')}
                    </Txt>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('ປ່ຽນໂໝດສີ', 'Change theme')}
                    onPress={theme}
                    className="items-center justify-center p-2"
                  >
                    {state.dark ? (
                      <Sun size={19} color={p.ink} />
                    ) : (
                      <Moon size={19} color={p.ink} />
                    )}
                  </Pressable>
                </View>
              </View>
              <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets style={{ flex: 1 }}>
                <Reveal
                  immediate={['studio', 'grammar', 'courses', 'library'].includes(page) || route === 'path/reading'}
                  style={{
                    alignSelf: 'center',
                    width: '100%',
                    maxWidth: 1330,
                    padding: wide ? 30 : 16,
                    paddingBottom: 60,
                    gap: 14,
                  }}
                  key={route}
                >
                  {state.storageIssue && (
                    <Muted>{t('ບັນທຶກລົງອຸປະກອນບໍ່ໄດ້', 'Device storage is unavailable.')}</Muted>
                  )}
                  {page === 'lesson' ? (
                    <Lesson id={id} />
                  ) : page === 'placement' ? (
                    <Placement />
                  ) : page === 'notes' ? (
                    <Notes id={id} scrollToTop={() => scroll.current?.scrollTo({ y: 0, animated: false })} />
                  ) : ['grammar', 'courses', 'path'].includes(page) ? (
                    <Directory page={page} id={id} />
                  ) : page === 'cards' ? (
                    <Flashcards id={id} />
                  ) : page === 'words' ? (
                    <Words />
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
                </Reveal>
              </ScrollView>
            </View>
          </View>
        </View>
      </StudyContext.Provider>
    </MotionProvider>
  )
}
