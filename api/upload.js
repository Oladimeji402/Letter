import { handleUpload } from '@vercel/blob/client'
import { del, list } from '@vercel/blob'
import { extTypes, idIsValid, json, readLetter, validEditToken, validSession } from '../lib/letters.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' })
  if (!process.env.BLOB_READ_WRITE_TOKEN) return json(res, 503, { error: 'Blob storage is not connected to this deployment.' })
  const incoming = req.body || {}
  try {
    const result = await handleUpload({
      body: incoming,
      request: req,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        let data
        try { data = JSON.parse(clientPayload || '{}') } catch { throw new Error('Upload authorization data is invalid.') }
        const { id, kind, credential, editToken } = data
        if (!idIsValid(id) || !['photo', 'video', 'song'].includes(kind)) throw new Error('Upload path is invalid.')
        const letter = await readLetter(id)
        if (validSession(credential)) {
          // A valid create session may upload while a new letter is being assembled.
        } else if (!letter || !validEditToken(letter, editToken)) throw new Error('Enter the create passcode or use the private edit link before uploading.')
        const allowedSlots = kind === 'photo' ? '(?:[0-7])' : kind === 'video' ? '(?:[01])' : '(?:0)'
        const match = pathname.match(new RegExp(`^love-letters/${id}/media/${kind}-${allowedSlots}-([a-f0-9-]{20,40})\\.(webp|mp4|mp3|m4a)$`))
        if (!match) throw new Error('This upload path is not allowed.')
        const ext = match[2]
        const [type, maxSize] = extTypes[ext]
        if ((kind === 'photo' && ext !== 'webp') || (kind === 'video' && ext !== 'mp4') || (kind === 'song' && !['mp3', 'm4a'].includes(ext))) throw new Error('That file type is not allowed in this upload slot.')
        return { allowedContentTypes: [type], maximumSizeInBytes: maxSize, addRandomSuffix: false, tokenPayload: JSON.stringify({ id, kind, slot: Number(pathname.match(new RegExp(`/${kind}-(\\d+)-`))[1]) }) }
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        const data = JSON.parse(tokenPayload || '{}')
        if (!blob.pathname.startsWith(`love-letters/${data.id}/media/${data.kind}-${data.slot}-`)) throw new Error('Uploaded file path did not match its authorization.')
        const ext = blob.pathname.split('.').pop()
        const expected = extTypes[ext]
        if (!expected || blob.contentType !== expected[0] || blob.size > expected[1]) throw new Error('The uploaded file type or size did not match its slot.')
        const { blobs } = await list({ prefix: `love-letters/${data.id}/media/${data.kind}-${data.slot}-` })
        const replaced = blobs.filter((item) => item.pathname !== blob.pathname)
        if (replaced.length) await del(replaced.map((item) => item.url))
      },
    })
    return json(res, 200, result)
  } catch (error) {
    return json(res, 400, { error: error instanceof Error ? error.message : 'Upload could not be authorized.' })
  }
}
