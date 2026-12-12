<template>
  <div class="wrap subpage">
    <p class="eyebrow">Journal</p>
    <h1 class="page-title">音乐随笔</h1>
    <p v-if="pending" role="status">正在加载随笔…</p>
    <p v-else-if="error" role="alert">
      随笔暂时无法加载。<button @click="refresh()">重试</button>
    </p>
    <p v-else-if="!articles?.length">暂无随笔</p>
    <div v-else class="journal">
      <NuxtLink v-for="article in articles" :key="article.slug" :to="`/blog/${article.slug}`" class="entry">
        <img v-if="article.cover" :src="article.cover" alt="">
        <div class="excerpt">
          <time :datetime="article.date">{{ article.date.replaceAll('-', '.') }}</time>
          <h2>{{ article.title }}</h2>
          <p>{{ article.description }}</p>
        </div>
        <ArrowUpRight aria-hidden="true" :size="24" :stroke-width="1.6" />
      </NuxtLink>
    </div>
  </div>
</template>

<script setup>
import { ArrowUpRight } from 'lucide-vue-next'

useSeoMeta({ title: '音乐随笔' })
const { data: articles, pending, error, refresh } = await useFetch('/api/articles')
</script>

<style scoped>
.journal { margin-top: clamp(24px, 4vw, 48px); border-bottom: 1px solid var(--line); }
.entry {
  display: flex;
  align-items: center;
  gap: clamp(20px, 4vw, 60px);
  padding-block: clamp(24px, 3vw, 40px);
  border-top: 1px solid var(--line);
}
.entry img {
  flex: none;
  width: 28%;
  max-width: 332px;
  aspect-ratio: 1.75;
  object-fit: cover;
  border-radius: 8px;
}
.excerpt { flex: 1; }
time { color: var(--muted); font-size: 13px; letter-spacing: .06em; font-variant-numeric: tabular-nums; }
h2 { margin: 12px 0; font-size: clamp(21px, 2.2vw, 32px); line-height: 1.35; }
.excerpt p { margin: 0; max-width: 40em; color: var(--muted); font-size: 15px; line-height: 1.8; }
.entry svg { flex: none; }
h2, .entry svg { transition: color .2s ease; }
.entry:hover h2, .entry:hover svg, button { color: var(--accent); }
@media (max-width: 640px) {
  .entry { display: grid; grid-template-columns: 1fr auto; gap: 16px; }
  .entry img { grid-column: 1 / -1; width: 100%; max-width: none; }
  .entry svg { align-self: start; }
  h2 { margin: 6px 0; }
  .excerpt p { font-size: 14px; }
}
</style>
