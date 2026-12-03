<script setup>
import { computed, inject, ref } from 'vue'
import { ChartNoAxesColumnIncreasing, CircleCheck, CircleX, Stamp } from 'lucide-vue-next'
import { lessons } from './lessons.js'
import { skills } from './practice.js'
const props = defineProps({ page: String, id: String })
const { state, t, title, skillName, explanation } = inject('practice')
const stamps = computed(() => lessons.filter(lesson => state.learning[lesson.id]?.completed))
const wrongOnly = ref(false)
const result = computed(() => state.session.results.find(r => r.id === props.id))
const breakdown = computed(() => skills.map(skill => ({ skill, rows: result.value.rows.filter(row => row.q.skill === skill) })).filter(item => item.rows.length))
const review = computed(() => result.value.rows.map((row,i) => ({...row, number:i+1})).filter(row => !wrongOnly.value || !row.ok))
</script>
<template>
  <div class="page-heading"><h1>{{page==='history' ? t('ປຶ້ມບັນທຶກຂອງຂ້ອຍ','My journal') : t('ຜົນການສອບ','Test result')}}</h1><a class="btn" href="#library">{{t('ຊຸດຂໍ້ສອບ','Test library')}}</a></div>
  <template v-if="page==='history'">
    <section class="panel journal-panel"><div class="between"><h2><Stamp :size="24"/>{{t('ຕາປະທັບບົດຮຽນ','Lesson stamps')}}</h2><b>{{stamps.length}} / {{lessons.length}}</b></div>
      <progress :value="stamps.length" :max="lessons.length" :aria-label="t('ຮຽນຈົບ','Lessons completed')"></progress>
      <div v-if="stamps.length" class="stamp-grid"><a v-for="lesson in stamps" :key="lesson.id" :href="'#lesson/'+lesson.id" :data-path="lesson.track"><Stamp :size="22"/>{{t(...lesson.title)}}</a></div>
      <p v-else>{{t('ຮຽນໃຫ້ຈົບໜຶ່ງບົດເພື່ອຮັບຕາປະທັບທຳອິດ.','Finish a lesson to collect your first stamp.')}} <a class="text-link" href="#learn">{{t('ເລືອກບົດຮຽນ','Explore lessons')}}</a></p>
    </section>
    <h2 class="subheading">{{t('ຜົນສອບຂອງຂ້ອຍ','Test results')}}</h2><div v-if="!state.session.results.length" class="panel empty"><ChartNoAxesColumnIncreasing :size="34"/><p>{{t('ຜົນສອບຈະປາກົດຢູ່ນີ້ຫຼັງຈາກສົ່ງຄຳຕອບ.','Your results will appear here after you submit a test.')}}</p></div>
    <article v-for="r in state.session.results" :key="r.id" class="panel between"><div><h3>{{title(r)}}</h3><p class="muted">{{new Date(r.at).toLocaleString(state.lang==='lo'?'lo-LA':'en-GB')}} · {{r.score}}/{{r.rows.length}}</p></div><a class="btn" :href="'#result/'+r.id">{{t('ທົບທວນ','Review')}}</a></article>
  </template>
  <template v-else-if="result"><section class="panel result-summary"><div><p>{{title(result)}}</p><strong class="score">{{result.score}} / {{result.rows.length}}</strong><h3>{{Math.round(result.score*100/result.rows.length)}}% · {{result.score*100>=result.pass*result.rows.length ? t('ຜ່ານ','Passed') : t('ຍັງບໍ່ຜ່ານ','Below pass mark')}}</h3><p>{{result.level}} · {{t('ເກນຜ່ານ','Pass mark')}} {{result.pass}}%</p></div>
    <div><div v-for="item in breakdown" :key="item.skill">{{skillName(item.skill)}} · {{item.rows.filter(row=>row.ok).length}}/{{item.rows.length}}<progress :max="item.rows.length" :value="item.rows.filter(row=>row.ok).length"></progress></div><p v-if="result.timedOut">{{t('ສົ່ງຄຳຕອບເມື່ອໝົດເວລາ.','Submitted when time expired.')}}</p><p v-if="result.exits!=null">{{t('ຈຳນວນຄັ້ງທີ່ອອກຈາກແຖບ','Tab exits')}} · {{result.exits}}</p></div></section>
    <div class="page-heading"><h2>{{t('ທົບທວນຄຳຕອບ','Answer review')}}</h2><label class="check"><input type="checkbox" v-model="wrongOnly">{{t('ສະແດງສະເພາະຂໍ້ທີ່ຕອບຜິດ','Incorrect only')}}</label></div>
    <article v-for="row in review" :key="row.number" class="panel review"><span :class="row.ok?'correct':'wrong'"><component :is="row.ok?CircleCheck:CircleX" :size="17"/> {{row.number}} · {{row.ok ? t('ຕອບຖືກ','Correct') : t('ຕອບຜິດ','Incorrect')}}</span><blockquote v-if="row.q.passage">{{row.q.passage}}</blockquote><h3>{{row.q.prompt}}</h3><p>{{t('ຄຳຕອບຂອງເຈົ້າ','Your answer')}} · {{(Array.isArray(row.value)?row.value.join(', '):row.value) || t('ບໍ່ໄດ້ຕອບ','Blank')}}</p><p>{{t('ຄຳຕອບທີ່ຖືກ','Answer key')}} · {{row.q.key.join(' / ')}}</p><p class="muted">{{explanation(row.q)}}</p></article>
    <p v-if="!review.length" class="panel">{{t('ເຈົ້າຕອບຖືກທຸກຂໍ້.','All answers were correct.')}}</p>
  </template><p v-else class="panel">{{t('ບໍ່ພົບຜົນສອບ.','Result unavailable.')}}</p>
</template>
