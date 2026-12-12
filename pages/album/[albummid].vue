<script setup>
import { Disc3, Play } from 'lucide-vue-next'
import { usePlayerStore } from '~/stores/player'

const player = usePlayerStore()
const { albummid } = useRoute().params
const { data, pending, error, refresh } = await useLazyFetch(`/api/album/${encodeURIComponent(albummid)}`)
const album = computed(() => data.value?.albumInfo)
const songs = computed(() => data.value?.songList || [])
useSeoMeta({ title: () => album.value?.name || '专辑' })
</script>

<template>
  <div class="wrap subpage">
    <p v-if="pending" role="status">正在加载专辑…</p>
    <div v-else-if="error || !album" role="alert">
      <p>暂时无法读取这张专辑。</p>
      <button class="secondary" @click="refresh()">重试</button>
    </div>
    <template v-else>
      <header class="album">
        <div class="cover">
          <Disc3 :size="48" />
          <img v-if="album.picUrl" :src="album.picUrl" :alt="album.name" @error="$event.target.hidden = true">
        </div>
        <div>
          <div class="eyebrow">专辑</div>
          <h1 class="page-title">{{ album.name }}</h1>
          <p class="artists">
            <template v-for="(singer, i) of album.singers" :key="singer.mid || singer.name">
              <span v-if="i"> / </span>
              <NuxtLink v-if="singer.mid" :to="`/singer/${singer.mid}`">{{ singer.name }}</NuxtLink>
              <span v-else>{{ singer.name }}</span>
            </template>
          </p>
          <p class="meta"><span v-if="album.publicTime">{{ album.publicTime }} 发行 · </span>{{ songs.length }} 首歌曲</p>
          <button v-if="songs.length" class="primary" @click="player.playSong(songs[0], songs)">
            <Play :size="16" fill="currentColor" /> 播放全部
          </button>
        </div>
      </header>
      <TrackList v-if="songs.length" :songs="songs" album />
      <p v-else>这张专辑暂无可用曲目。</p>
    </template>
  </div>
</template>

<style scoped>
.album {
  display: grid;
  grid-template-columns: clamp(190px, 22vw, 290px) minmax(0, 1fr);
  align-items: center;
  gap: clamp(25px, 4vw, 64px);
  margin-bottom: clamp(30px, 5vw, 66px);
  overflow-wrap: anywhere;
}
.cover {
  display: grid;
  place-items: center;
  position: relative;
  aspect-ratio: 1;
  background: var(--panel);
  border-radius: 10px;
  overflow: hidden;
  color: var(--muted);
  box-shadow: 0 16px 38px rgb(0 0 0 / 15%);
}
.cover img { position: absolute; width: 100%; height: 100%; object-fit: cover; }
.cover img[hidden] { display: none; }
.album .page-title { margin: 10px 0 14px; text-wrap: balance; }
.artists { margin: 0; font-size: 17px; }
.artists a:hover { color: var(--accent); }
.meta { margin: 8px 0 24px; color: var(--muted); font-size: 14px; }
@media (max-width: 640px) {
  .album { grid-template-columns: minmax(0, 1fr); justify-items: center; text-align: center; }
  .cover { width: min(52vw, 220px); }
  .album .page-title { margin-block: 8px 10px; font-size: clamp(25px, 7vw, 36px); }
  .meta { margin-bottom: 18px; }
}
</style>
