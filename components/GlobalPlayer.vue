<template>
  <footer class="player" aria-label="音乐播放器">
    <audio ref="audio" preload="metadata" @ended="player.skip(1)" @timeupdate="time = audio.currentTime"
      @durationchange="updateDuration" @error="onError" @pause="onPause" />
    <div class="wrap console">
      <div class="now">
        <component :is="song.albummid ? NuxtLink : 'div'" class="cover"
          :to="song.albummid ? '/album/' + song.albummid : undefined" :aria-label="song.albumname || song.name">
          <img v-if="art && !failedArt" :src="art" width="50" height="50" alt="" @error="failedArt = true">
          <Disc3 v-else :size="30"/>
        </component>
        <div class="credit">
          <div class="track"><strong class="truncate">{{ song.name }}</strong>
            <a v-if="player.stream?.preview" :href="official" target="_blank" rel="noopener noreferrer" title="去 QQ 音乐查看完整版">试听</a>
          </div>
          <a v-if="player.currentSongError" class="problem" :href="official" target="_blank" rel="noopener noreferrer">
            {{ player.currentSongError }} · QQ 音乐 ↗
          </a>
          <span v-else class="truncate">{{ song.singer }}</span>
        </div>
        <button class="icon-button like" :aria-pressed="player.isFavorite(song)" :aria-label="player.isFavorite(song) ? '取消收藏' : '收藏歌曲'" @click="player.toggleFavorite(song)">
          <Heart :size="18" :fill="player.isFavorite(song) ? 'currentColor' : 'none'" />
        </button>
      </div>
      <div class="transport">
        <div class="controls">
          <button class="icon-button" aria-label="上一首" @click="player.skip(-1)"><SkipBack :size="18" fill="currentColor"/></button>
          <button class="play icon-button" :aria-label="player.isPlaying ? '暂停' : '播放'" :disabled="player.loading" @click="player.togglePlay()">
            <LoaderCircle v-if="player.loading" class="spinner" :size="18"/>
            <Pause v-else-if="player.isPlaying" :size="18" fill="currentColor"/>
            <Play v-else :size="18" fill="currentColor" style="margin-left:2px"/>
          </button>
          <button class="icon-button" aria-label="下一首" @click="player.skip(1)"><SkipForward :size="18" fill="currentColor"/></button>
        </div>
        <div class="timeline">
          <span>{{ clock(time) }}</span>
          <input type="range" min="0" :max="duration || 1" :disabled="!duration" step="0.1" :value="time"
            :style="level(time / (duration || 1))" aria-label="播放进度" @input="audio.currentTime = +$event.target.value" />
          <span>{{ clock(duration || song.interval) }}</span>
        </div>
      </div>
      <div class="extra">
        <div class="volume">
          <button class="icon-button" :aria-label="volume > 0 ? '静音' : '取消静音'" @click="mute">
            <Volume2 v-if="volume > 0" :size="19"/><VolumeX v-else :size="19"/>
          </button>
          <input v-model.number="volume" :style="level(volume)" type="range" min="0" max="1" step="0.01" aria-label="音量" />
        </div>
        <button class="icon-button" aria-label="播放列表" :aria-expanded="open" @click="open = !open"><ListMusic :size="21"/></button>
      </div>
    </div>
    <template v-if="open">
      <div class="backdrop" @click="open = false"></div>
      <section class="queue" aria-label="当前播放列表">
        <header>播放列表 · {{ player.playlist.length }} <button class="icon-button" aria-label="关闭列表" @click="open = false"><X :size="18"/></button></header>
        <button v-for="(track, i) of player.playlist" :key="track.songmid" class="queue-item" :class="{ active: i === player.currentSongIndex }" @click="player.playSong(track)">
          <span class="truncate">{{ track.name }}</span><small class="truncate">{{ track.singer }}</small>
        </button>
      </section>
    </template>
  </footer>
</template>

