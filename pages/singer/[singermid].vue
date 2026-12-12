<script setup>
import { Play, UserRound } from 'lucide-vue-next'
import { usePlayerStore } from '~/stores/player'

const player = usePlayerStore()
const singerURL = `/api/singer/${encodeURIComponent(useRoute().params.singermid)}`
const expanded = ref(false)
const tab = ref('songs')
const tabs = ref(null)
const pages = reactive({ songs: 1, albums: 1 })

const [profile, tracks] = await Promise.all([
  useLazyFetch(singerURL),
  useLazyFetch(() => `${singerURL}/songs?page=${pages.songs}`),
])
const { data: singer, pending, error } = profile
const { data: songs } = tracks
const records = await useLazyFetch(() => `${singerURL}/albums?page=${pages.albums}`, { immediate: false })
const current = computed(() => tab.value === 'songs' ? tracks : records)
const collection = computed(() => current.value.data.value)
const shortBio = computed(() => (singer.value?.desc?.length || 0) > 120 && !expanded.value)
useSeoMeta({ title: () => singer.value?.name || '歌手' })

function showAlbums() {
  tab.value = 'albums'
  if (records.status.value === 'idle') records.execute()
}

function changePage(page) {
  pages[tab.value] = page
  tabs.value?.scrollIntoView({ block: 'start' })
}
</script>

<template>
  <div class="wrap subpage">
    <p v-if="pending" role="status">正在加载歌手…</p>
    <div v-else-if="error || !singer" role="alert">
      <p>暂时无法读取歌手信息。</p>
      <button class="secondary" @click="profile.refresh()">重试</button>
    </div>
    <template v-else>
      <header class="singer">
        <div class="portrait">
          <UserRound :size="45" />
          <img v-if="singer.pic" :src="singer.pic" :alt="singer.name" @error="$event.target.hidden = true">
        </div>
        <div>
          <div class="eyebrow">歌手</div>
          <h1 class="page-title">{{ singer.name }}</h1>
          <p v-if="singer.desc" class="bio">
            {{ shortBio ? singer.desc.slice(0, 110) + '…' : singer.desc }}
            <button v-if="singer.desc.length > 120" :aria-expanded="expanded" @click="expanded = !expanded">
              {{ expanded ? '收起' : '展开' }}
            </button>
          </p>
          <button
            v-if="songs?.list.length" class="primary" :disabled="tracks.pending.value"
            @click="player.playSong(songs.list[0], songs.list)"
          >
            <Play :size="16" fill="currentColor" /> 播放热门歌曲
          </button>
        </div>
      </header>

      <nav ref="tabs" aria-label="歌手作品">
        <button :aria-pressed="tab === 'songs'" @click="tab = 'songs'">热门歌曲</button>
        <button :aria-pressed="tab === 'albums'" @click="showAlbums">专辑</button>
      </nav>
      <p v-if="current.pending.value" role="status">正在加载作品…</p>
      <div v-else-if="current.error.value" role="alert">
        <p>暂时无法加载作品。</p>
        <button class="secondary" @click="current.refresh()">重试</button>
      </div>
      <template v-else-if="collection?.list.length">
        <TrackList v-if="tab === 'songs'" :songs="collection.list" :offset="(collection.currentPage - 1) * 20" />
        <div v-else class="album-grid">
          <AlbumCard v-for="album in collection.list" :key="album.album_mid" :album="album" />
        </div>
        <Pagination :current-page="collection.currentPage" :total-pages="collection.totalPages" @page-changed="changePage" />
      </template>
      <p v-else>尚无{{ tab === 'songs' ? '热门歌曲' : '专辑' }}。</p>
    </template>
  </div>
</template>

<style scoped>
.singer {
  display: grid;
  grid-template-columns: clamp(180px, 20vw, 260px) minmax(0, 1fr);
  align-items: center;
  gap: clamp(25px, 4vw, 64px);
  margin-bottom: clamp(30px, 5vw, 66px);
  overflow-wrap: anywhere;
}
.portrait {
  display: grid;
  place-items: center;
  position: relative;
  aspect-ratio: 1;
  background: var(--panel);
  border-radius: 50%;
  overflow: hidden;
  color: var(--muted);
}
.portrait img { position: absolute; width: 100%; height: 100%; object-fit: cover; }
.portrait img[hidden] { display: none; }
.singer .page-title { margin: 10px 0 18px; }
.bio { max-width: 760px; white-space: pre-line; font-size: 15px; line-height: 1.8; margin: 0 0 22px; color: var(--muted); }
.bio button { color: var(--accent); }
nav { display: flex; gap: 30px; scroll-margin-top: 90px; margin-bottom: 20px; }
nav button { padding: 8px 0; font-size: 18px; font-weight: 600; color: var(--muted); border-bottom: 2px solid transparent; }
nav button[aria-pressed="true"] { border-color: var(--accent); color: var(--text); }
@media (max-width: 640px) {
  .singer { grid-template-columns: minmax(0, 1fr); justify-items: center; text-align: center; }
  .portrait { width: min(40vw, 170px); }
  .singer .page-title { margin-block: 8px 12px; font-size: clamp(25px, 7vw, 36px); }
  .bio { text-align: left; font-size: 14px; }
}
</style>
