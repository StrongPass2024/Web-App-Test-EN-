<script setup>
import { computed, inject, ref, onMounted } from 'vue'
import { BookOpen, Clock3, Map, Stamp, RotateCcw, Lightbulb, ChevronDown, Mail } from 'lucide-vue-next'
import PhraseCards from './PhraseCards.vue'
import { lessons } from './lessons.js'
import { paths } from './paths.js'
const props = defineProps({ id: String })
const { state, t, save } = inject('practice')
const lesson = lessons.find(item => item.id === props.id)
const path = paths.find(item => item.id === lesson?.track)
const initial = state.learning[props.id]
const stage = ref(initial?.stage || 'read')
const index = ref(initial?.index || 0)
const choice = ref(null)
const showCards = ref(false)
const earnedStamp = ref(false)
const question = computed(() => lesson?.checks[index.value])
const correct = computed(() => choice.value !== null && choice.value === question.value?.answer)
const nextLesson = computed(() => lessons.slice(lessons.indexOf(lesson)+1).find(item => !state.learning[item.id]?.completed))
function persist() {
  state.learning[lesson.id] = { stage: stage.value, index: index.value, completed: Boolean(state.learning[lesson.id]?.completed || stage.value === 'done') }
  save('learning')
}
function practice() { stage.value='quiz'; index.value=0; choice.value=null; persist() }
function advance() {
  if (!correct.value) return
  if (index.value + 1 < lesson.checks.length) index.value++
  else {
    earnedStamp.value = true
    stage.value = 'done'
  }
  choice.value=null
  persist()
}
function reread() { stage.value='read'; index.value=0; choice.value=null; persist() }
onMounted(() => { if (lesson && !initial) persist() })
</script>
<template>
  <template v-if="lesson">
    <a class="breadcrumb" :href="'#path/'+path.id"><Map :size="16"/>{{t(...path.title)}}</a>
    <article class="lesson-sheet" :data-path="path.id">
      <header class="lesson-heading"><span class="path-meta"><BookOpen :size="16"/>{{lesson.level}} <i/> <Clock3 :size="15"/>{{lesson.minutes}} {{t('ນາທີ','min')}}</span><h1>{{t(...lesson.title)}}</h1></header>
      <div class="lesson-content">
        <template v-if="stage==='read'">
          <p class="lesson-intro">{{t(...lesson.intro)}}</p>
          <div class="between example-heading"><h2>{{t('ຕົວຢ່າງ','Examples')}}</h2><button aria-haspopup="dialog" @click="showCards=true"><Mail :size="16"/>{{t('ຝຶກດ້ວຍໂປສກາດ','Practise with postcards')}}</button></div>
          <details v-for="example in lesson.examples" :key="example.text" class="example"><summary><span lang="en">{{example.text}}</span><ChevronDown :size="18"/></summary><p><Lightbulb :size="17"/>{{t(...example.note)}}</p></details>
          <button class="primary" @click="practice"><BookOpen :size="17"/>{{t('ລອງເຮັດແບບຝຶກ','Try the exercises')}}</button>
        </template>
        <template v-else-if="stage==='quiz'">
          <p class="kicker">{{t('ແບບຝຶກ','Exercise')}} {{index+1}} / {{lesson.checks.length}}</p><progress :value="index" :max="lesson.checks.length" :aria-label="t('ແບບຝຶກທີ່ເຮັດຈົບ','Exercises completed')"></progress>
          <h2 :key="question.prompt" class="exercise-prompt" lang="en">{{question.prompt}}</h2><div class="lesson-choices"><button v-for="(option,n) in question.options" :key="option" :aria-pressed="choice===n" :disabled="correct" :class="{chosen:choice===n}" @click="choice=n"><span>{{String.fromCharCode(65+n)}}</span>{{option}}</button></div>
          <div aria-live="polite"><p v-if="choice!==null" class="feedback" :class="{success:correct}"><strong>{{correct ? t('ຖືກຕ້ອງ!','Correct!') : t('ລອງເລືອກອີກຄັ້ງ','Try another answer.')}}</strong> {{t(...question.why)}}</p></div>
          <div class="actions"><button v-if="correct" class="primary" @click="advance">{{index+1===lesson.checks.length ? t('ຈົບບົດຮຽນ','Finish lesson') : t('ຂໍ້ຕໍ່ໄປ','Next exercise')}}</button><button @click="reread">{{t('ອ່ານບົດຮຽນຄືນ','Read lesson again')}}</button></div>
        </template>
        <section v-else class="stamp-award"><span class="stamp-seal"><Stamp :size="40"/><template v-if="earnedStamp"><i v-for="n in 8" :key="n" class="stamp-spark" aria-hidden="true" :style="{ '--angle': (n * 45) + 'deg' }"></i></template></span><h2>{{t('ຮຽນຈົບແລ້ວ!','Lesson complete!')}}</h2><p>{{t('ເພີ່ມຕາປະທັບໃນປຶ້ມບັນທຶກແລ້ວ.','You earned a stamp in your learning journal.')}}</p><div class="actions"><a v-if="nextLesson" class="btn primary" :href="'#lesson/'+nextLesson.id">{{t('ບົດຮຽນຕໍ່ໄປ','Next lesson')}}</a><a class="btn" href="#history">{{t('ເບິ່ງປຶ້ມບັນທຶກ','View journal')}}</a><button @click="reread"><RotateCcw :size="15"/>{{t('ທົບທວນ','Review')}}</button></div></section>
      </div>
    </article>
    <PhraseCards v-if="showCards" :lesson="lesson" @close="showCards=false"/>
  </template>
  <div v-else class="panel empty"><h1>{{t('ບໍ່ພົບບົດຮຽນ','Lesson unavailable')}}</h1><a class="btn" href="#learn">{{t('ກັບໄປເບິ່ງບົດຮຽນ','Browse lessons')}}</a></div>
</template>
