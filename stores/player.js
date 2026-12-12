import { defineStore } from 'pinia'
import { selections } from '~/utils/collection'

const libraryKey = 'music-zone:favorites'

export const usePlayerStore = defineStore('player', {
  state: () => ({
    playlist: selections.slice(), currentSongIndex: 0,
    isPlaying: false, loading: false, currentSongError: '',
    requestId: 0, stream: null, favorites: [],
  }),
  getters: {
    currentSong: state => state.playlist[state.currentSongIndex],
    isFavorite: state => song => state.favorites.some(item => item.songmid === song.songmid),
  },
  actions: {
    restoreFavorites() {
      try {
        const saved = JSON.parse(localStorage.getItem(libraryKey) || '[]')
        if (Array.isArray(saved)) this.favorites = saved.filter(item => /^[a-zA-Z0-9]{8,32}$/.test(item?.songmid))
      } catch { /* Storage is optional in private windows. */ }
    },
    toggleFavorite(song) {
      this.favorites = this.isFavorite(song)
        ? this.favorites.filter(item => item.songmid !== song.songmid)
        : [song, ...this.favorites]
      try { localStorage.setItem(libraryKey, JSON.stringify(this.favorites)) } catch { /* Keep this session's list. */ }
    },
    async playSong(song, list) {
      if (!song?.songmid) return
      const requestId = ++this.requestId
      if (list?.length) this.playlist = list.slice()
      if (!this.playlist.some(item => item.songmid === song.songmid)) this.playlist = [song, ...this.playlist]
      this.currentSongIndex = this.playlist.findIndex(item => item.songmid === song.songmid)
      this.currentSongError = ''
      this.loading = true
      this.isPlaying = false
      this.stream = null
      try {
        const data = await $fetch('/api/song/' + song.songmid, { retry: 0 })
        if (requestId !== this.requestId) return
        if (!data?.url) this.currentSongError = '暂不可播'
        else {
          this.stream = data
          this.isPlaying = true
        }
      } catch {
        if (requestId === this.requestId) this.currentSongError = '连接失败'
      } finally {
        if (requestId === this.requestId) this.loading = false
      }
    },
    togglePlay() {
      if (this.loading) return
      if (!this.stream || this.currentSongError) this.playSong(this.currentSong)
      else this.isPlaying = !this.isPlaying
    },
    skip(step) {
      const n = this.playlist.length
      if (n) this.playSong(this.playlist[(this.currentSongIndex + step + n) % n])
    },
  },
})
