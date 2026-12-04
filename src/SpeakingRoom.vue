<script setup>
import { computed, inject, ref, watch } from 'vue'
import { ArrowLeft, Headphones } from 'lucide-vue-next'
import VoicePractice from './VoicePractice.vue'
import { lessons } from './lessons.js'
const props = defineProps({lessonId: String, embedded: Boolean})
const { t } = inject('practice')
const selected = ref(lessons.find(l => l.id === props.lessonId)?.id || lessons[0].id)
const lesson = computed(() => lessons.find(l => l.id === selected.value))
const index = ref(0)
watch(selected, () => { index.value = 0 }, {flush:'sync'})
</script>
<template>
  <div class="voice-room">
    <template v-if="!embedded"><a class="breadcrumb" href="#learn"><ArrowLeft :size="16"/>{{t('ໜ້າການຮຽນ','My learning')}}</a>
      <div class="dashboard-heading"><div><h1>{{t('ຫ້ອງຝຶກເວົ້າ','Speaking room')}}</h1><p>{{t('ຟັງຕົວຢ່າງ ອັດສຽງ ແລ້ວຟັງທຽບຈັງຫວະຄຳ.','Listen to the model, record your turn and compare the rhythm.')}}</p></div></div>
      <label class="lesson-select">{{t('ເລືອກບົດຮຽນ','Choose a lesson')}}<select v-model="selected"><option v-for="l in lessons" :key="l.id" :value="l.id">{{t(...l.title)}}</option></select></label></template>
    <section class="voice-card"><div class="voice-head"><span><Headphones :size="18"/>{{t('ຝຶກອອກສຽງ','Pronunciation practice')}}</span><strong>{{index+1}} / {{lesson.examples.length}}</strong></div>
      <VoicePractice :key="selected+'/'+index" :example="lesson.examples[index]"/>
      <div class="phrase-nav"><button :disabled="index===0" @click="index--">{{t('ກ່ອນໜ້າ','Previous')}}</button><button :disabled="index===lesson.examples.length-1" @click="index++">{{t('ປະໂຫຍກຕໍ່ໄປ','Next phrase')}}</button></div>
    </section>
  </div>
</template>
