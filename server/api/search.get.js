export default musicHandler((event, music) => {
  const { key = '', type = 'song' } = getQuery(event)
  requireMusicParam(typeof key === 'string' && key.length <= 100 && ['song', 'album', 'singer'].includes(type))
  return key.trim() ? music.search(key.trim(), type) : []
})
