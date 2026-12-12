// The six sleeves on the original homepage, matched to QQ Music releases.
// The player queue contains only selections with a public stream or preview.
const records = [
  ['000PYepk3k0ByX', 'The Dark Side of the Moon', 'Pink Floyd', 'darkside', '0003JU6A2qkt9w', '001JKtPQ27PCwk', 'Time', 413],
  ['003QqFAL2mSI6J', 'Relayer', 'Yes', 'album1', '0010fzUH2arDkU', '003ulB8B454sSL', 'To Be Over', 547],
  ['003RbCuO2FTn7V', '冀西南林路行', '万能青年旅店', 'album6'],
  ['000rYMQ21IgaIR', 'OK Computer', 'Radiohead', 'album5', '001p8NfF28OLt8', '001MgDYd1hfoEh', 'No Surprises', 229],
  ['003ZzGcT2J0fxL', 'Systematic Chaos', 'Dream Theater', 'album3', '003QOMQs4QM1Jc', '001OM7e91ii3jP', 'Constant Motion', 415],
  ['001hqZsA2OaioK', 'Memento z banalnym tryptykiem', 'SBB', 'album2', '002ncSfe3csFH7', '000WedYZ0j6CvK', 'Memento z banalnym tryptykiem', 1253],
]

export const recordShelf = records.map(([album_mid, album_name, singer_name, cover]) =>
  ({ album_mid, album_name, singer_name, album_pic: '/records/' + cover + '.webp' }))

// Also include the two full-length tracks featured in the psychedelic rock essay.
const journalTracks = [
  ['000AdRxn3tp9PP', 'The Madcap Laughs', 'Syd Barrett', null, '0038f88p3HOJ68', '001EEDeg2VEQZS', 'Golden Hair', 119],
  ['002u0ST73MYdjb', 'Ummagumma (Remaster)', 'Pink Floyd', null, '0003JU6A2qkt9w', '001sel9j21RQHk', 'Careful with That Axe, Eugene (Live)', 529],
]

export const selections = records.concat(journalTracks).filter(record => record[5]).map(
  ([albummid, albumname, singer, cover, mid, songmid, name, interval]) => ({
    type: 'song', name, songmid, interval, singer, singers: [{ mid, name: singer }],
    albumname, albummid, albumArt: cover ? '/records/' + cover + '.webp'
      : 'https://y.gtimg.cn/music/photo_new/T002R500x500M000' + albummid + '.jpg',
  }))
