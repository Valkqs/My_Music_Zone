<template>
  <div class="inline-track">
    <img v-if="details?.albumArt && !imageError" :src="details.albumArt" alt="" @error="imageError = true">
    <Disc3 v-else :size="40" aria-hidden="true" />
    <div v-if="details" class="info">
      <strong :title="details.name">{{ details.name }}</strong>
      <span class="truncate" :title="details.singer">{{ details.singer }}</span>
    </div>
    <span v-else-if="error" class="info" role="alert">暂时无法加载曲目</span>
    <span v-else class="info" role="status">正在加载曲目…</span>
    <button
      v-if="details"
      class="play"
      :aria-label="`${playing ? '暂停' : '播放'} ${details.name}`"
      @click="play"
    >
      <Pause v-if="playing" :size="18" fill="currentColor" />
      <Play v-else :size="18" fill="currentColor" />
    </button>
    <button v-else-if="error" class="retry" @click="refresh()">重试</button>
  </div>
</template>

<script setup>
import { Disc3, Pause, Play } from 'lucide-vue-next'
import { usePlayerStore } from '~/stores/player'

const props = defineProps({ songmid: { type: String, required: true } })
const player = usePlayerStore()
const imageError = ref(false)
const { data: details, error, refresh } = await useFetch(`/api/song-details/${props.songmid}`, {
  server: false,
  lazy: true,
})

const current = computed(() => player.currentSong?.songmid === props.songmid)
const playing = computed(() => current.value && player.isPlaying)

function play() {
  if (current.value && !player.currentSongError) {
    player.togglePlay()
  } else {
    const song = { ...details.value, songmid: props.songmid }
    player.playSong(song, [song])
  }
}
</script>

<style scoped>
.inline-track {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 2em;
  padding: 14px 18px 14px 14px;
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 10px;
}
.inline-track img { width: 52px; height: 52px; object-fit: cover; border-radius: 5px; }
.info { flex: 1; min-width: 0; font-size: 15px; line-height: 1.6; }
.info strong { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.info span { color: var(--muted); font-size: 13px; }
.retry { color: var(--accent); font-size: 14px; }
.play {
  display: grid;
  place-items: center;
  flex: none;
  width: 42px;
  height: 42px;
  padding: 0;
  color: var(--player);
  background: var(--accent);
  border-radius: 50%;
}
.play:hover { background: var(--text); }
</style>
