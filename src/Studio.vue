<script setup>
import { computed, inject, ref } from 'vue'
import { Plus, Search, Pencil } from 'lucide-vue-next'
import QuestionEditor from './QuestionEditor.vue'
import SetEditor from './SetEditor.vue'
const { state, t, title, skillName, go } = inject('practice')
const query = ref(''), editor = ref(''), target = ref(null), notice = ref('')
const questions = computed(() => state.catalog.questions.filter(q => [q.prompt, q.skill, q.level, skillName(q.skill)].join(' ').toLowerCase().includes(query.value.trim().toLowerCase())))
function open(kind, item = null) { target.value=item; editor.value=kind; notice.value='' }
function saved() {
  if (editor.value==='set') go('library')
  else notice.value=t('ບັນທຶກການປ່ຽນແປງແລ້ວ.','Changes saved.')
  editor.value=''
}
</script>
<template>
  <div class="page-heading"><div><h1>{{t('ຫ້ອງຄູ','Teacher studio')}}</h1><p class="muted">{{t('ຄຳຖາມຖືກເກັບໃນເຄື່ອງນີ້. ຜູ້ໃຊ້ບຣາວເຊີນີ້ສາມາດເບິ່ງຄຳຕອບທີ່ຖືກໄດ້.','Questions are stored on this device. Anyone using this browser can view the answer keys.')}}</p></div><div class="actions"><button @click="open('question')"><Plus :size="16"/>{{t('ເພີ່ມຄຳຖາມ','Add question')}}</button><button class="primary" @click="open('set')">{{t('ສ້າງຊຸດຂໍ້ສອບ','Build test')}}</button></div></div>
  <p v-if="notice" role="status" class="correct">{{notice}}</p>
  <section class="panel"><div class="between"><h2>{{t('ຄັງຄຳຖາມ','Question bank')}} <small>{{state.catalog.questions.length}}</small></h2><label class="search"><Search :size="16"/><input type="search" v-model="query" :placeholder="t('ຄົ້ນຫາຄຳຖາມ, ທັກສະ ຫຼື ລະດັບ','Search question, skill or level')" :aria-label="t('ຄົ້ນຫາ','Search')"></label></div>
    <div class="tablewrap"><table><thead><tr><th>{{t('ຄຳຖາມ','Question')}}</th><th>{{t('ທັກສະ','Skill')}}</th><th>CEFR</th><th></th></tr></thead><tbody><tr v-for="q in questions" :key="q.id"><td lang="en">{{q.prompt}}</td><td>{{skillName(q.skill)}}</td><td>{{q.level}}</td><td><button @click="open('question',q)"><Pencil :size="14"/>{{t('ແກ້ໄຂ','Edit')}}</button></td></tr><tr v-if="!questions.length"><td colspan="4">{{t('ບໍ່ພົບຄຳຖາມ.','No matching questions.')}}</td></tr></tbody></table></div>
  </section><section class="panel"><h2>{{t('ຈັດການຊຸດຂໍ້ສອບ','Manage tests')}}</h2><div class="tablewrap"><table><tbody><tr v-for="set in state.catalog.sets" :key="set.id"><td>{{title(set)}}</td><td>{{set.ids.length}} {{t('ຂໍ້','questions')}}</td><td><button @click="open('set',set)">{{t('ແກ້ໄຂ','Edit')}}</button></td></tr></tbody></table></div></section>
  <QuestionEditor v-if="editor==='question'" :item="target" @close="editor=''" @saved="saved"/><SetEditor v-if="editor==='set'" :item="target" @close="editor=''" @saved="saved"/>
</template>
