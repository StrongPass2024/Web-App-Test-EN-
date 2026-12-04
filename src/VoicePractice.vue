<script setup>
import { computed, inject, onBeforeUnmount, onMounted, ref } from 'vue'
import { Mic, Volume2, Square, Lightbulb, Turtle, Headphones } from 'lucide-vue-next'
const props = defineProps({ example: {type:Object, required:true} })
const { state, t } = inject('practice')
const synth = window.speechSynthesis
const canSpeak = Boolean(synth && window.SpeechSynthesisUtterance)
const canRecord = Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder)
const words = computed(() => [...new Set(props.example.text.match(/[A-Za-z]+(?:[’'-][A-Za-z]+)*/g) || [])])
const phase = ref('idle')
const message = ref('')
const clip = ref('')
const playback = ref(null)
const voices = ref([])
const refresh = () => { voices.value = synth?.getVoices() || [] }
const laoVoice = computed(() => voices.value.find(v => /^lo(?:-|$)/i.test(v.lang)))
const busy = computed(() => ['asking','recording','saving'].includes(phase.value))
let currentSpeech, recorder, stream, timer, disposed = false
function stopSpeech() {
  if (currentSpeech) { currentSpeech = null; synth.cancel() }
  if (phase.value==='speaking') phase.value='idle'
}
function speak(rate, explain = false, phrase = props.example.text) {
  stopSpeech()
  playback.value?.pause()
  message.value=''
  const lao = explain && state.lang==='lo' && laoVoice.value
  const speech = new SpeechSynthesisUtterance(explain ? props.example.note[lao ? 0 : 1] : phrase)
  speech.lang = lao ? 'lo-LA' : 'en-US'
  speech.voice = lao || voices.value.find(v=>v.lang==='en-US') || voices.value.find(v=>/^en\b/i.test(v.lang)) || null
  speech.rate = rate
  currentSpeech = speech
  phase.value='speaking'
  speech.onend = () => { if (currentSpeech===speech) {currentSpeech=null;phase.value='idle'} }
  speech.onerror = () => {
    if (currentSpeech!==speech) return
    currentSpeech=null; phase.value='idle'
    message.value=t('ເປີດສຽງບໍ່ສຳເລັດ. ກວດສຽງອ່ານໃນອຸປະກອນ ແລ້ວລອງອີກ.','Playback failed. Check your device’s speech voices and try again.')
  }
  synth.speak(speech)
}
function release() {
  clearTimeout(timer)
  stream?.getTracks().forEach(track=>track.stop())
  stream=null
}
function stopRecording() {
  if (recorder?.state==='recording') {phase.value='saving'; recorder.stop()}
}
async function record() {
  if (busy.value) return
  stopSpeech()
  playback.value?.pause()
  message.value=''
  phase.value='asking'
  try {
    const input=await navigator.mediaDevices.getUserMedia({audio:true})
    if (disposed || document.hidden) {input.getTracks().forEach(track=>track.stop()); phase.value='idle'; return}
    stream=input
    const take=new MediaRecorder(input)
    recorder=take
    const chunks=[]
    take.ondataavailable=e=>{if(e.data.size) chunks.push(e.data)}
    take.onstop=()=>{
      release()
      if(disposed) return
      if(chunks.length) {
        if(clip.value) URL.revokeObjectURL(clip.value)
        clip.value=URL.createObjectURL(new Blob(chunks,{type:take.mimeType || chunks[0].type}))
      }
      phase.value='idle'
    }
    take.onerror=()=>{release();phase.value='idle';message.value=t('ອັດສຽງບໍ່ສຳເລັດ. ລອງອີກຄັ້ງ.','Recording failed. Try another take.')}
    take.start()
    phase.value='recording'
    timer=setTimeout(stopRecording,30000)
  } catch(error) {
    release();phase.value='idle'
    message.value=error.name==='NotAllowedError' ? t('ອະນຸຍາດໄມໂຄຣໂຟນໃນບຣາວເຊີ ແລ້ວກົດອັດສຽງອີກຄັ້ງ.','Allow microphone access in your browser, then try again.') : t('ເປີດໄມໂຄຣໂຟນບໍ່ໄດ້. ກວດໄມແລ້ວລອງອີກ.','Check that a microphone is connected and try again.')
  }
}
function onVisibility(){if(document.hidden){stopRecording();stopSpeech();playback.value?.pause()}}
onMounted(()=>{refresh();synth?.addEventListener('voiceschanged',refresh);document.addEventListener('visibilitychange',onVisibility)})
onBeforeUnmount(()=>{disposed=true;stopSpeech();stopRecording();release();if(clip.value) URL.revokeObjectURL(clip.value);synth?.removeEventListener('voiceschanged',refresh);document.removeEventListener('visibilitychange',onVisibility)})
</script>
<template>
  <div class="voice-body"><h3 lang="en">{{example.text}}</h3>
    <div class="voice-actions"><button :disabled="!canSpeak || busy" @click="speak(.94)"><Volume2 :size="17"/>{{t('ຟັງສຽງ','Listen')}}</button><button :disabled="!canSpeak || busy" @click="speak(.68)"><Turtle :size="17"/>{{t('ຟັງຊ້າໆ','Play slowly')}}</button><button v-if="phase==='speaking'" @click="stopSpeech"><Square :size="14"/>{{t('ຢຸດສຽງ','Stop audio')}}</button></div>
    <p v-if="!canSpeak" class="muted">{{t('ບຣາວເຊີນີ້ບໍ່ຮອງຮັບສຽງອ່ານ.','Speech playback is unavailable in this browser.')}}</p>
    <details v-if="canSpeak" class="word-practice"><summary>{{t('ຝຶກອອກສຽງແຕ່ລະຄຳ','Practise individual words')}}</summary>
      <div><button v-for="word in words" :key="word" lang="en" :disabled="busy" @click="speak(.76,false,word)"><Volume2 :size="13"/>{{word}}</button></div>
    </details>
    <div class="coach-note"><Lightbulb :size="19"/><div><p>{{t(...example.note)}}</p><button v-if="canSpeak" class="note-play" :disabled="busy" @click="speak(.85,true)"><Headphones :size="14"/>{{ state.lang==='lo' && !laoVoice ? 'ຟັງຄຳອະທິບາຍ (EN)' : t('ຟັງຄຳອະທິບາຍ','Hear the explanation')}}</button></div></div>
    <p class="take-tip">{{t('ຟັງຄຳທີ່ເນັ້ນສຽງ. ລອງເວົ້າຕາມ ແລ້ວຟັງສຽງຂອງໂຕເອງທຽບກັບຕົວຢ່າງ.','Listen for the stressed words. Say the phrase, then compare your recording with the model.')}}</p>
    <button v-if="phase==='recording'" class="recording" @click="stopRecording"><Square :size="15" fill="currentColor"/>{{t('ຢຸດອັດສຽງ','Stop recording')}}</button>
    <button v-else class="primary" :disabled="!canRecord || busy" @click="record"><Mic :size="17"/>{{phase==='asking' ? t('ລໍຖ້າໄມໂຄຣໂຟນ…','Waiting for microphone…') : clip ? t('ອັດສຽງໃໝ່','Record again') : t('ອັດສຽງຂອງຂ້ອຍ','Record my voice')}}</button>
    <p v-if="!canRecord" class="muted">{{t('ການອັດສຽງຕ້ອງໃຊ້ HTTPS ຫຼື localhost ແລະ ບຣາວເຊີທີ່ຮອງຮັບ.','Recording needs HTTPS or localhost and a browser that supports microphone recording.')}}</p>
    <p role="status" v-if="message">{{message}}</p>
    <audio v-if="clip" v-show="!busy" ref="playback" :src="clip" controls @play="stopSpeech" :aria-label="t('ສຽງຂອງຂ້ອຍ','My recording')"/>
  </div>
</template>

<style scoped>
.word-practice {color:var(--green);font-size:.9rem}
.word-practice summary {font-weight:650;width:fit-content}
.word-practice > div {display:flex;flex-wrap:wrap;gap:.4rem;padding-top:.6rem}
.word-practice button {padding:.3rem .55rem;border-radius:1rem}
</style>
