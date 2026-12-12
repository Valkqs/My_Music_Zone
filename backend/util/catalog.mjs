// Adapted from jsososo/QQMusicApi 13b08af, GPL-3.0. Shared by the original
// Express routes and the read-only Nitro adapter. No runtime dependencies.
const musicUrl = 'https://u.y.qq.com/cgi-bin/musicu.fcg'
const cgi = 'https://c.y.qq.com'

function rpc(name, module, method, param, comm = { ct: 24, cv: 0 }) {
  return {
    url: musicUrl,
    data: {
      g_tk: 5381,
      format: 'json',
      data: JSON.stringify({ comm, [name]: { module, method, param } }),
    },
  }
}

export function search(key, t, pageNo = 1, pageSize = 20) {
  return {
    url: cgi + '/soso/fcgi-bin/client_search_cp',
    data: { format: 'json', n: pageSize, p: pageNo, w: key, cr: 1, g_tk: 5381, t },
    headers: { Referer: 'https://y.qq.com/' },
  }
}

export function suggestions(key) {
  return {
    url: cgi + '/splcloud/fcgi-bin/smartbox_new.fcg',
    data: { key, format: 'json' },
  }
}

export function albumSongs(albumMid) {
  return rpc('albumSonglist', 'music.musichallAlbum.AlbumSongList', 'GetAlbumSongList',
    { albumMid, albumID: 0, begin: 0, num: 999, order: 2 }, { ct: 24, cv: 10000 })
}

export function albumDetails(albumMid) {
  return rpc('albumInfo', 'music.musichallAlbum.AlbumInfoServer', 'GetAlbumDetail', { albumMid })
}

export function singerAlbums(singermid, page = 1, num = 20) {
  return rpc('singerAlbum', 'music.web_singer_info_svr', 'get_singer_album',
    { singermid, order: 'time', begin: (page - 1) * num, num: Number(num), exstatus: 1 })
}

export function singerSongs(singermid, page = 1, num = 20) {
  return rpc('singer', 'music.web_singer_info_svr', 'get_singer_detail_info',
    { sort: 5, singermid, sin: (page - 1) * num, num: Number(num) })
}

export function songDetails(songmid) {
  return rpc('songinfo', 'music.pf_song_detail_svr', 'get_song_detail_yqq', { song_mid: songmid })
}

// Only public playback permissions. Never distribute an account's private media URLs.
export function stream(track, preview) {
  const param = {
    guid: String(Math.floor(Math.random() * 1e10)),
    songmid: [track.mid], songtype: [track.type || 0],
    uin: '0', loginflag: 0, platform: '20',
  }
  if (preview) param.filename = ['RS02' + track.file.media_mid + '.mp3']
  return rpc('req_0', 'vkey.GetVkeyServer', 'CgiGetVkey', param,
    { ct: 24, cv: 0, uin: 0, format: 'json' })
}

export function comments(id, pageNo, pageSize, type, biztype, loginUin) {
  const cmd = [8, [1, 5].includes(Number(biztype)) ? 6 : 9][type]
  return {
    url: cgi + '/base/fcgi-bin/fcg_global_comment_h5.fcg',
    data: { format: 'json', biztype, topid: id, loginUin, cmd, pagenum: pageNo - 1, pagesize: pageSize },
  }
}

export function favorites(userid, pageNo = 1, pageSize = 30) {
  return {
    url: cgi + '/fav/fcgi-bin/fcg_get_profile_order_asset.fcg',
    data: {
      format: 'json', ct: 20, cid: 205360956, userid, reqtype: 2,
      sin: (pageNo - 1) * pageSize, ein: pageNo * pageSize - 1,
    },
  }
}
