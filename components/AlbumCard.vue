<template>
  <NuxtLink class="sleeve" :to="'/album/' + album.album_mid" :title="album.album_name">
    <div class="artwork">
      <Disc3 v-if="!album.album_pic || failed" :size="48" :stroke-width="1" />
      <img v-else :src="album.album_pic" alt="" width="360" height="360" loading="lazy" @error="failed = true">
    </div>
    <strong class="truncate">{{ album.album_name }}</strong>
    <span class="truncate">{{ album.singer_name }}</span>
  </NuxtLink>
</template>

<script setup>
import { Disc3 } from 'lucide-vue-next'
defineProps({ album: { type: Object, required: true } })
const failed = ref(false)
</script>

<style scoped>
.sleeve { display: block; min-width: 0 }
.artwork { background: var(--panel); display: grid; place-items: center; aspect-ratio: 1; border-radius: 7px; overflow: hidden }
.artwork img { width: 100%; height: auto; aspect-ratio: 1; transition: transform .35s ease }
.sleeve:hover img { transform: scale(1.035) }
.sleeve:hover strong { color: var(--accent) }
strong { font-size: 15px; line-height: 1.45; margin-top: 13px; font-weight: 600 }
span { font-size: 13px; margin-top: 4px; color: var(--muted) }
</style>
