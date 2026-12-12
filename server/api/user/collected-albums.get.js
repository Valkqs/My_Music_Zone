export default musicHandler((_event, music) =>
  music.getFavorites(process.env.QQ_MUSIC_UIN || '', process.env.QQ_MUSIC_COOKIE || ''))
