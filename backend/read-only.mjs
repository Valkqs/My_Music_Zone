// Public read-only facade for Nuxt. Never initialize Express, global cookies,
// file-backed statistics, or the upstream write / admin routes in production.
import * as query from './util/catalog.mjs'

const cache = new Map()
const pageSize = 20

// Keep a bounded number of processed responses, coalescing concurrent requests.
// No exceptions or upstream error bodies are kept in the cache.
function cached(key, seconds, load) {
  const hit = cache.get(key)
  if (hit && hit.expires > Date.now()) return hit.value
  cache.delete(key)
  if (cache.size >= 160) cache.delete(cache.keys().next().value)
  const value = load().catch(error => {
    if (cache.get(key)?.value === value) cache.delete(key)
    throw error
  })
  cache.set(key, { value, expires: Date.now() + seconds * 1000 })
  return value
}

async function request({ url, data }, cookie = '', timeout = 5000) {
  const headers = { Referer: 'https://y.qq.com/' }
  if (cookie) headers.Cookie = cookie
  const response = await fetch(url + '?' + new URLSearchParams(data), {
    headers, redirect: 'error', signal: AbortSignal.timeout(timeout),
  })
  if (!response.ok) throw new Error('QQ Music request failed', { cause: response.status })
  const result = await response.json()
  if (result.code === 4000 && result.msg === 'privacy') return { data: {} }
  if (result.code !== 0) throw new Error('QQ Music rejected query')
  return result
}

async function rpc(options, key) {
  const result = (await request(options))[key]
  if ([400, 404, 104400].includes(result?.code)) return {}
  if (result?.code !== 0 || !result.data) throw new Error('QQ Music query failed')
  return result.data
}

export function validMid(value) {
  return typeof value === 'string' && /^[A-Za-z0-9]{8,32}$/.test(value)
}

function cover(mid, singer = false) {
  if (!validMid(mid)) return null
  return 'https://y.gtimg.cn/music/photo_new/T00' + (singer ? '1' : '2') + 'R500x500M000' + mid + '.jpg'
}

function artists(list = []) {
  return list.map(({ name, mid }) => ({ name, mid: validMid(mid) ? mid : '' }))
}

function song(item) {
  const singers = artists(item.singer)
  const albummid = item.album?.mid || item.albummid
  const songmid = item.songmid || item.mid
  return {
    type: 'song', name: item.songname || item.title || item.name,
    songmid, songid: item.songid || item.id, interval: item.interval,
    singer: singers.map(s => s.name).join(', '), singers,
    albummid, albumname: item.album?.name || item.albumname, albumArt: cover(albummid),
    officialUrl: 'https://y.qq.com/n/ryqq/songDetail/' + songmid,
  }
}

function album(item) {
  const mid = item.album_mid || item.albumMID || item.albummid || item.pic?.match(/M000([A-Za-z0-9]+)/)?.[1]
  return {
    type: 'album', album_mid: mid, album_pic: cover(mid),
    album_name: item.album_name || item.albumName || item.albumname,
    singer_name: item.singer_name || item.singerName || item.singername,
    publicTime: item.publicTime || item.pub_time,
  }
}

function singer(item) {
  // Some artists use a shared portrait whose image MID differs from their artist MID.
  const picture = item.singerPic?.replace(/^http:/, 'https:')
  return {
    type: 'singer', singer_mid: item.singerMID,
    singer_pic: /^https:\/\/y\.gtimg\.cn\/music\/photo_new\/T001[\w]+\.jpg$/.test(picture)
      ? picture : cover(item.singerMID, true),
    singer_name: item.singerName,
  }
}

// The old search endpoint occasionally returns an empty HTTP 500 for an
// entire region. QQ's public suggestions and artist catalog remain available.
let retryFullSearchAt = 0

async function suggestedResults(key, type) {
  const { data } = await cached('suggest:' + key, 120, () => request(query.suggestions(key)))
  const items = (data?.[type]?.itemlist || []).filter(item => validMid(item.mid))
  if (type === 'singer') {
    return items.map(item => singer({ singerMID: item.mid, singerName: item.name, singerPic: item.pic }))
  }
  const exactArtist = data?.singer?.itemlist?.find(item =>
    validMid(item.mid) && item.name?.toLowerCase() === key.toLowerCase())
  if (exactArtist) {
    const fetchCatalog = type === 'album' ? getSingerAlbums : getSingerSongs
    const catalog = await fetchCatalog(exactArtist.mid, 1).catch(() => null)
    if (catalog?.list.length) return catalog.list
  }
  if (type === 'album') {
    return items.map(item => album({ albumMID: item.mid, albumName: item.name, singerName: item.singer }))
  }
  // Suggestions contain only names and IDs. Add artwork and playable metadata.
  return Promise.all(items.slice(0, 4).map(async item =>
    await getSong(item.mid).catch(() => null) || song({
      mid: item.mid, id: item.id, name: item.name, singer: [{ name: item.singer }],
    })))
}

