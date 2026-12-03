<script setup>
import { onMounted, ref } from 'vue'
import { X } from 'lucide-vue-next'
defineProps({ title: String, closeLabel: String })
const emit = defineEmits(['close'])
const box = ref(null)
onMounted(() => box.value.showModal())
</script>
<template>
  <dialog ref="box" aria-labelledby="modal-title" @cancel.prevent="emit('close')" @click="event => { if (event.target === box && event.offsetX < 0) emit('close') }">
    <div class="modal-heading"><h2 id="modal-title">{{ title }}</h2><button type="button" class="icon-button" :aria-label="closeLabel" @click="emit('close')"><X /></button></div>
    <slot />
  </dialog>
</template>
