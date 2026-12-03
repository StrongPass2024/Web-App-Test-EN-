<script setup>
import { ref, computed, provide, watchEffect, onMounted, onUnmounted } from 'vue'
import { Compass, Map, ListChecks, BookMarked, GraduationCap, Languages, Sun, Moon } from 'lucide-vue-next'
import { createPractice } from './practice.js'
import Library from './Library.vue'
import Exam from './Exam.vue'
import Reports from './Reports.vue'
import Studio from './Studio.vue'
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
  ['learn', Map, t('ບົດຮຽນ','Field guide')],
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
  <header class="mast"><div class="shell mast-inner">
    <a class="brand" href="#learn" aria-label="Folio"><span class="brand-mark"><Compass :size="27" /></span><span>Folio<span class="brand-period">.</span></span></a>
    <nav :aria-label="t('ເມນູຫຼັກ','Main navigation')"><a v-for="[key, icon, label] in nav" :key="key" :href="'#'+key" :aria-current="section===key ? 'page' : undefined"><component :is="icon" :size="17"/>{{ label }}</a></nav>
    <div class="tools"><button class="lang-button" @click="language" :aria-label="t('Switch to English','ປ່ຽນເປັນພາສາລາວ')"><Languages :size="17"/>{{ t('EN','ລາວ') }}</button><button class="icon-button" @click="theme" :aria-label="t('ສະຫຼັບໂໝດສີ','Toggle theme')" :aria-pressed="state.dark"><component :is="state.dark ? Sun : Moon" :size="18"/></button></div>
  </div></header>
  <main class="shell"><p v-if="state.storageIssue" role="status" class="panel">{{ t('ບຣາວເຊີບັນທຶກຂໍ້ມູນບໍ່ໄດ້.','Storage unavailable. This session is in memory only.') }}</p>
    <Studio v-if="page==='studio'"/><Exam v-else-if="page==='exam'"/>
    <Reports v-else-if="page==='result' || page==='history'" :key="route" :page="page" :id="resultId"/>
    <Library v-else-if="page==='library'"/>
    <Lesson v-else-if="page==='lesson'" :key="route" :id="resultId"/>
    <Guide v-else :track-id="page==='path' ? resultId : ''"/>
  </main>
</template>