export function search(key, type) {
  return cached('search:' + type + ':' + key, 120, async () => {
    if (Date.now() < retryFullSearchAt) return suggestedResults(key, type)
    const t = { song: 0, album: 8, singer: 9 }[type]
    try {
      const { data } = await request(query.search(key, t), '', 2400)
      const list = data[type]?.list || []
      return list.map({ song, album, singer }[type]).filter(item =>
        validMid(item.songmid || item.album_mid || item.singer_mid))
    } catch (error) {
      if (error.cause !== 500 && error.name !== 'TimeoutError') throw error
      retryFullSearchAt = Date.now() + 120000
      return suggestedResults(key, type)
    }
  })
}

export function getAlbum(mid) {
  return cached('album:' + mid, 600, async () => {
    const [tracks, info] = await Promise.all([
      rpc(query.albumSongs(mid), 'albumSonglist'),
      rpc(query.albumDetails(mid), 'albumInfo').catch(() => null),
    ])
    const items = (tracks.songList || []).map(row => row.songInfo).filter(row => validMid(row?.mid))
    if (!info?.basicInfo?.albumName && !items.length) return null
    const first = items[0]
    return {
      albumInfo: {
        name: info?.basicInfo?.albumName || first?.album?.name,
        publicTime: info?.basicInfo?.publishDate || first?.album?.time_public || '',
        picUrl: cover(mid), singers: artists(info?.singer?.singerList || first?.singer),
      },
      songList: items.map(song),
    }
  })
}

function paged(list, page, total) {
  return { list, currentPage: page, totalPages: Math.max(1, Math.ceil((total || 0) / pageSize)) }
}

function singerPage(mid, page) {
  return cached('singer:' + mid + ':' + page, 300, async () => {
    const data = await rpc(query.singerSongs(mid, page, pageSize), 'singer')
    return {
      info: data.singer_info?.name ? {
        name: data.singer_info.name, pic: cover(mid, true), desc: data.singer_brief || data.desc || '',
      } : null,
      songs: paged((data.songlist || []).filter(t => validMid(t.mid)).map(song), page, data.total_song),
    }
  })
}

export async function getSinger(mid) {
  return (await singerPage(mid, 1)).info
}

export async function getSingerSongs(mid, page) {
  return (await singerPage(mid, page)).songs
}

export function getSingerAlbums(mid, page) {
  return cached('singer-albums:' + mid + ':' + page, 300, async () => {
    const data = await rpc(query.singerAlbums(mid, page, pageSize), 'singerAlbum')
    return paged((data.list || []).map(album).filter(a => validMid(a.album_mid)), page, data.total)
  })
}

function track(mid) {
  return cached('track:' + mid, 300, async () => {
    const { track_info: item } = await rpc(query.songDetails(mid), 'songinfo')
    return item?.mid === mid ? item : null
  })
}

export async function getSong(mid) {
  const item = await track(mid)
  return item ? song(item) : null
}

async function publicStream(item, preview) {
  const data = await rpc(query.stream(item, preview), 'req_0')
  const info = data.midurlinfo?.[0]
  if (info?.result !== 0 || !info.purl) return null
  const base = data.sip?.find(s => /^https?:\/\/[a-z\d.-]+\.qq\.com\/$/i.test(s))
  if (!base || !/^[a-z\d]+\.(m4a|mp3)\?/i.test(info.purl)) return null
  return base.replace(/^http:/, 'https:') + info.purl
}

export function getPlayback(mid) {
  return cached('play:' + mid, 120, async () => {
    const item = await track(mid)
    if (!item) return null
    let preview = false
    let url = item.pay?.pay_play ? null : await publicStream(item, false)
    // Only request the provider's separate sample if the track has one.
    if (!url && item.file?.size_try > 0 && validMid(item.file.media_mid)) {
      url = await publicStream(item, true)
      preview = Boolean(url)
    }
    const { officialUrl, albumArt } = song(item)
    return {
      url, albumArt, officialUrl, preview,
      downloadable: Boolean(url && !preview && item.pay?.pay_down === 0 && item.action?.msgdown === 0),
    }
  })
}

function commentList(group) {
  return (group?.commentlist || []).map(item => ({
    id: String(item.commentid), nick: item.nick, time: item.time, content: item.rootcommentcontent,
    reply: (item.middlecommentcontent || []).map(row => ({
      nick: row.replynick, content: row.subcommentcontent,
    })),
  }))
}

export async function getComments(id, page, size, type, biztype) {
  const topid = /^\d+$/.test(id) ? id : (await track(id))?.id
  if (!topid) return null
  return cached(['comments', topid, page, size, type, biztype].join(':'), 60, async () => {
    const result = await request(query.comments(topid, page, size, type, biztype, '0'))
    const comment = commentList(result.comment)
    // Some tracks report zero comments even with a full page and morecomment set.
    const count = (page - 1) * size + comment.length + (result.morecomment ? 1 : 0)
    return {
      result: 100,
      data: {
        name: result.topic_name,
        comment, hotComment: commentList(result.hot_comment),
        total: result.comment?.commenttotal || (comment.length ? count : 0),
      },
    }
  })
}

export function getFavorites(uin, cookie) {
  if (!/^\d{4,20}$/.test(uin)) return []
  // Only the configured account's album shelf is public. Do not send the
  // account cookie to search, playback, client code or any redirect target.
  return cached('favorites:' + uin, 300, async () => {
    const { data } = await request(query.favorites(uin), cookie)
    return (data.albumlist || []).sort((a, b) => b.ordertime - a.ordertime)
      .map(album).filter(a => validMid(a.album_mid))
  })
}
