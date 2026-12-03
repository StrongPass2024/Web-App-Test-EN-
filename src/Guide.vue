<script setup>
import { computed, inject, ref } from 'vue'
import { BookOpen, Map, Compass, Stamp, Check, Play, Coffee, TrainFront, Feather, ListChecks, Mail } from 'lucide-vue-next'
import { lessons } from './lessons.js'
import { paths } from './paths.js'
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
const anyStarted = computed(() => lessons.some(lesson => state.learning[lesson.id]))
</script>
<template>
  <template v-if="!path">
    <section class="atlas-hero">
      <div class="hero-copy">
        <span class="hero-meta"><Compass :size="17"/> {{ lessons.length }} {{ t('ບົດຮຽນ', 'lessons') }} <i/> {{ paths.length }} {{ t('ເສັ້ນທາງ', 'learning paths') }}</span>
        <h1>{{ t('ຄູ່ມືຝຶກ', 'Your English') }}<br><em>{{ t('ພາສາອັງກິດ', 'field guide.') }}</em></h1>
        <p>{{ t('ສຳຫຼວດພາສາອັງກິດຜ່ານບົດຮຽນສັ້ນໆ ຈາກຮ້ານກາເຟ ສູ່ການເດີນທາງ ແລະ ໂລກຂອງເລື່ອງເລົ່າ.', 'Explore English one short lesson at a time, from café conversations to journeys and stories.') }}</p>
        <a class="btn hero-cta" :href="'#lesson/'+next.id"><BookOpen :size="18"/>{{ anyStarted ? t('ກັບໄປຮຽນ','Return to lessons') : t('ເລີ່ມບົດຮຽນທຳອິດ','Start your first lesson') }}</a>
      </div>
      <div class="hero-landscape">
        <AtlasArt variant="hero"/>
        <button class="balloon-delivery" aria-haspopup="dialog" @click="showCards=true">
          <span class="air-balloon" aria-hidden="true"><i></i></span>
          <span class="delivery-label"><Mail :size="17"/>{{t('ເປີດໂປສກາດຝຶກພາສາ','Open phrase postcards')}}</span>
        </button>
      </div>
    </section>
    <div v-if="state.session.active" class="resume-strip"><span><ListChecks :size="19"/>{{t('ມີການສອບທີ່ຄ້າງຢູ່','You have a test in progress')}}</span><a class="text-link" href="#exam">{{t('ເຮັດຂໍ້ສອບຕໍ່','Resume test')}}</a></div>
    <section class="path-section">
      <div class="section-head"><h2>{{ t('ເສັ້ນທາງການຮຽນ','Learning paths') }}</h2><a class="journal-link" href="#history"><Stamp :size="17"/>{{ t('ປຶ້ມບັນທຶກຂອງຂ້ອຍ','My journal') }}</a></div>
      <div class="path-grid">
        <a v-for="item in paths" :key="item.id" :href="'#path/'+item.id" class="path-card" :data-path="item.id">
          <div class="path-picture"><AtlasArt :variant="item.id"/></div>
          <div class="path-body"><span class="path-meta"><component :is="icons[item.id]" :size="16"/> {{inPath(item.id).length}} {{ t('ບົດຮຽນ','lessons') }}</span>
            <h3>{{t(...item.title)}}</h3><p>{{t(...item.description)}}</p>
            <div class="path-progress"><progress :value="completed(item.id)" :max="inPath(item.id).length" :aria-label="t('ຮຽນຈົບ','Lessons completed')"></progress><span>{{completed(item.id)}} / {{inPath(item.id).length}}</span></div>
          </div>
        </a>
      </div>
    </section>
    <PhraseCards v-if="showCards" @close="showCards=false"/>
  </template>
  <template v-else>
    <a class="breadcrumb" href="#learn"><Map :size="16"/>{{t('ເສັ້ນທາງການຮຽນ','Learning paths')}}</a>
    <section class="path-banner" :data-path="path.id"><div><span class="path-meta"><component :is="icons[path.id]" :size="18"/>{{inPath(path.id).length}} {{t('ບົດຮຽນ','lessons')}}</span><h1>{{t(...path.title)}}</h1><p>{{t(...path.description)}}</p></div><div class="banner-picture"><AtlasArt :variant="path.id"/></div></section>
    <section class="lesson-list"><a v-for="(lesson,index) in inPath(path.id)" :key="lesson.id" :href="'#lesson/'+lesson.id" class="lesson-row"><span class="lesson-num" :class="{finished:done(lesson.id)}"><Check v-if="done(lesson.id)" :size="20"/><template v-else>{{String(index+1).padStart(2,'0')}}</template></span><div><strong>{{t(...lesson.title)}}</strong><span class="meta">{{lesson.level}} · {{lesson.minutes}} {{t('ນາທີ','min')}} <template v-if="done(lesson.id)">· {{t('ຮຽນຈົບແລ້ວ','Completed')}}</template></span></div><Play :size="17"/></a></section>
  </template>
</template>
