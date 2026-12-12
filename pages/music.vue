<template>
  <section class="wrap subpage">
    <h1 class="page-title">音乐库</h1>
    <form class="search" role="search" @submit.prevent="submit">
      <Search :size="23" />
      <input v-model="query" type="search" maxlength="80" ref="field" placeholder="搜索歌曲、歌手、专辑" aria-label="搜索关键词" />
      <button class="primary">搜索</button>
    </form>
    <nav aria-label="搜索类型">
      <button v-for="(label, name) in types" :key="name" :aria-pressed="mode === name" @click="select(name)">{{ label }}</button>
      <button class="likes" :aria-pressed="mode === 'likes'" @click="select('likes')"><Heart :size="16"/>我喜欢</button>
    </nav>
    <template v-if="mode === 'likes'">
      <TrackList v-if="player.favorites.length" :songs="player.favorites"/>
      <p class="message" v-else>点击歌曲旁的心形，就能把它收藏到这台设备。</p>
    </template>
    <template v-else-if="keyword">
      <p class="message" v-if="pending" role="status">正在搜索…</p>
      <p class="message" v-else-if="error" role="alert">搜索暂时不可用，<button @click="refresh()">再试一次</button></p>
      <p class="message" v-else-if="!results?.length">没找到与「{{ keyword }}」相关的{{ types[mode] }}，试试其他关键词。</p>
      <TrackList v-else-if="mode === 'song'" :songs="results"/>
      <div class="album-grid" v-else-if="mode === 'album'">
        <AlbumCard v-for="album of results" :key="album.album_mid" :album="album"/>
      </div>
      <div class="album-grid" v-else>
        <NuxtLink class="singer" v-for="artist of results" :key="artist.singer_mid" :to="'/singer/' + artist.singer_mid">
          <div><UserRound :size="42" /><img :src="artist.singer_pic" loading="lazy" alt="" @error="$event.target.hidden = true"></div>
          {{ artist.singer_name }}
        </NuxtLink>
      </div>
    </template>
    <template v-else>
      <template v-if="mode === 'album' || mode === 'song'">
        <h2>唱片架</h2>
        <div class="album-grid">
          <AlbumCard v-for="album of albums" :key="album.album_mid" :album="album"/>
        </div>
      </template>
      <template v-if="mode === 'song'">
        <h2>精选曲目</h2>
        <TrackList :songs="selections"/>
      </template>
      <template v-if="mode === 'singer'">
        <h2>音乐人</h2>
        <div class="names">
          <NuxtLink v-for="artist in artists" :key="artist.mid" :to="'/singer/' + artist.mid" class="secondary">{{ artist.name }}</NuxtLink>
        </div>
      </template>
    </template>
  </section>
</template>

<script setup>
import { Heart, Search, UserRound } from 'lucide-vue-next'
import { recordShelf, selections } from '~/utils/collection'
import { usePlayerStore } from '~/stores/player'
useSeoMeta({ title: '音乐库' })
const types = { song: '歌曲', album: '专辑', singer: '歌手' }
const player = usePlayerStore()
const route = useRoute()
const field = ref(null)
const mode = computed(() => ['album', 'singer', 'likes'].includes(route.query.type) ? route.query.type : 'song')
const keyword = computed(() => typeof route.query.q === 'string' ? route.query.q.trim().slice(0, 80) : '')
const query = ref(keyword.value)
const artists = [...new Map(selections.map(s => [s.singer, s.singers[0]])).values(), { mid: '003GTrdR2M8Dvd', name: '万能青年旅店' }]

const { data: recent } = await useFetch('/api/user/collected-albums', { retry: 0 })
const albums = computed(() => recent.value?.length ? recent.value : recordShelf)
const { data: results, error, pending, refresh } = await useAsyncData(
  () => 'search:' + mode.value + ':' + keyword.value,
  () => keyword.value && mode.value !== 'likes'
    ? $fetch('/api/search', { params: { key: keyword.value, type: mode.value }, retry: 0 })
    : Promise.resolve([]),
  { lazy: true },
)
function select(type) {
  const q = type === 'likes' ? '' : query.value.trim()
  navigateTo({ path: '/music', query: { q: q || undefined, type: type === 'song' ? undefined : type } })
}
function submit() {
  if (mode.value !== 'likes' && keyword.value && keyword.value === query.value.trim()) refresh()
  else select(mode.value === 'likes' ? 'song' : mode.value)
}
watch(keyword, q => { query.value = q })
function focusSearch() { if (route.query.focus) field.value?.focus() }
onMounted(focusSearch)
watch(() => route.query.focus, focusSearch)
</script>

<style scoped>
.search, nav, nav button, .names { display: flex; align-items: center }
.search { gap: 16px; max-width: 740px; margin: 30px 0 20px; background: #06485a55; padding: 7px 8px 7px 22px; border-radius: 36px }
.search:focus-within { box-shadow: 0 0 0 1px var(--accent) }
input { outline: none; flex: 1; min-width: 0; font-size: 17px }
nav { gap: 30px; margin-bottom: 30px; border-bottom: 1px solid var(--line) }
nav button { gap: 7px; font-size: 16px; border-bottom: 2px solid transparent; padding: 14px 0; color: var(--muted) }
nav button[aria-pressed=true] { color: white; font-weight: 600; border-color: var(--accent) }
.likes { margin-left: auto }
.message { padding: 60px 0; text-align: center; color: var(--muted); overflow-wrap: anywhere }
.message button, .singer:hover { color: var(--accent) }
h2 { margin: 36px 0 20px; font-size: 21px }
.names { gap: 15px; flex-wrap: wrap }
.singer { text-align: center }
.singer div { background: var(--panel); position: relative; display: grid; place-items: center; aspect-ratio: 1; border-radius: 50%; overflow: hidden; margin-bottom: 15px }
.singer img { position: absolute; width: 100%; height: 100%; inset: 0 }
.singer img[hidden] { display: none }
@media(max-width: 580px) {
  nav { gap: 20px }
  nav button { font-size: 14px }
  .search { gap: 8px; padding: 5px 6px 5px 14px; margin-top: 20px }
  input { font-size: 16px }
  .primary { padding-inline: 16px; min-height: 38px; font-size: 14px }
}
</style>
