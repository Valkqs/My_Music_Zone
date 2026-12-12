<template>
  <div>
    <section class="intro">
      <img class="river" src="/river.webp" fetchpriority="high" alt="">
      <div class="wrap welcome">
        <h1>你好，我是青衫</h1>
        <p>在这里，分享我喜欢的摇滚、爵士与古典乐。</p>
        <button class="primary" @click="listen"><Play :size="16" fill="currentColor"/> 随便听听</button>
      </div>
    </section>
    <div class="wrap home">
      <section>
        <div class="heading">
          <h2>{{ recent?.length ? '最近收藏' : '我的唱片架' }}</h2>
          <div class="switch" v-if="!recent?.length">
            <button class="icon-button" aria-label="专辑视图" :aria-pressed="!asList" @click="asList = false"><LayoutGrid :size="19"/></button>
            <button class="icon-button" aria-label="曲目视图" :aria-pressed="asList" @click="asList = true"><ListMusic :size="20"/></button>
          </div>
          <NuxtLink v-else to="/music">全部专辑 <ArrowRight :size="16"/></NuxtLink>
        </div>
        <TrackList v-if="asList" :songs="selections" />
        <div v-else class="album-grid">
          <AlbumCard v-for="album of albums" :key="album.album_mid" :album="album" />
        </div>
      </section>
      <section v-if="articles?.length" class="journal">
        <div class="heading">
          <h2>音乐随笔</h2>
          <NuxtLink to="/blog">全部随笔 <ArrowRight :size="16"/></NuxtLink>
        </div>
        <div class="entries">
          <NuxtLink class="note" v-for="a of articles.slice(0,2)" :key="a.slug" :to="'/blog/' + a.slug">
            <img v-if="a.cover" width="130" height="88" :src="a.cover" alt="" loading="lazy">
            <div><time :datetime="a.date">{{ a.date.replaceAll('-', '.') }}</time><h3>{{ a.title }}</h3></div>
          </NuxtLink>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ArrowRight, LayoutGrid, ListMusic, Play } from 'lucide-vue-next'
import { usePlayerStore } from '~/stores/player'
import { recordShelf, selections } from '~/utils/collection'
const player = usePlayerStore()
const asList = ref(false)
const [{ data: recent }, { data: articles }] = await Promise.all([
  useFetch('/api/user/collected-albums', { retry: 0 }),
  useFetch('/api/articles'),
])
const albums = computed(() => recent.value?.length ? recent.value.slice(0, 6) : recordShelf)

function listen() {
  const choices = selections.filter(item => item.songmid !== player.currentSong?.songmid)
  const track = choices[Math.floor(Math.random() * choices.length)]
  player.playSong(track, selections)
}
</script>

<style scoped>
.intro { position: relative; isolation: isolate; display: grid; align-items: center; min-height: clamp(288px,24.5vw,392px) }
.river, .intro::after { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1 }
.river { object-position: 50% 54% }
.intro::after { content: ''; background: linear-gradient(90deg, #074d64da 0%, #08576e88 35%, #0b56711a 76%), linear-gradient(0deg,#0753714d,transparent 58%) }
.welcome { padding-block: 48px }
h1 { font-family: var(--serif); font-size: clamp(38px, 3.65vw, 58px); letter-spacing: .035em; line-height: 1.3; font-weight: 600 }
.welcome p { margin: 13px 0 29px; font-size: clamp(15px,1.22vw,18px); line-height: 1.8; letter-spacing: .04em; color: #eefbff }
.welcome .primary { padding-inline: 24px }
.home { padding: clamp(28px,2.4vw,42px) 0 64px }
.heading, .switch, .heading a, .note { display: flex; align-items: center }
.heading { margin-bottom: 20px; justify-content: space-between }
.heading h2 { font-size: clamp(21px,1.7vw,26px); letter-spacing: .025em; font-weight: 600 }
.heading a { gap: 8px; font-size: 14px; color: var(--muted) }
.heading a:hover, .note:hover h3 { color: var(--accent) }
.switch { gap: 4px }
.switch button { border-radius: 7px; color: var(--muted) }
.switch [aria-pressed=true] { color: white; background: #ffffff20 }
.journal { margin-top: clamp(38px,3.8vw,60px); border-top: 1px solid var(--line); padding-top: 32px }
.entries { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 28px }
.note { gap: 20px }
.note img { border-radius: 5px }
.note time { color: var(--muted); font-size: 13px; letter-spacing: .05em }
.note h3 { font-size: clamp(17px,1.45vw,22px); margin-top: 8px; font-weight: 500 }
@media (min-width: 541px) and (max-width: 1040px) { .album-grid { grid-template-columns: repeat(3,minmax(0,1fr)) } }
@media (min-width: 1041px) and (max-height: 840px) {
  .intro { min-height: clamp(228px, calc(100svh - 14vw - 325px), 24vw) }
  .welcome { padding-block: 28px }
  h1 { font-size: 42px }
  .welcome p { margin: 8px 0 20px }
  .home { padding-top: 20px }
  .heading { margin-bottom: 14px }
}
@media (max-width: 830px) { .entries { grid-template-columns: 1fr } }
@media (max-width: 600px) {
  .intro { min-height: 260px }
  .river { object-position: 75% 50% }
  .intro::after { background: linear-gradient(90deg,#074d64da,#074d6499 65%,#074d6440) }
  .welcome p { font-size: 14px; margin: 10px 0 24px; letter-spacing: 0 }
  .welcome .primary { font-size: 14px; padding: 9px 18px; min-height: 40px }
  .heading { margin-bottom: 14px }
  .note img { width: 30%; height: 72px }
  .note { gap: 14px }
  .entries { gap: 18px }
}
</style>
