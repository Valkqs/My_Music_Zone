import { recordShelf, selections } from '~/utils/collection'

export default musicHandler(async (event, music) => {
  const { key = '', type = 'song' } = getQuery(event)
  requireMusicParam(typeof key === 'string' && key.length <= 100 && ['song', 'album', 'singer'].includes(type))
  const term = key.trim().toLowerCase()
  if (!term) return []
  const results = await music.search(key.trim(), type)
  // Always make the site's own records discoverable, including out-of-print albums.
  if (type === 'singer') return results
  const id = type === 'album' ? 'album_mid' : 'songmid'
  const name = type === 'album' ? 'album_name' : 'name'
  const collection = type === 'album' ? recordShelf : selections
  const extra = collection.filter(item => item[name].toLowerCase().includes(term) &&
    !results.some(hit => hit[id] === item[id]))
  return [...extra, ...results].slice(0, 20)
})
