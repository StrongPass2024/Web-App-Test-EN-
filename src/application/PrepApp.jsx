import {Mission} from '../features/study/PracticeTools'
import SaveInfo from '../features/account/SaveInfo'
import { UpdateNotice } from './Offline'
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  AppState,
  BackHandler,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  View,
  useWindowDimensions,
} from 'react-native'
import { useFonts } from 'expo-font'
import { randomUUID } from 'expo-crypto'
import {
  BookOpen,
  BookMarked,
  BookA,
  Grid2X2,
  Menu,
  Moon,
  Sun,
  Timer,
} from 'lucide-react-native'
import { Drawer, MotionProvider, PageEntrance, Reveal } from '../components/Motion'
import { MobileTabs } from './MobileNavigation'
import Sidebar, { HeaderSearch, navigation } from './Sidebar'
import '../../global.css'
import { createPractice } from '../core/practice'
import { connect } from '../core/connect'
import { course } from '../content/curriculum'
import { deviceStore, initialRoute, pushRoute, listenRoute } from '../core/deviceStore'
import { StudyContext, getMetrics, Txt, Muted, Btn, light, night } from '../components/ui'
import { Dashboard, Directory, Lesson, Flashcards } from '../features/study/Study'
import { TestLibrary, Exam, Journal, Mistakes } from '../features/exams/Tests'
import Placement from '../features/placement/Placement'
import Speaking from '../features/audio/Speaking'
import Listening from '../features/audio/Listening'
import Words from '../features/words/Words'
import SentenceBuilder from '../features/study/SentenceBuilder'
import DailyReview from '../features/study/DailyReview'
import Author from '../features/teacher/Author'
import Notes from '../features/notes/Notes'
import About from './About'
const languages = [
  ['lo', 'ລາວ', 'ປ່ຽນເປັນພາສາລາວ'],
  ['en', 'EN', 'Switch to English'],
  ['th', 'ไทย', 'เปลี่ยนเป็นภาษาไทย'],
]
export default function PrepApp() {
  const [practice, setPractice] = useState(null),
    [, redraw] = useState(0),
    [route, setRoute] = useState(initialRoute)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuSearch = useRef(null)
  const [slowListening, setSlowListening] = useState(false)
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const refresh = useCallback(() => redraw((v) => v + 1), [])
  const web = Platform.OS === 'web',
    stack = useRef([]),
    scroll = useRef(null)
  const view = practice ? (practice.views ??= new Map()).get(route) || {} : {}
  if (practice) practice.views.set(route,view)
  const remember = data => Object.assign(view,data)
  const [fonts, error] = useFonts(web ? {} : {
    Folio: require('../../fonts/PhetsarathOT-Regular.ttf'),
    FolioBold: require('../../fonts/PhetsarathOT-Bold.ttf'),
  })
  const { width } = useWindowDimensions()
  const wide = width >= 990
  useEffect(() => {
    if (wide) closeMenu()
  }, [wide, closeMenu])
  const go = useCallback(
    (to) => {
      closeMenu()
      if (web && document.activeElement?.closest('#folio-navigation') &&
        (to === route || !document.activeElement.matches(':focus-visible'))) document.activeElement.blur()
      if (!web && to !== route) stack.current.push(route)
      pushRoute(to)
      setRoute(to)
    },
    [route, web, closeMenu],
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
    closeMenu()
    const restore = /^(words|courses|grammar|path|library)(\/|$)/.test(route)
    scroll.current?.scrollTo({ y: restore ? view.y || 0 : 0, animated: false })
    if (web) {
      window.scrollTo(0, 0)
      const heading = document.querySelector('#root [role="heading"]')
      if (heading && document.activeElement?.matches('button, [role="button"]')) {
        heading.tabIndex = -1
        heading.focus({ preventScroll: true })
      }
    }
  }, [route, web, closeMenu])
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
    function expire(showResult = true) {
      const id = practice.checkDeadline()
      if (id) {
        if (showResult) go('result/' + id)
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
    // Record tests that expired while the site was closed without leaving Home.
    expire(!web || route !== 'learn')
    return () => {
      clearInterval(tick)
      changed.remove()
    }
  }, [practice, route, go, refresh, web])
  const dark = practice?.state.dark
  // Render previous defaults as Lavender without rewriting a saved preference or backup.
  const savedAccent = practice?.state.preferences.accent
  const accent = savedAccent === 'teal' || savedAccent === 'indigo' ? savedAccent : 'lavender'
  useLayoutEffect(() => {
    if (!web || dark === undefined) return
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.documentElement.dataset.accent = accent
    const color = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()
    document.querySelectorAll('meta[name="theme-color"]').forEach(meta => { meta.content = color })
  }, [web, dark, accent])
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
    [page, id, mode, part] = route.split('/')
  const selected =
    {
      placement: 'learn',
      review: 'learn',
      path: id === 'reading' ? 'path/reading' : 'courses',
      lesson: ({ grammar: 'grammar', reading: 'path/reading' })[course.find(l => l.id === id)?.track] || 'courses',
      exam: 'library',
      result: 'history',
    }[page] || page
  const current = navigation.find(item => item.key === selected) || navigation[0]
  const SectionIcon = current.icon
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
    slowListening, setSlowListening, accent,
  }
  const theme = () => {
    state.dark = !state.dark
    save('dark')
  }
  const tabs = [
    ['learn', Grid2X2, 'ໜ້າຫຼັກ', 'Home', 'หน้าหลัก'],
    ['courses', BookOpen, 'ຮຽນ', 'Learn', 'เรียน'],
    ['words', BookA, 'ຄຳສັບ', 'Words', 'คำศัพท์'],
    ['library', Timer, 'ສອບ', 'Tests', 'สอบ'],
    ['history', BookMarked, 'ຜົນ', 'Progress', 'ผลเรียน'],
  ]
  const logo = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Image accessible={false} source={web ? { uri: './folio-192.png' } : require('../../public/folio-192.png')}
        style={{ width: 32, height: 32, borderRadius: 9 }} />
      <Txt bold size={21} accessibilityLabel="Folio" style={{ fontWeight: '800', letterSpacing: -0.8 }}>
        Fo<Text style={{ color: p.accent }}>lio</Text>
      </Txt>
    </View>
  )
  const sidebar = (
    <Sidebar selected={selected} searchRef={menuSearch} logo={logo} onClose={closeMenu} />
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
              {sidebar}
            </Drawer>
          )}
          <StatusBar barStyle={state.dark ? 'light-content' : 'dark-content'} />
          <View style={{ flex: 1, flexDirection: 'row', minHeight: 0 }}>
            {wide && sidebar}
            <View style={{ flex: 1, minWidth: 0, minHeight: 0 }}>
              <View
                className="flex-row flex-wrap items-center justify-between"
                style={{ zIndex: 1, backgroundColor: p.card, borderBottomWidth: 1, borderColor: p.line,
                  minHeight: 50, paddingHorizontal: ui.page.padding, paddingVertical: 4 }}
              >
                {wide ? (
                  <View className="flex-row items-center gap-2">
                    <SectionIcon size={18} color={p.brand} />
                    <Txt bold>
                      {t(...current.label)}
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
                        width: 44, height: 44, borderRadius: ui.controlRadius,
                        backgroundColor: pressed ? p.line : p.tint,
                      })}
                    >
                      <Menu size={22} color={p.brand} />
                    </Pressable>
                    {width >= 375 && !state.preferences.largeText && logo}
                  </View>
                )}
                <View className="flex-row items-center">
                  <HeaderSearch key={route} drawerSearch={menuOpen ? menuSearch : null} />
                  <View className="flex-row rounded-full" style={{ backgroundColor: p.input, padding: 2 }}>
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
                          backgroundColor: active ? p.action : pressed || hovered ? p.hover : 'transparent',
                        })}
                      >
                        <Txt bold size="label" color={active ? p.onAccent : p.dim}>{label}</Txt>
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
                  {page === 'about' ? <About section={id} /> : page === 'mission' ? <Mission/> : page === 'lesson' ? (
                    <Lesson id={id} />
                  ) : page === 'placement' ? (
                    <Placement mode={id} />
                  ) : page === 'review' ? (
                    <DailyReview scrollToTop={() => scroll.current?.scrollTo({ y: 0, animated: false })} />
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
                    <Listening id={id} mode={mode} part={part} />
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