<script setup>
import { Disc3, Heart, ListMusic, LoaderCircle, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX, X } from 'lucide-vue-next'
import { NuxtLink } from '#components'
import { usePlayerStore } from '~/stores/player'
const player = usePlayerStore()
const song = computed(() => player.currentSong)
const art = computed(() => song.value.albumArt || player.stream?.albumArt)
const official = computed(() => 'https://y.qq.com/n/ryqq/songDetail/' + song.value.songmid)
const audio = ref(null)
const time = ref(0)
const duration = ref(0)
const open = ref(false)
const failedArt = ref(false)
const volume = ref(.75)
let lastVolume = .75
function clock(s = 0) { return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') }
function level(value) { return { '--fill': 100 * value + '%' } }
function mute() {
  if (volume.value) {
    lastVolume = volume.value
    volume.value = 0
  } else volume.value = lastVolume
}
function updateDuration() { duration.value = Number.isFinite(audio.value.duration) ? audio.value.duration : 0 }
function onError() {
  if (!player.stream || !audio.value.error) return
  player.currentSongError = '播放失败'
  player.isPlaying = false
}
function onPause() {
  if (audio.value.paused && !audio.value.ended && player.stream) player.isPlaying = false
}
function escape(e) { if (e.key === 'Escape') open.value = false }
onMounted(() => {
  player.restoreFavorites()
  audio.value.volume = volume.value
  window.addEventListener('keydown', escape)
})
onUnmounted(() => window.removeEventListener('keydown', escape))
watch(volume, value => { audio.value.volume = value })
watch(art, () => { failedArt.value = false })
watch(() => player.requestId, () => {
  audio.value.pause()
  audio.value.removeAttribute('src')
  audio.value.load()
  duration.value = time.value = 0
})
watch(() => player.isPlaying, async play => {
  const el = audio.value
  const source = player.stream?.url
  if (!play || !source) return el.pause()
  if (el.src !== source) el.src = source
  try { await el.play() }
  catch (error) {
    if (source !== player.stream?.url || error.name === 'AbortError') return
    player.isPlaying = false
    if (error.name !== 'NotAllowedError') player.currentSongError = '播放失败'
  }
})
</script>

<style scoped>
.player { position: fixed; inset: auto 0 0; background: var(--player); z-index: 20; border-top: 1px solid var(--line); padding-bottom: env(safe-area-inset-bottom) }
.console { display: grid; grid-template-columns: minmax(0,1fr) min(39vw,540px) minmax(0,1fr); align-items: center; gap: 24px; height: var(--bar) }
.now, .extra, .controls, .volume, .timeline, .track, .cover { display: flex; align-items: center }
.now, .credit { min-width: 0 }
.now { gap: 14px }
.cover { justify-content: center; flex: none; width: 50px; height: 50px; background: #0002; border-radius: 5px; overflow: hidden }
.credit { font-size: 13px; color: var(--muted) }
.track { gap: 7px; color: white; margin-bottom: 4px; font-size: 15px }
.track a { font-size: 10px; white-space: nowrap; border: 1px solid #88fae190; padding: 1px 4px; border-radius: 4px; color: var(--accent) }
.problem { color: #ffe8c9; font-size: 12px }
.like[aria-pressed=true], .active { color: var(--accent) }
.controls { gap: 15px; justify-content: center }
.play { color: var(--player); background: white; height: 38px; width: 38px }
.play:not(:disabled):hover { background: var(--accent) }
.timeline { font-size: 11px; font-variant-numeric: tabular-nums; gap: 12px; color: var(--muted); margin-top: 4px }
.timeline span { min-width: 28px }
.timeline span:first-child { text-align: right }
input { width: 100%; appearance: none; border: 0; height: 16px; background: linear-gradient(to right, var(--accent) var(--fill), #ffffff45 var(--fill)) center / 100% 3px no-repeat }
input:disabled { opacity: 1 }
input::-webkit-slider-thumb { appearance: none; border-radius: 50%; width: 9px; height: 9px; background: var(--text) }
input::-moz-range-thumb { border-radius: 50%; width: 9px; height: 9px; background: var(--text); border: none }
.extra { gap: 24px; justify-content: flex-end }
.volume { gap: 4px }
.volume input { width: 80px }
.spinner { animation: spin 1s linear infinite }
@keyframes spin { to { transform: rotate(360deg) } }
.backdrop { position: fixed; inset: 0 0 calc(var(--bar) + env(safe-area-inset-bottom)); background: #00394944 }
.queue { position: absolute; bottom: calc(100% + 10px); right: var(--gutter); width: min(390px,90%); padding: 0 20px 10px; max-height: 55dvh; overflow-y: auto; background: var(--player); border: 1px solid var(--line); border-radius: 12px; box-shadow: 0 10px 30px #00334250 }
.queue header, .queue-item { display: flex; width: 100%; align-items: center; justify-content: space-between; gap: 16px; padding: 12px 0 }
.queue header { position: sticky; top: 0; background: var(--player); font-weight: 600 }
.queue-item { font-size: 14px; border-top: 1px solid var(--line) }
.queue-item:hover { color: var(--accent) }
.queue-item small { max-width: 46%; opacity: .8 }
@media (max-width: 950px) {
  .console { grid-template-columns: minmax(0,1fr) 40% auto; gap: 12px }
  .extra { gap: 10px }
  .volume input { width: 56px }
  .now { gap: 8px }
}
@media (max-width: 760px) {
  .console { grid-template-columns: minmax(0,1fr) auto auto; gap: 8px }
  .volume, .timeline span, .like { display: none }
  .timeline { position: absolute; top: -9px; left: 0; width: 100%; margin-top: 0 }
  .timeline input::-webkit-slider-thumb { opacity: 0 }
  .controls { gap: 2px }
  .cover { width: 42px; height: 42px }
  .credit { font-size: 12px }
  .track { font-size: 14px }
}
@media (max-width: 410px) {
  .console { gap: 3px }
  .controls .icon-button:not(.play), .extra .icon-button { width: 31px }
  .track { font-size: 13px; gap: 4px }
  .credit { font-size: 11px }
  .problem { font-size: 10px }
}
</style>
