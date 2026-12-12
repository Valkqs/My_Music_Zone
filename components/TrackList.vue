<script setup>
import { Download, Heart, MessageSquareText, Music2, Pause, Play, X } from 'lucide-vue-next'
import { usePlayerStore } from '~/stores/player'

const props = defineProps({
  songs: { type: Array, required: true },
  offset: { type: Number, default: 0 },
  album: Boolean,
})
const player = usePlayerStore()
const { busy, notice, cancel, download, exportComments, moreComments } = useDownloads()

const active = song => (player.loading || !!player.stream) && player.currentSong?.songmid === song.songmid
const playing = song => active(song) && player.isPlaying
const duration = seconds => seconds > 0
  ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
  : ''

function play(song) {
  if (active(song) && !player.currentSongError) player.togglePlay()
  else player.playSong(song, props.songs)
}
</script>

<template>
  <div class="tracks">
    <div v-if="album" class="track-heading">
      <h2>曲目列表</h2>
      <button class="batch" :disabled="busy" @click="download(songs)">
        <Download :size="16" /> 批量下载
      </button>
    </div>
    <ol :start="offset + 1">
      <li v-for="(song, i) in songs" :key="song.songmid" :class="{ active: active(song) }">
        <button class="position" :aria-label="`${playing(song) ? '暂停' : '播放'}${song.name}`" @click="play(song)">
          <span>{{ String(offset + i + 1).padStart(2, '0') }}</span>
          <component :is="playing(song) ? Pause : Play" :size="16" fill="currentColor" />
        </button>
        <NuxtLink v-if="!album && song.albummid" class="art" :to="`/album/${song.albummid}`" :aria-label="`查看专辑 ${song.albumname || song.name}`">
          <Music2 :size="18" />
          <img
            :src="song.albumArt || `https://y.gtimg.cn/music/photo_new/T002R300x300M000${song.albummid}.jpg`"
            alt="" loading="lazy" @error="$event.target.hidden = true"
          >
        </NuxtLink>
        <span v-else-if="!album" class="art"><Music2 :size="18" /></span>
        <div class="details">
          <span class="title" :title="song.name">{{ song.name }}</span>
          <div class="artists">
            <template v-for="(singer, j) in song.singers" :key="singer.mid || singer.name">
              <span v-if="j"> / </span>
              <NuxtLink v-if="singer.mid" :to="`/singer/${singer.mid}`">{{ singer.name }}</NuxtLink>
              <span v-else>{{ singer.name }}</span>
            </template>
            <template v-if="!song.singers?.length">{{ song.singer }}</template>
          </div>
        </div>
        <div v-if="!album" class="record">
          <NuxtLink v-if="song.albummid" :to="`/album/${song.albummid}`">{{ song.albumname }}</NuxtLink>
          <span v-else>{{ song.albumname }}</span>
        </div>
        <span class="duration">{{ duration(song.interval) }}</span>
        <div class="actions">
          <button
            class="icon-button" :aria-pressed="player.isFavorite(song)"
            :title="player.isFavorite(song) ? '取消收藏' : '收藏歌曲'" @click="player.toggleFavorite(song)"
          >
            <Heart :size="17" :fill="player.isFavorite(song) ? 'currentColor' : 'none'" />
          </button>
          <button class="icon-button" :disabled="busy" title="导出评论" @click="exportComments(song)">
            <MessageSquareText :size="17" />
          </button>
          <button class="icon-button" :disabled="busy" title="下载歌曲" @click="download([song])">
            <Download :size="17" />
          </button>
        </div>
      </li>
    </ol>
    <div v-if="notice" role="status" class="notice">
      {{ notice }}
      <button v-if="moreComments" class="more" @click="moreComments()">导出下一批</button>
      <button class="icon-button" :title="busy ? '取消下载' : '关闭'" @click="cancel"><X :size="16" /></button>
    </div>
  </div>
</template>

<style scoped>
.track-heading, .batch, li, .actions, .notice { display: flex; align-items: center; }
.track-heading { justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.track-heading h2 { font-size: 19px; margin: 0; }
.batch { gap: 8px; padding: 8px 0; font-size: 14px; color: var(--muted); }
ol { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--line); }
li {
  gap: clamp(10px, 1.5vw, 22px);
  position: relative;
  padding: 12px 0;
  min-height: 68px;
  color: var(--muted);
  border-bottom: 1px solid var(--line);
  font-size: 14px;
}
.position {
  width: 30px;
  text-align: center;
  font-variant-numeric: tabular-nums;
  font-size: 13px;
  color: inherit;
  display: grid;
  place-items: center;
}
/* The row is a single play target. Links and actions sit above its hit area. */
.position::after { content: ''; position: absolute; inset: 0; z-index: 1; }
.position:focus-visible::after { outline: 2px solid var(--accent); }
a, .actions { position: relative; z-index: 2; }
.position svg, .active .position span, li:hover .position span { display: none; }
.active .position svg, li:hover .position svg { display: block; }
.art { width: 44px; height: 44px; display: grid; place-items: center; border-radius: 5px; background: var(--panel); position: relative; overflow: hidden; }
.art img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.art img[hidden] { display: none; }
.details { flex: 1; min-width: 0; }
.record { flex: .72; min-width: 0; }
.title, .artists, .record { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.title { display: block; color: var(--text); font-weight: 500; font-size: 16px; }
.artists { margin-top: 4px; font-size: 13px; }
.duration { font-size: 13px; font-variant-numeric: tabular-nums; }
.active .title, .active .position, .batch:hover, a:hover, [aria-pressed="true"], li:hover .position { color: var(--accent); }
.notice {
  position: fixed;
  inset: auto auto calc(var(--bar) + env(safe-area-inset-bottom) + 18px) 50%;
  transform: translateX(-50%);
  z-index: 70;
  gap: 12px;
  width: max-content;
  max-width: 92vw;
  padding: 6px 6px 6px 18px;
  color: var(--text);
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 12px;
  box-shadow: 0 8px 32px rgb(0 0 0 / 20%);
  font-size: 14px;
}
.more { color: var(--accent); white-space: nowrap; }
@media (max-width: 740px) {
  .record { display: none; }
  .position { width: 22px; }
  .title { font-size: 15px; }
  .artists { font-size: 12px; }
}
@media (max-width: 560px) {
  .duration { display: none; }
  .art { width: 38px; height: 38px; }
  li { gap: 8px; }
  .actions { margin-right: -6px; }
  .actions .icon-button { width: 34px; }
}
@media (max-width: 370px) {
  li { gap: 6px; }
  .art { width: 32px; height: 32px; }
  .actions .icon-button { width: 32px; }
}
</style>
