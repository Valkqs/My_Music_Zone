const pageSize = 20
const maxPages = 10

function fileName(song) {
  const name = song.singers?.map(s => s.name).join(', ') || song.singer
  return [name, song.name].filter(Boolean).join(' - ').replace(/[\\/:*?"<>|]/g, '_')
}

function saveFile(blob, name) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 15000)
}

async function saveSong(song, signal) {
  const source = await $fetch(`/api/song/${song.songmid}`, { signal })
  if (!source?.url || source.preview || source.downloadable !== true) return false
  const response = await fetch(source.url, { signal })
  if (!response.ok) throw new Error('Audio download failed')
  const blob = await response.blob()
  if (!blob.size || blob.type.startsWith('text/')) throw new Error('Invalid audio')
  const ext = new URL(source.url).pathname.match(/\.(m4a|mp3|flac|ogg|aac)$/i)?.[1]
  saveFile(blob, `${fileName(song)}.${ext || (blob.type === 'audio/mpeg' ? 'mp3' : 'm4a')}`)
  return true
}

function formatComment(comment, i) {
  const date = comment.time ? new Date(comment.time * 1000).toLocaleString('zh-CN') : ''
  const replies = (comment.reply || []).map(reply => `  ↳ ${reply.nick || '匿名'}  ${reply.content}`)
  return [`${i + 1}. ${comment.nick || '匿名'}  ${date}`, comment.content, ...replies].join('\n')
}

export function useDownloads() {
  const busy = ref(false)
  const notice = ref('')
  const moreComments = shallowRef(null)
  let controller
  let timer

  function cancel() {
    controller?.abort()
    clearTimeout(timer)
    notice.value = ''
    moreComments.value = null
  }
  onBeforeUnmount(cancel)

  async function run(task) {
    if (busy.value) return
    clearTimeout(timer)
    busy.value = true
    moreComments.value = null
    controller = new AbortController()
    try {
      const result = await task(controller.signal)
      if (!controller.signal.aborted) notice.value = result
    } catch {
      if (!controller.signal.aborted) notice.value = '下载失败，请稍后重试'
    } finally {
      busy.value = false
      if (notice.value && !moreComments.value) timer = setTimeout(() => { notice.value = '' }, 5000)
    }
  }

  function download(songs) {
    return run(async signal => {
      let skipped = 0
      let failed = 0
      for (const [i, song] of songs.entries()) {
        if (signal.aborted) return
        notice.value = songs.length === 1 ? '正在下载歌曲…' : `正在下载 ${i + 1} / ${songs.length}，请允许浏览器保存多个文件`
        try {
          if (!await saveSong(song, signal)) skipped++
        } catch {
          failed++
        }
      }
      if (songs.length === 1) {
        if (skipped) return '此曲未开放下载，试听片段无法保存'
        return failed ? '歌曲下载失败，请稍后重试' : '已发送到浏览器下载'
      }
      return [
        `已提交 ${songs.length - skipped - failed} 首`,
        skipped && `${skipped} 首未开放下载`,
        failed && `${failed} 首下载失败`,
      ].filter(Boolean).join('，')
    })
  }

  function exportComments(song, startPage = 1) {
    return run(async signal => {
      const comments = new Map()
      for (let pageNo = startPage; pageNo < startPage + maxPages; pageNo++) {
        notice.value = `正在读取第 ${pageNo} 页评论…`
        const response = await $fetch('/api/comment', {
          params: { id: song.songid || song.songmid, pageNo, pageSize, type: 0, biztype: 1 },
          signal,
        })
        if (signal.aborted) return
        if (response?.result !== 100 || !Array.isArray(response.data?.comment)) {
          return '暂时无法读取评论，请稍后重试'
        }
        const { comment, total } = response.data
        const before = comments.size
        for (const item of comment) {
          comments.set(item.id || JSON.stringify([item.nick, item.time, item.content]), item)
        }
        if (comments.size === before || comment.length < pageSize || pageNo * pageSize >= total) break
        if (pageNo === startPage + maxPages - 1) {
          moreComments.value = () => exportComments(song, pageNo + 1)
        }
      }
      if (!comments.size) return '这首歌暂无评论'
      const name = fileName(song)
      const batch = Math.ceil(startPage / maxPages)
      const content = [name, `歌曲 ID  ${song.songmid} · 第 ${batch} 批，共 ${comments.size} 条评论`, ...Array.from(comments.values(), formatComment)]
      saveFile(new Blob(['\uFEFF', content.join('\n\n')], { type: 'text/plain;charset=utf-8' }), `${name} - 评论 ${batch}.txt`)
      return `已导出 ${comments.size} 条评论`
    })
  }

  return { busy, notice, cancel, download, exportComments, moreComments }
}
