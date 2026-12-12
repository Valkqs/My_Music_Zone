<template>
  <div>
    <NuxtLoadingIndicator color="#88fae1" :height="2" />
    <header class="masthead">
      <div class="wrap top">
        <NuxtLink class="brand" to="/"><img src="/mark.svg" alt="" width="31" height="31">Valk’s Music Zone</NuxtLink>
        <nav aria-label="主导航">
          <NuxtLink to="/" class="nav-link">首页</NuxtLink>
          <NuxtLink to="/music" class="nav-link" :class="{ active: isLibrary }">音乐库</NuxtLink>
          <NuxtLink to="/blog" class="nav-link" :class="{ active: route.path.startsWith('/blog/') }">音乐随笔</NuxtLink>
        </nav>
        <div class="tools">
          <form role="search" @submit.prevent="search">
            <Search :size="17" aria-hidden="true"/>
            <input ref="box" v-model="query" type="search" maxlength="80" aria-label="搜索音乐" placeholder="搜索歌曲、歌手、专辑" />
            <kbd v-if="!query">/</kbd>
          </form>
          <NuxtLink class="mobile-search icon-button" to="/music?focus=1" aria-label="搜索音乐"><Search :size="21"/></NuxtLink>
          <button class="avatar" aria-label="关于青衫" @click="about.showModal()">
            <img src="/avatar.jpg" width="36" height="36" alt="青衫">
          </button>
        </div>
      </div>
    </header>
    <main><NuxtPage /></main>
    <GlobalPlayer />
    <dialog ref="about" aria-labelledby="about-title" @click.self="about.close()">
      <div class="biography">
        <button aria-label="关闭" class="icon-button close" @click="about.close()"><X :size="20"/></button>
        <img src="/avatar.jpg" width="80" height="80" alt="">
        <h2 id="about-title">你好，我是青衫</h2>
        <p>我喜欢摇滚、爵士和古典乐。这里放着我常听的唱片，也记下我在音乐里听到的故事。</p>
        <p>希望你在这里找到一首喜欢的歌。</p>
      </div>
    </dialog>
  </div>
</template>

<script setup>
import { Search, X } from 'lucide-vue-next'
const route = useRoute()
const box = ref(null)
const about = ref(null)
const query = ref('')
const isLibrary = computed(() => /^\/(album|singer)\//.test(route.path))
useHead({ titleTemplate: title => title ? title + ' · Valk’s Music Zone' : 'Valk’s Music Zone' })

function search() {
  const q = query.value.trim()
  if (!q) return box.value.focus()
  navigateTo({ path: '/music', query: { q } })
  query.value = ''
  box.value.blur()
}
function shortcut(e) {
  if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || about.value.open ||
      e.target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || !box.value.offsetWidth) return
  e.preventDefault()
  box.value.focus()
}
onMounted(() => window.addEventListener('keydown', shortcut))
onUnmounted(() => window.removeEventListener('keydown', shortcut))
</script>

<style scoped>
.masthead { border-bottom: 1px solid #ffffff24; background: var(--bg) }
.top, .brand, .tools, form, nav, .nav-link { display: flex; align-items: center }
.top { height: 76px; justify-content: space-between; gap: 28px }
.brand { gap: 11px; font: bold 24px/1.15 var(--serif); letter-spacing: -.035em; white-space: nowrap }
nav { align-self: stretch; gap: clamp(28px, 3vw, 50px) }
.nav-link { position: relative; font-size: 15px; height: 100%; color: #d3ecf2; white-space: nowrap }
.nav-link:hover, .nav-link.router-link-exact-active, .active { color: white; font-weight: 600 }
.nav-link.router-link-exact-active::after, .active::after {
  content: ""; height: 3px; border-radius: 2px; position: absolute; bottom: 0;
  left: 50%; width: 24px; transform: translateX(-50%); background: var(--accent)
}
.tools { gap: 22px }
form { color: var(--muted); gap: 9px; padding: 0 13px 0 15px; border-radius: 22px; background: #043d532d; height: 37px; width: clamp(214px, 18vw, 270px) }
input { font-size: 13px; width: 100%; min-width: 0; outline: none; color: white }
form:focus-within { box-shadow: 0 0 0 1px var(--accent) }
kbd { font: 13px/18px system-ui; padding: 0 5px; border: 1px solid #ffffff50; border-radius: 4px }
.avatar img, .biography img { border-radius: 50% }
.avatar { border-radius: 50%; box-shadow: 0 0 0 1px #ffffff80 }
.mobile-search { display: none }
dialog { width: min(400px,90%); padding: 0; background: var(--panel); color: white; border: 1px solid var(--line); border-radius: 16px }
dialog::backdrop { background: #002c3b88 }
.biography { padding: 36px; font-size: 15px; line-height: 1.85 }
.biography h2 { font: bold 26px var(--serif); margin: 18px 0 }
.biography p { margin-top: 10px; color: var(--muted) }
.close { position: absolute; right: 12px; top: 12px }
@media (max-width: 920px) {
  form { display: none }
  .mobile-search { display: inline-flex }
  .tools { gap: 12px }
  .top { height: 66px }
}
@media (max-width: 685px) {
  .top { flex-wrap: wrap; height: auto; gap: 0; padding-top: 14px }
  .brand { font-size: 21px; gap: 8px }
  .brand img { width: 27px; height: 27px }
  .avatar img { width: 31px; height: 31px }
  nav { order: 3; width: 100%; height: 48px; gap: 32px }
  .nav-link { font-size: 14px }
}
@media (max-width: 350px) {
  .brand { font-size: 18px }
  .tools { gap: 4px }
}
</style>
