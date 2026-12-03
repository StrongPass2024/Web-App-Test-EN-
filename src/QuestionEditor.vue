<script setup>
import { inject, reactive, ref } from 'vue'
import { levels, skills } from './practice.js'
import Modal from './Modal.vue'
const { item } = defineProps({ item: Object })
const emit = defineEmits(['close','saved'])
const { state, t, explanation, save, setMeta, skillName } = inject('practice')
const draft = reactive({ skill:'Grammar', level:'A1', type:'single', prompt:'', passage:'', ...item,
  options:(item?.options || []).join('\n'), key:(item?.key || []).join('\n'), explanation:item ? explanation(item) : '' })
const error = ref(''), deleting = ref(false)
const lines = text => text.split(/\r?\n/).map(line=>line.trim()).filter(Boolean)
function submit() {
  const {skill,level,type} = draft
  const options = type==='fill' ? [] : lines(draft.options), key = lines(draft.key)
  const prompt = draft.prompt.trim(), why = draft.explanation.trim()
  const invalidChoices = type!=='fill' && (options.length<2 || new Set(options).size!==options.length || key.some(k=>!options.includes(k)))
  if (!prompt || !why || !key.length || new Set(key).size!==key.length || (type==='single' && key.length!==1) || (type==='multiple' && key.length<2) || invalidChoices) {
    error.value=t('ກວດຄືນຄຳຖາມແລະຄຳຕອບ. ຕົວເລືອກຕ້ອງບໍ່ຊ້ຳກັນ. ຂໍ້ທີ່ໃຫ້ເລືອກຫຼາຍຄຳຕອບຕ້ອງມີຄຳຕອບຖືກຢ່າງໜ້ອຍສອງຄຳຕອບ.','Check the prompt and answer key. Use distinct choices, match each key to a choice, and give at least two keys for multiple choice.')
    return
  }
  const used = state.catalog.sets.filter(set => set.ids.includes(item?.id))
  if (used.length && skill==='Listening') { error.value=t('ຊຸດຂໍ້ສອບຮອງຮັບສະເພາະຄຳຖາມແບບຂຽນ.','Published sets support written questions only.'); return }
  const updated = { id:item?.id || crypto.randomUUID(), skill,level,type,prompt,passage:draft.passage.trim(),options,key,explanation:why }
  if (state.lang==='lo') { updated.explanationLo=why; updated.explanation=item?.explanation || why }
  else if (item && item.explanation!==why) updated.explanationLo=''
  if (item) Object.assign(item,updated)
  else state.catalog.questions.push(updated)
  used.forEach(set=>Object.assign(set,setMeta(set.ids)))
  save('catalog'); emit('saved')
}
function remove() {
  if (state.catalog.sets.some(set=>set.ids.includes(item.id))) { error.value=t('ເອົາຄຳຖາມອອກຈາກຊຸດຂໍ້ສອບກ່ອນລຶບ.','Remove this question from its tests before deleting it.'); return }
  if (!deleting.value) { deleting.value=true; return }
  state.catalog.questions=state.catalog.questions.filter(q=>q.id!==item.id)
  save('catalog'); emit('saved')
}
</script>
<template><Modal :title="deleting ? t('ລຶບຄຳຖາມນີ້ບໍ?','Delete this question?') : item ? t('ແກ້ໄຂຄຳຖາມ','Edit question') : t('ເພີ່ມຄຳຖາມ','New question')" :close-label="t('ປິດ','Close')" @close="emit('close')">
  <template v-if="deleting"><p>{{item.prompt}}</p><div class="actions"><button class="danger" @click="remove">{{t('ລຶບຄຳຖາມ','Delete question')}}</button><button @click="deleting=false">{{t('ຍົກເລີກ','Cancel')}}</button></div></template>
  <form v-else @submit.prevent="submit">
    <div class="form-grid"><label>{{t('ທັກສະ','Skill')}}<select v-model="draft.skill"><option v-for="s in skills" :value="s">{{skillName(s)}}</option></select></label><label>CEFR<select v-model="draft.level"><option v-for="l in levels">{{l}}</option></select></label></div>
    <label>{{t('ຮູບແບບ','Format')}}<select v-model="draft.type"><option value="single">{{t('ເລືອກຄຳຕອບດຽວ','Single choice')}}</option><option value="multiple">{{t('ເລືອກຫຼາຍຄຳຕອບ','Multiple choice')}}</option><option value="fill">{{t('ຕື່ມຄຳໃສ່ບ່ອນຫວ່າງ','Fill in the blank')}}</option></select></label>
    <label>{{t('ຄຳຖາມ','Prompt')}}<textarea v-model="draft.prompt" required maxlength="1400"/></label>
    <label>{{t('ບົດອ່ານ ຫຼື ບົດສຳລັບຟັງ (ຖ້າມີ)','Passage / audio script (optional)')}}<textarea v-model="draft.passage" maxlength="12000"/></label>
    <label v-if="draft.type!=='fill'">{{t('ຕົວເລືອກ ແຖວລະໜຶ່ງຄຳຕອບ','Choices, one per line')}}<textarea v-model="draft.options" required/></label>
    <label>{{t('ຄຳຕອບທີ່ຖືກ ແຖວລະໜຶ່ງຄຳຕອບ','Correct answers, one per line')}}<textarea v-model="draft.key" required/></label>
    <label>{{t('ຄຳອະທິບາຍ','Explanation')}}<textarea v-model="draft.explanation" maxlength="2000" required/></label>
    <p v-if="error" role="alert" class="wrong">{{error}}</p><div class="actions"><button class="primary" type="submit">{{t('ບັນທຶກ','Save')}}</button><button type="button" @click="emit('close')">{{t('ຍົກເລີກ','Cancel')}}</button><button v-if="item" type="button" class="danger" @click="remove">{{t('ລຶບຄຳຖາມ','Delete question')}}</button></div>
  </form></Modal></template>
