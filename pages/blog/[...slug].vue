<template>
  <div class="wrap subpage reading">
    <NuxtLink class="back" to="/blog"><ArrowLeft :size="17" /> 音乐随笔</NuxtLink>
    <p v-if="pending" role="status">正在加载随笔…</p>
    <p v-else-if="error" role="alert">
      <template v-if="error.statusCode === 404">没有找到这篇随笔。</template>
      <template v-else>随笔暂时无法加载。<button @click="refresh()">重试</button></template>
    </p>
    <article v-else-if="doc">
      <header>
        <h1>{{ doc.title }}</h1>
        <time :datetime="doc.date">{{ doc.date.replaceAll('-', '.') }}</time>
      </header>
      <img v-if="doc.cover" class="cover" :src="doc.cover" alt="">
      <div class="prose">
        <template v-for="(block, index) in doc.content" :key="index">
          <div v-if="block.type === 'html'" v-html="block.content" />
          <InlinePlayer v-else-if="block.type === 'player'" :songmid="block.props.songmid" />
        </template>
      </div>
      <NuxtLink class="back end" to="/blog"><ArrowLeft :size="17" /> 返回音乐随笔</NuxtLink>
    </article>
  </div>
</template>

<script setup>
import { ArrowLeft } from 'lucide-vue-next'

definePageMeta({ key: route => route.path })
const { slug } = useRoute().params
const path = Array.isArray(slug) ? slug.join('/') : slug
const { data: doc, pending, error, refresh } = await useFetch(`/api/articles/${encodeURIComponent(path)}`)

if (import.meta.server && error.value) {
  setResponseStatus(useRequestEvent(), error.value.statusCode || 500)
}
useSeoMeta({
  title: () => doc.value?.title || '音乐随笔',
  description: () => doc.value?.description,
})
</script>

<style scoped>
.reading { max-width: 800px; }
.back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 36px;
  color: var(--muted);
  font-size: 14px;
}
.back:hover, button { color: var(--accent); }
.end { margin-top: 24px; }
header { margin: 24px 0 32px; }
h1 { margin: 0 0 14px; font-size: clamp(29px, 4vw, 46px); line-height: 1.3; }
time { font-size: 14px; color: var(--muted); letter-spacing: .06em; }
.cover { display: block; width: 100%; aspect-ratio: 1.85; object-fit: cover; border-radius: 8px; }
.prose {
  margin: clamp(24px, 4vw, 44px) 0 0;
  font-size: clamp(16px, 1.35vw, 18px);
  line-height: 1.95;
  overflow-wrap: anywhere;
}
.prose :deep(h2) {
  margin: 2em 0 .8em;
  padding-top: 1em;
  border-top: 1px solid var(--line);
  font-size: 1.5em;
  line-height: 1.45;
  text-wrap: pretty;
}
.prose :deep(h2 small) {
  display: block;
  margin-top: .35em;
  font: normal .72em/1.45 var(--serif, Georgia, serif);
  color: var(--muted);
}
.prose :deep(h3) { margin: 1.7em 0 .6em; font-size: 1.2em; }
.prose :deep(p) { margin: 0 0 1.25em; }
.prose :deep(a) { color: var(--accent); text-decoration: underline; text-underline-offset: .24em; }
.prose :deep(ul), .prose :deep(ol) { margin: 1em 0; padding-left: 1.3em; }
.prose :deep(li::marker) { color: var(--accent); }
.prose :deep(blockquote) {
  margin: 2em 0;
  padding-left: 1em;
  border-left: 3px solid var(--accent);
  color: var(--muted);
}
.prose :deep(figure) { margin: 2em 0; }
.prose :deep(img) {
  display: block;
  max-width: 100%;
  max-height: 500px;
  margin-inline: auto;
  border-radius: 6px;
}
.prose :deep(figcaption), .prose :deep(.track-caption) {
  margin-top: 12px;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.65;
  text-align: center;
}
</style>
