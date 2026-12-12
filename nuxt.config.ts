import { fileURLToPath } from 'node:url'

export default defineNuxtConfig({
  compatibilityDate: '2025-05-15',
  devtools: { enabled: false },
  modules: ['@pinia/nuxt'],
  css: ['~/assets/site.css'],
  nitro: {
    serverAssets: [{ baseName: 'content', dir: fileURLToPath(new URL('./content', import.meta.url)) }],
    compressPublicAssets: true,
  },
  app: {
    head: {
      htmlAttrs: { lang: 'zh-CN' },
      link: [{ rel: 'icon', href: '/mark.svg', type: 'image/svg+xml' }],
      meta: [
        { name: 'theme-color', content: '#0e7490' },
        { name: 'description', content: '青衫的音乐空间，收藏摇滚、爵士与古典唱片，分享音乐随笔。' },
      ],
    },
  },
})
