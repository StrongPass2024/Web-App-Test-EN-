<script setup>
import { reactive, ref, computed, inject } from 'vue'
import { levels, skills, shuffle } from './practice.js'
import Modal from './Modal.vue'
const { item } = defineProps({ item:Object })
const emit = defineEmits(['close','saved'])
const { state, t, laoTitle, skillName, save, setMeta } = inject('practice')
const draft = reactive({ title:'', en:'', minutes:10, pass:70, limit:0, shuffle:true, log:false, ...item, title:item ? laoTitle(item) : '', ids:[...(item?.ids || [])] })
const skill=ref(''), level=ref(''), count=ref(3), error=ref('')
const pool = computed(() => state.catalog.questions.filter(q => q.skill!=='Listening' && (!skill.value || q.skill===skill.value) && (!level.value || q.level===level.value)))
function draw() {
  if (!Number.isInteger(count.value) || count.value<1 || count.value>pool.value.length) { error.value=t('ຈຳນວນຂໍ້ທີ່ສຸ່ມໄດ້','Available questions')+' · '+pool.value.length; return }
  draft.ids=shuffle(pool.value).slice(0,count.value).map(q=>q.id)
  error.value=''
}
function submit() {
  if (!draft.title.trim() || !draft.ids.length) { error.value=t('ຕັ້ງຊື່ ແລະເລືອກຢ່າງໜ້ອຍໜຶ່ງຄຳຖາມ.','Enter a title and choose at least one question.'); return }
  const set={...draft,id:item?.id || crypto.randomUUID(),title:draft.title.trim(),en:(draft.en || '').trim(),...setMeta(draft.ids)}
  if (item) Object.assign(item,set)
  else state.catalog.sets.unshift(set)
  save('catalog'); emit('saved')
}
</script>
<template><Modal :title="item ? t('ແກ້ໄຂຊຸດຂໍ້ສອບ','Edit test') : t('ສ້າງຊຸດຂໍ້ສອບ','Build test')" :close-label="t('ປິດ','Close')" @close="emit('close')"><form @submit.prevent="submit">
  <label>{{t('ຊື່ຊຸດຂໍ້ສອບ','Test title')}}<input v-model="draft.title" required maxlength="100"></label><label>{{t('ຊື່ພາສາອັງກິດ (ຖ້າມີ)','English title (optional)')}}<input v-model="draft.en" maxlength="100"></label>
  <div class="form-grid"><label>{{t('ເວລາສອບ (ນາທີ)','Time limit (min)')}}<input type="number" min="1" max="240" required v-model.number="draft.minutes"></label><label>{{t('ເກນຜ່ານ (%)','Pass mark (%)')}}<input type="number" min="0" max="100" required v-model.number="draft.pass"></label></div>
  <label>{{t('ຈຳນວນຄັ້ງທີ່ສອບໄດ້ (0 = ບໍ່ຈຳກັດ)','Maximum attempts (0 = unlimited)')}}<input type="number" min="0" max="100" required v-model.number="draft.limit"></label>
  <label class="check"><input type="checkbox" v-model="draft.shuffle">{{t('ສັບລຳດັບຄຳຖາມ','Shuffle questions')}}</label><label class="check"><input type="checkbox" v-model="draft.log">{{t('ນັບຈຳນວນຄັ້ງທີ່ອອກຈາກແຖບ','Count tab exits')}}</label>
  <h3>{{t('ເລືອກຄຳຖາມ','Select questions')}} ({{draft.ids.length}})</h3><div class="form-grid"><select v-model="skill" :aria-label="t('ທັກສະ','Skill')"><option value="">{{t('ທຸກທັກສະ','All skills')}}</option><option v-for="s in skills.slice(0,3)" :value="s">{{skillName(s)}}</option></select><select v-model="level" aria-label="CEFR"><option value="">{{t('ທຸກລະດັບ','All levels')}}</option><option v-for="l in levels">{{l}}</option></select></div>
  <div class="actions"><label>{{t('ຈຳນວນຂໍ້ທີ່ຈະສຸ່ມ','Number to draw')}}<input type="number" v-model.number="count"></label><button type="button" @click="draw">{{t('ສຸ່ມແທນຂໍ້ທີ່ເລືອກໄວ້','Replace with random draw')}}</button></div>
  <div class="picklist"><label class="check" v-for="q in pool" :key="q.id"><input type="checkbox" v-model="draft.ids" :value="q.id">{{q.level}} · {{q.prompt}}</label></div><p v-if="error" role="alert" class="wrong">{{error}}</p>
  <div class="actions"><button type="submit" class="primary">{{t('ບັນທຶກຊຸດຂໍ້ສອບ','Save test')}}</button><button type="button" @click="emit('close')">{{t('ຍົກເລີກ','Cancel')}}</button></div>
</form></Modal></template>
