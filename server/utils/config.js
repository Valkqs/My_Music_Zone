import * as music from '~/backend/read-only.mjs'

export function musicHandler(action) {
  return defineEventHandler(async (event) => {
    try {
      const result = await action(event, music)
      if (result == null) throw createError({ statusCode: 404, statusMessage: 'Music not found' })
      return result
    } catch (error) {
      if (error.statusCode === 400 || error.statusCode === 404) throw error
      // Avoid exposing request URLs, upstream errors or private account data.
      throw createError({ statusCode: 502, statusMessage: 'Music service unavailable' })
    }
  })
}

export function requireMusicParam(valid) {
  if (!valid) throw createError({ statusCode: 400, statusMessage: 'Invalid music query' })
}

export function musicMid(event, name) {
  const mid = getRouterParam(event, name)
  requireMusicParam(music.validMid(mid))
  return mid
}

export function musicNumber(value, fallback = 1, max = 1000, min = 1) {
  if (value === undefined) return fallback
  requireMusicParam(typeof value === 'string' && /^\d+$/.test(value) && Number(value) >= min && Number(value) <= max)
  return Number(value)
}
