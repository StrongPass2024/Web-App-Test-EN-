<script setup>
import { computed, inject, ref } from 'vue'
import { LibraryBig, Clock3, ListChecks, Layers3, PencilLine, BookOpen, LayoutGrid, SlidersHorizontal, Play, ChevronRight } from 'lucide-vue-next'
import { levels, skills } from './practice.js'
import Modal from './Modal.vue'
const { state, t, title, skillName, attempts, begin, go, expire } = inject('practice')
const skill = ref(''), level = ref(''), selected = ref(null), shelf = ref(null)
const active = computed(() => state.session.active)
const icons = { Grammar: PencilLine, Vocabulary: Layers3, Reading: BookOpen, Mixed: LibraryBig }
const cards = computed(() => state.catalog.sets.filter(set => {
  const questions = state.catalog.questions.filter(q => set.ids.includes(q.id))
  return (!skill.value || questions.some(q => q.skill === skill.value)) && (!level.value || questions.some(q => q.level === level.value))
}))
function open(set) {
  if (expire()) return
  if (active.value?.set.id === set.id) go('exam')
  else selected.value = set
}
function start() { if (!expire() && begin(selected.value)) go('exam') }
function browse() { if (active.value) go('exam'); else shelf.value?.scrollIntoView({block:'start'}) }
</script>
<template>
  <section class="hero">
    <div class="hero-copy">
      <div class="eyebrow"><span class="short-rule"></span>{{ t('ຫ້ອງຝຶກພາສາອັງກິດ','English learning studio') }}</div>
      <h1>{{ t('ຝຶກພາສາອັງກິດ','English practice') }}<span class="hero-period">.</span></h1>
      <p>{{ active ? t('ເຈົ້າມີຂໍ້ສອບທີ່ເຮັດຄ້າງໄວ້. ກັບໄປເຮັດຕໍ່ຈາກຂໍ້ເດີມໄດ້ເລີຍ.','Your test is in progress. Pick up where you left off.') : t('ເລືອກທັກສະທີ່ຢາກຝຶກ ແລ້ວທົບທວນຄຳຕອບພ້ອມຄຳອະທິບາຍຫຼັງສອບ.','Choose a skill to practise, then review your answers with explanations after each test.') }}</p>
      <button class="hero-button" @click="browse"><component :is="active ? Play : LibraryBig" :size="17"/>{{ active ? t('ເຮັດຂໍ້ສອບຕໍ່','Resume test') : t('ເລືອກຊຸດຂໍ້ສອບ','Browse tests') }}</button>
    </div>
    <div class="still-life" aria-hidden="true"><div class="orbit"></div><span class="spark s-one">✦</span><span class="spark s-two">✧</span>
      <div class="book book-back"></div><div class="book notebook"><i class="elastic"></i><span class="book-type">Aa<span>.</span></span><span class="book-lines"></span><small>ENGLISH NOTES</small><i class="ribbon"></i></div><div class="pencil"></div>
    </div>
  </section>
  <section ref="shelf" class="shelf">
    <div class="shelf-heading"><div><h2>{{ t('ຊຸດຂໍ້ສອບ','Test library') }}</h2><p class="muted">{{ cards.length }} {{ t('ຊຸດຂໍ້ສອບ','practice sets') }}</p></div>
    <label class="level-filter"><SlidersHorizontal :size="17"/><select v-model="level" :aria-label="t('ລະດັບ','Level')"><option value="">{{ t('ທຸກລະດັບ','All levels') }}</option><option v-for="item in levels" :key="item">{{item}}</option></select></label></div>
    <div class="skill-tabs" role="group" :aria-label="t('ທັກສະ','Skill')"><button v-for="item in ['', ...skills.slice(0,3)]" :key="item" :aria-pressed="skill===item" @click="skill=item"><component :is="icons[item] || LayoutGrid" :size="16"/>{{item ? skillName(item) : t('ທຸກທັກສະ','All skills')}}</button></div>
    <div class="cards"><button v-for="set in cards" :key="set.id" class="test-card" :data-skill="set.skill" @click="open(set)">
      <span class="card-top"><span class="skill-icon"><component :is="icons[set.skill] || LibraryBig" :size="25"/></span><span class="level-tag">{{ set.level }}</span></span>
      <span class="card-skill">{{ skillName(set.skill) }}</span><strong>{{ title(set) }}</strong>
      <span class="card-bottom"><span><ListChecks :size="16"/>{{ set.ids.length }} {{ t('ຂໍ້','questions') }}</span><span><Clock3 :size="15"/>{{set.minutes}} {{ t('ນາທີ','min') }}</span><span class="open-icon"><Play v-if="active?.set.id===set.id" :size="14"/><ChevronRight v-else :size="17"/></span></span>
    </button></div>
    <div v-if="!cards.length" class="panel empty"><p>{{t('ບໍ່ພົບຊຸດຂໍ້ສອບ.','No tests match these filters.')}}</p><button @click="skill='';level=''">{{t('ລ້າງຕົວກອງ','Clear filters')}}</button></div>
  </section>
  <Modal v-if="selected" :title="active ? t('ມີຊຸດຂໍ້ສອບທີ່ເຮັດຄ້າງໄວ້','A test is in progress') : title(selected)" :close-label="t('ປິດ','Close')" @close="selected=null">
    <template v-if="active"><p>{{ title(active.set) }}</p><button class="primary" @click="go('exam')">{{t('ເຮັດຊຸດເດີມຕໍ່','Resume current test')}}</button></template>
    <template v-else><p>{{ selected.ids.length }} {{t('ຂໍ້','questions')}} · {{selected.minutes}} {{t('ນາທີ','min')}} · {{t('ເກນຜ່ານ','Pass mark')}} {{selected.pass}}%</p><p class="muted">{{t('ເວລາຈະເລີ່ມນັບເມື່ອກົດເລີ່ມສອບ. ຄຳຕອບຈະຖືກບັນທຶກໃນບຣາວເຊີນີ້.','The clock starts when you begin. Answers are saved in this browser.')}}</p>
    <p v-if="selected.log">{{t('ຊຸດນີ້ນັບຈຳນວນຄັ້ງທີ່ອອກຈາກແຖບສອບ.','This set counts tab exits.')}}</p><p v-if="selected.limit">{{t('ສອບແລ້ວ','Attempts used')}} {{attempts(selected.id)}} / {{selected.limit}}</p>
    <button v-if="!selected.limit || attempts(selected.id)<selected.limit" class="primary" @click="start"><Play :size="16"/>{{t('ເລີ່ມສອບ','Begin test')}}</button><p v-else>{{t('ສອບຄົບຈຳນວນຄັ້ງແລ້ວ','Attempt limit reached')}}</p></template>
  </Modal>
</template>
