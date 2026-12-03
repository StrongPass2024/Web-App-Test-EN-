<script setup>
import { computed, inject, ref } from 'vue'
import { Clock3, Flag, ClipboardList } from 'lucide-vue-next'
import { hasAnswer } from './practice.js'
import Modal from './Modal.vue'
const { state, save, t, skillName, title, now, expire, finish, go } = inject('practice')
const confirm = ref(false)
const a = computed(() => state.session.active)
const q = computed(() => a.value?.items[a.value.index])
const done = computed(() => a.value.items.filter(item => hasAnswer(a.value.answers[item.id])).length)
const time = computed(() => {
  const seconds = Math.max(0, Math.ceil((a.value.deadline - now.value) / 1000))
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
})
const answer = computed({
  get: () => a.value.answers[q.value.id] ?? (q.value.type === 'multiple' ? [] : ''),
  set(value) { if (!expire()) { a.value.answers[q.value.id] = value; save('session') } }
})
function move(index) { if (!expire()) { a.value.index = index; save('session') } }
function flag() { if (!expire()) { a.value.flags[q.value.id] = !a.value.flags[q.value.id]; save('session') } }
function submit() { if (!expire()) go('result/' + finish()) }
</script>
<template>
  <template v-if="a">
    <div class="page-heading"><h1>{{ title(a.set) }}</h1><span class="timer" :aria-label="t('ເວລາທີ່ເຫຼືອ','Time remaining')"><Clock3 :size="19"/>{{ time }}</span></div>
    <div class="exam-layout"><section class="panel exam-question">
      <div class="between"><span class="level-tag">{{ skillName(q.skill) }} · {{ q.level }}</span><button :aria-pressed="!!a.flags[q.id]" @click="flag"><Flag :size="15"/>{{ a.flags[q.id] ? t('ເອົາເຄື່ອງໝາຍອອກ','Unflag') : t('ໝາຍໄວ້ທົບທວນ','Flag') }}</button></div>
      <p class="kicker">{{t('ຄຳຖາມ','Question')}} {{ a.index+1 }} / {{ a.items.length }}</p>
      <blockquote v-if="q.passage" lang="en">{{q.passage}}</blockquote><h2 lang="en">{{q.prompt}}</h2>
      <p v-if="q.type==='multiple'" class="muted">{{t('ເລືອກທຸກຄຳຕອບທີ່ຖືກຕ້ອງ.','Select all correct answers.')}}</p>
      <fieldset :key="q.id" class="choices" :aria-label="t('ຄຳຕອບ','Answers')"><label v-if="q.type==='fill'">{{t('ຄຳຕອບ','Answer')}}<input v-model="answer" autocomplete="off"></label>
        <label v-for="option in q.options" v-else :key="option" class="choice"><input v-if="q.type==='multiple'" v-model="answer" type="checkbox" :value="option"><input v-else v-model="answer" name="answer" type="radio" :value="option">{{option}}</label>
      </fieldset>
      <div class="between"><button :disabled="a.index===0" @click="move(a.index-1)">{{t('ຂໍ້ກ່ອນ','Previous')}}</button><button v-if="a.index+1<a.items.length" class="primary" @click="move(a.index+1)">{{t('ຂໍ້ຕໍ່ໄປ','Next')}}</button><button v-else class="primary" @click="confirm=true">{{t('ກວດຄືນແລະສົ່ງ','Review and submit')}}</button></div>
    </section><aside class="panel answer-sheet"><h3><ClipboardList :size="20"/>{{t('ໃບຄຳຕອບ','Answer sheet')}}</h3><p class="muted">{{done}} / {{a.items.length}} {{t('ຂໍ້ທີ່ຕອບແລ້ວ','answered')}}</p><progress :value="done" :max="a.items.length"></progress>
      <div class="gridnums"><button v-for="(item,i) in a.items" :key="item.id" :class="{done:hasAnswer(a.answers[item.id])}" :aria-current="i===a.index?'step':undefined" @click="move(i)">{{i+1}}<Flag v-if="a.flags[item.id]" :size="12"/></button></div><button @click="confirm=true">{{t('ສົ່ງຄຳຕອບ','Submit test')}}</button>
    </aside></div>
    <Modal v-if="confirm" :title="t('ຢືນຢັນສົ່ງຄຳຕອບບໍ?','Submit your answers?')" :close-label="t('ປິດ','Close')" @close="confirm=false"><p>{{t('ຂໍ້ທີ່ຍັງບໍ່ໄດ້ຕອບ','Unanswered questions')}} · {{a.items.length-done}} / {{a.items.length}}</p><div class="actions"><button class="primary" @click="submit">{{t('ສົ່ງແລະເບິ່ງຜົນສອບ','Submit and view result')}}</button><button @click="confirm=false">{{t('ກັບໄປເຮັດຕໍ່','Keep working')}}</button></div></Modal>
  </template>
  <div v-else class="panel empty"><p>{{t('ຕອນນີ້ຍັງບໍ່ມີການສອບ.','No active test.')}}</p><a class="btn primary" href="#library">{{t('ເລືອກຊຸດຂໍ້ສອບ','Browse tests')}}</a></div>
</template>
