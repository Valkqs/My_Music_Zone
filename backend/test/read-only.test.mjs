import test from 'node:test'
import assert from 'node:assert/strict'
import * as music from '../read-only.mjs'
import legacySearch from '../routes/search.js'

function mockQQ(t, reply) {
  return t.mock.method(globalThis, 'fetch', async (input, options) => {
    const url = new URL(input)
    assert.equal(url.protocol, 'https:')
    assert.ok(['u.y.qq.com', 'c.y.qq.com'].includes(url.hostname))
    assert.equal(options.redirect, 'error')
    assert.ok(options.signal instanceof AbortSignal)
    if (!url.pathname.includes('/fav/')) assert.equal(options.headers.Cookie, undefined)
    const rpc = JSON.parse(url.searchParams.get('data'))
    const body = await reply(url.searchParams, rpc, options)
    return Response.json({ code: 0, ...body })
  })
}

test('legacy and Nitro searches send the same encoded fields and coalesce concurrent reads', async t => {
  const keyword = 'A&B = 合作'
  const result = {
    data: { song: { list: [{ songname: 'Song', songmid: 'Example1', songid: 42, interval: 180,
      singer: [{ name: 'Artist', mid: 'Example2' }], albummid: 'Example3' }] } },
  }
  let legacyQuery
  await legacySearch['/']({
    req: { query: { key: keyword } }, res: { send() {} }, cache: { get() {}, set() {} },
    request: async ({ data }) => { legacyQuery = data; return result },
  })
  const fetch = mockQQ(t, params => {
    assert.equal(params.get('w'), keyword)
    assert.equal(params.toString(), new URLSearchParams(legacyQuery).toString())
    return result
  })
  const [a, b] = await Promise.all([music.search(keyword, 'song'), music.search(keyword, 'song')])
  assert.equal(fetch.mock.callCount(), 1)
  assert.deepEqual(a, b)
  assert.equal(a[0].singer, 'Artist')
  assert.equal(a[0].songid, 42)
  assert.equal(a[0].interval, 180)
  assert.match(a[0].albumArt, /^https:\/\/y\.gtimg\.cn\//)
})

test('artist portraits use the QQ image ID and reject unrelated hosts', async t => {
  const picture = 'http://y.gtimg.cn/music/photo_new/T001R150x150M000ImageMid_0.jpg'
  mockQQ(t, () => ({ data: { singer: { list: [
    { singerMID: 'Artist11', singerPic: picture },
    { singerMID: 'Artist12', singerPic: picture.replace('y.gtimg.cn', 'other.example') },
  ] } } }))
  const results = await music.search('portraits', 'singer')
  assert.equal(results[0].singer_pic, picture.replace('http:', 'https:'))
  assert.equal(results[1].singer_pic, 'https://y.gtimg.cn/music/photo_new/T001R500x500M000Artist12.jpg')
})

test('failed requests are retried on the next search', async t => {
  let tries = 0
  mockQQ(t, () => ++tries === 1 ? { code: 503 } : { data: { album: { list: [] } } })
  await assert.rejects(music.search('retry', 'album'))
  assert.deepEqual(await music.search('retry', 'album'), [])
})

test('a subscriber track only receives its public sample and cannot be downloaded', async t => {
  const mid = 'Sample01'
  const fetch = mockQQ(t, (_, rpc) => {
    if (rpc.songinfo) {
      return { songinfo: { code: 0, data: { track_info: {
        mid, pay: { pay_play: 1 }, file: { size_try: 128, media_mid: 'MediaMID' },
      } } } }
    }
    assert.equal(rpc.req_0.param.loginflag, 0)
    assert.deepEqual(rpc.req_0.param.filename, ['RS02MediaMID.mp3'])
    return { req_0: { code: 0, data: {
      sip: ['http://music.qq.com/'], midurlinfo: [{ result: 0, purl: 'RS02MediaMID.mp3?sample' }],
    } } }
  })
  const result = await music.getPlayback(mid)
  assert.equal(fetch.mock.callCount(), 2)
  assert.equal(result.preview, true)
  assert.equal(result.downloadable, false)
  assert.equal(result.url, 'https://music.qq.com/RS02MediaMID.mp3?sample')
})

test('blocked tracks stay unavailable and return a link to the official page', async t => {
  const mid = 'NoSample'
  const fetch = mockQQ(t, () => ({ songinfo: { code: 0, data: {
    track_info: { mid, pay: { pay_play: 1 }, file: { size_try: 0 } },
  } } }))
  const result = await music.getPlayback(mid)
  assert.equal(fetch.mock.callCount(), 1)
  assert.equal(result.url, null)
  assert.equal(result.downloadable, false)
  assert.ok(result.officialUrl.endsWith('/' + mid))
})

test('stream hosts outside QQ are not passed to browsers', async t => {
  const mid = 'BadHost1'
  mockQQ(t, (_, rpc) => rpc.songinfo
    ? { songinfo: { code: 0, data: { track_info: { mid } } } }
    : { req_0: { code: 0, data: {
      sip: ['https://music.qq.com.example.org/'], midurlinfo: [{ result: 0, purl: 'Good.m4a?sample' }],
    } } })
  assert.equal((await music.getPlayback(mid)).url, null)
})

test('comments resolve an alphanumeric song MID and omit account identifiers', async t => {
  const mid = 'Comment1'
  mockQQ(t, (params, rpc) => {
    if (rpc) return { songinfo: { code: 0, data: { track_info: { mid, id: 101 } } } }
    assert.equal(params.get('topid'), '101')
    assert.equal(params.get('pagenum'), '1')
    return { morecomment: 1, comment: { commenttotal: 0, commentlist: [{
      commentid: 23, uin: 10, nick: 'Alice', time: 123, rootcommentcontent: 'Good',
      middlecommentcontent: [{ replyuin: 99, replynick: 'Bob', subcommentcontent: 'Yes' }],
    }] } }
  })
  const { data } = await music.getComments(mid, 2, 1, 0, 1)
  assert.deepEqual(data.comment[0], {
    id: '23', nick: 'Alice', time: 123, content: 'Good', reply: [{ nick: 'Bob', content: 'Yes' }],
  })
  assert.ok(data.total > 2)
})

test('missing configuration and private collections produce an empty shelf', async t => {
  const fetch = mockQQ(t, (params, _, options) => {
    assert.equal(params.get('userid'), '12345')
    assert.equal(options.headers.Cookie, 'fixture')
    return { code: 4000, msg: 'privacy' }
  })
  assert.deepEqual(await music.getFavorites(''), [])
  assert.deepEqual(await music.getFavorites('12345', 'fixture'), [])
  assert.equal(fetch.mock.callCount(), 1)
})

test('search survives a regional HTTP 500 and reuses suggestions across tabs', async t => {
  let calls = 0
  t.mock.method(globalThis, 'fetch', async input => {
    const url = new URL(input)
    calls++
    if (url.pathname.endsWith('/client_search_cp')) return new Response(null, { status: 500 })
    if (url.pathname.endsWith('/smartbox_new.fcg')) {
      assert.equal(url.searchParams.get('key'), 'Sky')
      return Response.json({ code: 0, data: {
        song: { itemlist: [{ mid: 'Song1234', name: 'Sky', singer: 'Artist' }] },
        album: { itemlist: [{ mid: 'Disk1234', name: 'Sky', singer: 'Artist' }] },
        singer: { itemlist: [{ mid: 'Artist12', name: 'Sky Band' }] },
      } })
    }
    const track_info = { mid: 'Song1234', name: 'Sky', interval: 180, album: { mid: 'Disk1234' } }
    return Response.json({ code: 0, songinfo: { code: 0, data: { track_info } } })
  })
  assert.equal((await music.search('Sky', 'song'))[0].interval, 180)
  assert.equal((await music.search('Sky', 'album'))[0].album_mid, 'Disk1234')
  assert.equal((await music.search('Sky', 'singer'))[0].singer_name, 'Sky Band')
  assert.equal(calls, 3)
})
