<script setup>
import { computed, inject, ref } from 'vue'
import { BookOpen, Map, Headphones, ArrowUpRight, Check, Play, Coffee, TrainFront, Feather, ListChecks, Layers, Mic, ArrowRight, Clock3, Disc3 } from 'lucide-vue-next'
import { lessons } from './lessons.js'
import { paths } from './paths.js'
import TapeArt from './TapeArt.vue'
import AtlasArt from './AtlasArt.vue'
import PhraseCards from './PhraseCards.vue'

const props = defineProps({ trackId: String })
const { state, t } = inject('practice')
const showCards = ref(false)
const path = computed(() => paths.find(item => item.id === props.trackId))
const icons = { everyday: Coffee, travel: TrainFront, stories: Feather }
const inPath = id => lessons.filter(lesson => lesson.track === id)
const done = id => Boolean(state.learning[id]?.completed)
const completed = id => inPath(id).filter(lesson => done(lesson.id)).length
const next = computed(() => lessons.find(lesson => state.learning[lesson.id] && !done(lesson.id)) || lessons.find(lesson => !done(lesson.id)) || lessons[0])
const finished = computed(() => lessons.filter(lesson => done(lesson.id)).length)
const anyStarted = computed(() => lessons.some(lesson => state.learning[lesson.id]))
</script>
<template>
  <template v-if="!path">
    <div class="dashboard-heading"><div><h1>{{t('ຫ້ອງຮຽນຂອງຂ້ອຍ','My learning studio')}}</h1><p>{{t('ມື້ນີ້ຢາກຝຶກຫຍັງ? ເລືອກບົດຮຽນ ຫຼື ລອງເວົ້າຕາມສຽງ.','Pick up a lesson or warm up with a little speaking practice.')}}</p></div><a class="collection-count" href="#history"><Disc3 :size="17"/> {{finished}} / {{lessons.length}} {{t('ຮຽນຈົບ','completed')}}</a></div>
    <section class="session-hero"><div class="session-copy"><span class="session-tag"><Headphones :size="15"/>{{t('ບົດຮຽນຂອງເຈົ້າ','Your lesson')}}</span>
      <h2 lang="en">{{next.title[1]}}</h2><p>{{t(...next.intro)}}</p>
      <div class="session-actions"><a class="btn play-lesson" :href="'#lesson/'+next.id"><Play :size="16" fill="currentColor"/>{{anyStarted ? t('ຮຽນຕໍ່','Continue learning') : t('ເລີ່ມຮຽນ','Start lesson')}}</a><span><Clock3 :size="14"/> {{next.minutes}} {{t('ນາທີ','min')}} · {{next.level}}</span></div>
    </div><TapeArt/></section>
    <div v-if="state.session.active" class="resume-strip"><span><ListChecks :size="19"/>{{t('ມີການສອບທີ່ຄ້າງຢູ່','You have a test in progress')}}</span><a class="text-link" href="#exam">{{t('ເຮັດຂໍ້ສອບຕໍ່','Resume test')}}</a></div>
    <section class="quick-tools"><a :href="'#speak/'+next.id"><span class="quick-icon peach"><Mic/></span><div><strong>{{t('ຫ້ອງຝຶກເວົ້າ','Speaking room')}}</strong><small>{{t('ຟັງສຽງ ແລ້ວຝຶກເວົ້າຕາມ','Listen, record and compare')}}</small></div><ArrowUpRight :size="17"/></a><button @click="showCards=true" aria-haspopup="dialog"><span class="quick-icon purple"><Layers/></span><div><strong>{{t('ບັດທົບທວນ','Phrase cards')}}</strong><small>{{t('ທົບທວນປະໂຫຍກທີ່ໄດ້ຮຽນ','Review phrases from your lessons')}}</small></div><ArrowUpRight :size="17"/></button></section>
    <section class="path-section"><div class="section-head"><h2>{{t('ເສັ້ນທາງການຮຽນ','Learning paths')}}</h2><span class="muted">{{lessons.length}} {{t('ບົດຮຽນ','lessons')}}</span></div>
      <div class="path-grid"><a v-for="item in paths" :key="item.id" :href="'#path/'+item.id" class="path-card" :data-path="item.id">
        <div class="path-picture"><AtlasArt :variant="item.id"/></div><div class="path-body">
        <span class="path-meta"><component :is="icons[item.id]" :size="15"/>{{inPath(item.id).length}} {{t('ບົດຮຽນ','lessons')}}</span><h3>{{t(...item.title)}}</h3><p>{{t(...item.description)}}</p>
        <div class="path-progress"><progress :value="completed(item.id)" :max="inPath(item.id).length" :aria-label="t('ຮຽນຈົບ','Completed')"/><span>{{completed(item.id)}} / {{inPath(item.id).length}}</span><ArrowRight :size="15"/></div></div></a></div>
    </section>
    <PhraseCards v-if="showCards" @close="showCards=false"/>
  </template>
  <template v-else>
    <a class="breadcrumb" href="#learn"><Map :size="16"/>{{t('ເສັ້ນທາງການຮຽນ','Learning paths')}}</a>
    <section class="path-banner" :data-path="path.id"><div><span class="path-meta"><component :is="icons[path.id]" :size="18"/>{{inPath(path.id).length}} {{t('ບົດຮຽນ','lessons')}}</span><h1>{{t(...path.title)}}</h1><p>{{t(...path.description)}}</p></div><div class="banner-picture"><AtlasArt :variant="path.id"/></div></section>
    <section class="lesson-list"><a v-for="(lesson,index) in inPath(path.id)" :key="lesson.id" :href="'#lesson/'+lesson.id" class="lesson-row"><span class="lesson-num" :class="{finished:done(lesson.id)}"><Check v-if="done(lesson.id)" :size="20"/><template v-else>{{String(index+1).padStart(2,'0')}}</template></span><div><strong>{{t(...lesson.title)}}</strong><span class="meta">{{lesson.level}} · {{lesson.minutes}} {{t('ນາທີ','min')}} <template v-if="done(lesson.id)">· {{t('ຮຽນຈົບແລ້ວ','Completed')}}</template></span></div><Play :size="17"/></a></section>
  </template>
</template>
