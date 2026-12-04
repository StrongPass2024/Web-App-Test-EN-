<script setup>
import { ref, computed, provide, watchEffect, onMounted, onUnmounted } from 'vue'
import { AudioLines, LayoutGrid, Mic, ListChecks, BookMarked, GraduationCap, Languages, Sun, Moon, BookOpen, ChevronRight } from 'lucide-vue-next'
import { createPractice } from './practice.js'
import Library from './Library.vue'
import Exam from './Exam.vue'
import Reports from './Reports.vue'
import Studio from './Studio.vue'
import SpeakingRoom from './SpeakingRoom.vue'
import Guide from './Guide.vue'
import Lesson from './Lesson.vue'
let storage
try { storage = window.localStorage } catch { /* Unavailable storage is handled by the practice store. */ }
const practice = createPractice(storage)
const { state, t, save, checkDeadline } = practice
const route = ref(location.hash.slice(1))
const page = computed(() => route.value.split('/')[0] || 'learn')
const resultId = computed(() => route.value.split('/')[1])
const now = ref(Date.now())
const nav = computed(() => [
  ['learn', LayoutGrid, t('ໜ້າການຮຽນ','My learning')],
  ['speak', Mic, t('ຝຶກເວົ້າ','Speaking room')],
  ['library', ListChecks, t('ຝຶກສອບ','Practice')],
  ['history', BookMarked, t('ປຶ້ມບັນທຶກ','Journal')],
  ['studio', GraduationCap, t('ຫ້ອງຄູ','Teacher studio')]
])
const section = computed(() => ({ result: 'history', exam: 'library', path: 'learn', lesson: 'learn' })[page.value] || page.value)
function go(to) { location.hash = to }
function expire() {
  const id = checkDeadline()
  if (id) go('result/' + id)
  return Boolean(id)
}
function tick() { now.value = Date.now(); expire() }
function changePage() { route.value = location.hash.slice(1); window.scrollTo(0, 0); tick() }
function visibility() {
  if (expire()) return
  const a = state.session.active
  if (document.hidden && page.value === 'exam' && a?.set.log) { a.exits++; save('session') }
}
function language() { state.lang = state.lang === 'lo' ? 'en' : 'lo'; save('lang') }
function theme() { state.dark = !state.dark; save('dark') }
watchEffect(() => {
  document.documentElement.lang = state.lang
  document.documentElement.classList.toggle('dark', state.dark)
  document.title = 'Folio · ' + t('ຝຶກພາສາອັງກິດ','English practice')
})
provide('practice', { ...practice, go, expire, now })
let timer
onMounted(() => {
  window.addEventListener('hashchange', changePage)
  document.addEventListener('visibilitychange', visibility)
  tick()
  timer = setInterval(tick, 500)
})
onUnmounted(() => {
  clearInterval(timer)
  window.removeEventListener('hashchange', changePage)
  document.removeEventListener('visibilitychange', visibility)
})
</script>
<template>
  <aside class="rail">
    <a class="wordmark" href="#learn" aria-label="Folio"><span class="logo-tile"><AudioLines :size="23"/></span>folio<span class="logo-dot">.</span></a>
    <nav class="rail-nav" :aria-label="t('ເມນູຫຼັກ','Main navigation')">
      <a v-for="[key, icon, label] in nav" :key="key" :href="'#'+key" :aria-current="section===key ? 'page' : undefined"><component :is="icon" :size="19"/><span>{{ label }}</span></a>
    </nav>
    <div class="rail-course"><span class="course-icon"><BookOpen :size="19"/></span><div><strong>English</strong><small>{{t('ຫຼັກສູດຂອງຂ້ອຍ','My course')}}</small></div></div>
  </aside>
  <div class="desk"><header class="desk-bar">
    <div class="desk-crumb"><BookOpen :size="16"/> English <ChevronRight :size="13"/> <strong>{{nav.find(item=>item[0]===section)?.[2] || nav[0][2]}}</strong></div>
    <div class="tools"><button @click="language" :aria-label="t('Switch to English','ປ່ຽນເປັນພາສາລາວ')"><Languages :size="16"/>{{ t('EN','ລາວ') }}</button><button class="icon-button" @click="theme" :aria-label="t('ສະຫຼັບໂໝດສີ','Toggle theme')" :aria-pressed="state.dark"><component :is="state.dark ? Sun : Moon" :size="17"/></button></div>
  </header>
  <main class="workspace"><p v-if="state.storageIssue" role="status" class="panel">{{ t('ບຣາວເຊີບັນທຶກຂໍ້ມູນບໍ່ໄດ້.','Storage unavailable. This session is in memory only.') }}</p>
    <SpeakingRoom v-if="page==='speak'" :key="route" :lesson-id="resultId"/><Studio v-else-if="page==='studio'"/><Exam v-else-if="page==='exam'"/>
    <Reports v-else-if="page==='result' || page==='history'" :key="route" :page="page" :id="resultId"/>
    <Library v-else-if="page==='library'"/>
    <Lesson v-else-if="page==='lesson'" :key="route" :id="resultId"/>
    <Guide v-else :track-id="page==='path' ? resultId : ''"/>
  </main></div>
</template>
