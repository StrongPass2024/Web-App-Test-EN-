<script setup>
import { AudioLines, Sparkle } from 'lucide-vue-next'
</script>
<template>
  <div class="tape-stage" aria-hidden="true">
    <div class="sound-orbit"></div><Sparkle class="twinkle star-left"/><Sparkle class="twinkle star-right"/>
    <div class="cassette">
      <i v-for="n in 4" :key="n" :class="'screw screw-'+n"></i>
      <div class="tape-label"><div class="label-head"><b>FOLIO AUDIO</b><span>SIDE A</span></div>
        <div class="tape-stripes"><div class="reel-window"><i class="reel"></i><span class="spool"></span><i class="reel"></i></div></div>
        <div class="label-foot"><span>ENGLISH SESSIONS</span><AudioLines :size="13"/></div>
      </div>
      <div class="tape-base"><i></i><b></b><b></b><i></i></div>
    </div>
  </div>
</template>
