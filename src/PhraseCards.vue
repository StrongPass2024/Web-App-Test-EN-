<script setup>
import { computed, inject, nextTick, ref } from 'vue'
import { BookOpen, Check, Mail, RotateCcw, Stamp } from 'lucide-vue-next'
import { lessons } from './lessons.js'
import { shuffle } from './practice.js'
import Modal from './Modal.vue'

const props = defineProps({ lesson: Object })
const emit = defineEmits(['close'])
const { t } = inject('practice')
const cards = (props.lesson ? [props.lesson] : lessons).flatMap(lesson =>
  lesson.examples.map(example => ({ lesson, example }))
)
const queue = ref(shuffle(cards))
const current = computed(() => queue.value[0])
const flipped = ref(false)
const cardButton = ref(null)
const restartButton = ref(null)
async function rate(again) {
  if (!flipped.value || !current.value) return
  const card = queue.value.shift()
  if (again) queue.value.push(card)
  flipped.value = false
  await nextTick()
  ;(cardButton.value || restartButton.value)?.focus()
}
async function restart() {
  queue.value = shuffle(cards)
  flipped.value = false
  await nextTick()
  cardButton.value?.focus()
}
</script>

<template>
  <Modal :title="t('ໂປສກາດຝຶກພາສາ','Phrase postcards')" :close-label="t('ປິດ','Close')" @close="emit('close')">
    <template v-if="current">
      <div class="postcard-meta"><span>{{t(...current.lesson.title)}}</span><span aria-live="polite">{{t('ຍັງເຫຼືອ','Cards left')}} · {{queue.length}}</span></div>
      <button ref="cardButton" class="postcard" :data-path="current.lesson.track" :aria-pressed="flipped" @click="flipped=!flipped">
        <span class="postcard-inner" :class="{turned:flipped}">
          <span class="postcard-face" :aria-hidden="flipped">
            <Mail class="postmark" :size="24"/>
            <strong lang="en">{{current.example.text}}</strong>
            <small><RotateCcw :size="15"/>{{t('ພິກເບິ່ງຄຳອະທິບາຍ','Flip for the explanation')}}</small>
          </span>
          <span class="postcard-face postcard-back" :aria-hidden="!flipped">
            <Stamp class="postmark" :size="24"/>
            <strong>{{t(...current.example.note)}}</strong>
            <small><RotateCcw :size="15"/>{{t('ພິກເບິ່ງປະໂຫຍກ','Flip back to the phrase')}}</small>
          </span>
        </span>
      </button>
      <div class="actions postcard-actions">
        <button :disabled="!flipped" @click="rate(true)"><RotateCcw :size="16"/>{{t('ທົບທວນອີກ','Review again')}}</button>
        <button class="primary" :disabled="!flipped" @click="rate(false)"><Check :size="17"/>{{t('ຈື່ໄດ້ແລ້ວ','Got it')}}</button>
      </div>
    </template>
    <section v-else class="postcard-end" aria-live="polite">
      <Stamp :size="36"/><h3>{{t('ທົບທວນຄົບແລ້ວ!','Deck complete!')}}</h3>
      <p>{{t('ຈຳນວນບັດທີ່ທົບທວນ','Cards reviewed')}} · {{cards.length}}</p>
      <button ref="restartButton" class="primary" @click="restart"><BookOpen :size="17"/>{{t('ສັບບັດແລ້ວຝຶກອີກ','Shuffle and practise again')}}</button>
    </section>
  </Modal>
</template>
