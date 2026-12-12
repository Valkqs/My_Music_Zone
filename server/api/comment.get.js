export default musicHandler((event, music) => {
  const { id, pageNo, pageSize, type, biztype } = getQuery(event)
  const kind = musicNumber(biztype, 1, 5)
  requireMusicParam(typeof id === 'string' && (/^\d{1,15}$/.test(id) || (kind === 1 && music.validMid(id))))
  return music.getComments(id, musicNumber(pageNo, 1, 1000000), musicNumber(pageSize, 20, 20), musicNumber(type, 0, 1, 0), kind)
})
