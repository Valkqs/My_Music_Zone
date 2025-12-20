# Valk's Music Zone

A personal music space built with Nuxt 3, featuring music search, playback, album collections, and blog functionality.

## 🎵 About

Valk's Music Zone is a full-stack web application that serves as a personal music discovery and sharing platform. It allows users to search for songs, albums, and artists, play music with a global player, browse album collections, and read music-related blog posts.

## ✨ Features

- **Music Search**: Search for songs, albums, and artists with real-time results
- **Global Music Player**: Fixed-bottom player with play/pause, next/previous, and progress controls
- **Album Collections**: Browse and view recently collected albums with beautiful card layouts
- **Blog System**: Markdown-based blog powered by Nuxt Content for sharing music stories
- **Responsive Design**: Modern, mobile-friendly UI built with Tailwind CSS
- **Image Optimization**: Cloudinary integration for optimized image delivery
- **Type Safety**: Full TypeScript support for better development experience

## 🛠️ Tech Stack

- **Framework**: [Nuxt 3](https://nuxt.com/) (v3.12.3) - Vue 3 full-stack framework
- **UI Framework**: Vue 3 with Composition API
- **State Management**: [Pinia](https://pinia.vuejs.org/) via `@pinia/nuxt`
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) (via CDN)
- **Content Management**: [Nuxt Content](https://content.nuxtjs.org/) for Markdown blog posts
- **Image CDN**: [Cloudinary](https://cloudinary.com/) via `@nuxtjs/cloudinary`
- **Type System**: TypeScript
- **Package Manager**: pnpm
- **Markdown Processing**: `marked` and `front-matter`

## 📦 Setup

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm (recommended)
pnpm install

# yarn
yarn install

# bun
bun install
```

## 🚀 Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

## 🏗️ Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

## 📚 Learn More

- [Nuxt Documentation](https://nuxt.com/docs/getting-started/introduction)
- [Nuxt Deployment Documentation](https://nuxt.com/docs/getting-started/deployment)
- [Vue 3 Documentation](https://vuejs.org/)
- [Pinia Documentation](https://pinia.vuejs.org/)

## 📝 Project Structure

```
├── components/          # Vue components (AlbumCard, GlobalPlayer, etc.)
├── content/            # Markdown blog posts
├── pages/              # Nuxt pages (routes)
├── server/             # Server API routes
├── stores/             # Pinia stores (player state)
├── public/             # Static assets
└── nuxt.config.ts      # Nuxt configuration
```

---

Built with ❤️ using Nuxt 3
