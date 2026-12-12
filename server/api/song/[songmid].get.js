export default musicHandler((event, music) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  return music.getPlayback(musicMid(event, 'songmid'))
})
