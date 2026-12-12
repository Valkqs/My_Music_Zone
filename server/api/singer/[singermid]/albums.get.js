export default musicHandler((event, music) =>
  music.getSingerAlbums(musicMid(event, 'singermid'), musicNumber(getQuery(event).page)))
