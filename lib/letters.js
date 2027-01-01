import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { del, get, list, put } from '@vercel/blob'

const PREFIX = 'love-letters/'
const MAX = { photo: 8, video: 2, song: 1 }
const extTypes = { webp: ['image/webp', 10 * 1024 * 1024], mp4: ['video/mp4', 30 * 1024 * 1024], mp3: ['audio/mpeg', 8 * 1024 * 1024], m4a: ['audio/mp4', 8 * 1024 * 1024] }

export const json = (res, status, value) => {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store, max-age=0')
  res.end(JSON.stringify(value))
}
export const body = (req) => req.body && typeof req.body === 'object' ? req.body : {}
const secret = () => process.env.LETTER_AUTH_SECRET || ''
const b64 = (value) => Buffer.from(value).toString('base64url')
export function issueSession() {
  const payload = b64(JSON.stringify({ exp: Date.now() + 7 * 86400000 }))
  return `${payload}.${createHmac('sha256', secret()).update(payload).digest('base64url')}`
}
export function validSession(value) {
  if (!secret() || typeof value !== 'string') return false
  const [payload, signature] = value.split('.')
  if (!payload || !signature) return false
  const expected = createHmac('sha256', secret()).update(payload).digest()
  let received
  try { received = Buffer.from(signature, 'base64url') } catch { return false }
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) return false
  try { return JSON.parse(Buffer.from(payload, 'base64url').toString()).exp > Date.now() } catch { return false }
}
export const tokenHash = (value) => createHash('sha256').update(String(value || '')).digest('hex')
const equalHex = (a, b) => {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false
  try { return timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex')) } catch { return false }
}
export const idIsValid = (id) => /^[a-f0-9]{48}$/.test(id || '')

export const validEditToken = (letter, value) => !!value && equalHex(letter?.editTokenHash, tokenHash(value))

async function listAll(prefix) {
  const blobs = []
  let cursor
  do {
    const page = await list({ prefix, limit: 1000, ...(cursor ? { cursor } : {}) })
    blobs.push(...page.blobs)
    cursor = page.hasMore ? page.cursor : undefined
  } while (cursor)
  return blobs
}

export async function readLetter(id) {
  if (!idIsValid(id)) return null
  const blobs = await listAll(`${PREFIX}${id}/revisions/`)
  const candidates = blobs.map((blob) => ({ blob, n: Number(blob.pathname.match(/revision-(\d+)\.json$/)?.[1]) })).filter((x) => Number.isFinite(x.n))
  if (!candidates.length) return null
  candidates.sort((a, b) => b.n - a.n)
  const response = await get(candidates[0].blob.url, { access: 'public' })
  if (!response) return null
  return JSON.parse(await new Response(response.stream).text())
}

function validBlobUrl(id, url, kind) {
  if (typeof url !== 'string') return false
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:' || !parsed.hostname.endsWith('.blob.vercel-storage.com')) return false
    return parsed.pathname.startsWith(`/${PREFIX}${id}/media/${kind}-`)
  } catch { return false }
}
function validateContent(id, content) {
  if (!content || typeof content !== 'object') throw new Error('Letter content is missing.')
  const memories = content.memories || {}
  const photos = Array.isArray(memories.photos) ? memories.photos : []
  const videos = Array.isArray(memories.videos) ? memories.videos : []
  if (photos.length > MAX.photo || videos.length > MAX.video) throw new Error('This letter has too many media items.')
  const uniqueSlots = (items, kind) => {
    const slots = items.map((item) => { const match = new URL(item.src).pathname.match(new RegExp(`/media/${kind}-(\\d+)-`)); return match ? match[1] : '' })
    if (slots.some((slot) => !slot) || new Set(slots).size !== slots.length) throw new Error(`Each ${kind} needs its own upload slot.`)
  }
  if (photos.some((x) => !validBlobUrl(id, x.src, 'photo'))) throw new Error('A photo URL is invalid for this letter.')
  if (videos.some((x) => !validBlobUrl(id, x.src, 'video'))) throw new Error('A video URL is invalid for this letter.')
  if (photos.length) uniqueSlots(photos, 'photo')
  if (videos.length) uniqueSlots(videos, 'video')
  if (memories.photos) memories.photos = photos
  if (memories.videos) memories.videos = videos
  if (content.film?.music && !validBlobUrl(id, content.film.music, 'song')) throw new Error('The song URL is invalid for this letter.')
  return content
}
async function saveLetter(letter, revision) {
  const pathname = `${PREFIX}${letter.id}/revisions/revision-${String(revision).padStart(8, '0')}.json`
  await put(pathname, JSON.stringify(letter), { access: 'public', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: false, cacheControlMaxAge: 0 })
}
async function authorized(letter, credential, editToken) {
  if (validSession(credential)) return true
  return validEditToken(letter, editToken)
}

export async function lettersHandler(req, res) {
  const input = body(req)
  const action = input.action || req.query?.action
  try {
    if (req.method === 'GET' || action === 'read') {
      const letter = await readLetter(req.query?.id || input.id)
      return letter ? json(res, 200, { content: letter.content, revision: letter.revision }) : json(res, 404, { error: 'This letter could not be found.' })
    }
    if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' })
    if (action === 'publish') {
      if (!validSession(input.credential)) return json(res, 401, { error: 'Your create passcode session expired. Please enter the passcode again.' })
      if (!process.env.BLOB_READ_WRITE_TOKEN || !secret()) return json(res, 503, { error: 'The server needs its Blob and auth environment variables configured.' })
      const id = idIsValid(input.id) ? input.id : randomBytes(24).toString('hex')
      if ((await listAll(`${PREFIX}${id}/revisions/`)).length) return json(res, 409, { error: 'This draft has already been published. Open its private edit link to save changes.' })
      const editToken = randomBytes(32).toString('base64url')
      const letter = { id, revision: 1, editTokenHash: tokenHash(editToken), content: validateContent(id, input.content) }
      await saveLetter(letter, 1)
      return json(res, 201, { id, editToken })
    }
    if (action === 'start') {
      if (!validSession(input.credential)) return json(res, 401, { error: 'Your create passcode session expired. Please enter it again.' })
      return json(res, 200, { id: randomBytes(24).toString('hex') })
    }
    const id = input.id
    const letter = await readLetter(id)
    if (!letter) return json(res, 404, { error: 'This letter could not be found.' })
    if (!await authorized(letter, input.credential, input.editToken)) return json(res, 403, { error: 'This private link is invalid or the passcode session expired.' })
    if (action === 'update') {
      const content = validateContent(id, input.content)
      const updated = { ...letter, revision: letter.revision + 1, content }
      await saveLetter(updated, updated.revision)
      return json(res, 200, { revision: updated.revision })
    }
    if (action === 'delete') {
      const blobs = await listAll(`${PREFIX}${id}/`)
      if (blobs.length) await del(blobs.map((blob) => blob.url))
      return json(res, 200, { deleted: true })
    }
    return json(res, 400, { error: 'Unknown letter action.' })
  } catch (error) {
    return json(res, 400, { error: error instanceof Error ? error.message : 'The request could not be completed.' })
  }
}

export { extTypes, MAX, PREFIX }
