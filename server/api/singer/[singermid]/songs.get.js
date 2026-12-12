export default musicHandler((event, music) =>
  music.getSingerSongs(musicMid(event, 'singermid'), musicNumber(getQuery(event).page)))
