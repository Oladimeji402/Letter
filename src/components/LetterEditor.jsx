import { useEffect, useMemo, useState } from 'react'
import { upload } from '@vercel/blob/client'
import { ArrowDown, ArrowLeft, ArrowUp, Copy, Eye, FileAudio2, ImagePlus, LoaderCircle, Plus, Save, Trash2, Video } from 'lucide-react'
import { ContentProvider, defaultContent } from '../content/ContentContext.jsx'
import { credential, readLetter, requestLetter, editTokenFromLocation } from '../lib/api.js'
import Story from './Story.jsx'

const clone = (value) => structuredClone(value)
const draftKey = (id) => `love-letter-draft-${id}`
function nextSlot(items, kind, total) {
  const used = new Set(items.map((item) => { try { return new URL(item.src).pathname.match(new RegExp(`/${kind}-(\\d+)-`))?.[1] } catch { return null } }).filter(Boolean))
  for (let slot = 0; slot < total; slot++) if (!used.has(String(slot))) return slot
  return total
}
function newContent() {
  const value = clone(defaultContent)
  value.memories.photos = []
  value.memories.videos = []
  value.film.music = ''
  return value
}
function setPath(value, path, next) {
  if (!path.length) return next
  const [key, ...tail] = path
  return Array.isArray(value) ? value.map((item, i) => i === Number(key) ? setPath(item, tail, next) : item) : { ...value, [key]: setPath(value[key], tail, next) }
}
const labelOf = (key) => String(key).replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())

function Fields({ value, path = [], onChange }) {
  if (Array.isArray(value)) return <div className="space-y-3">
    {value.map((item, index) => <div key={index} className="rounded-xl border border-burgundy/15 bg-cream/70 p-3">
      <div className="mb-2 flex items-center justify-between"><strong className="font-hand text-xl">{labelOf(path.at(-1) || 'item')} {index + 1}</strong><div className="flex">
        <button type="button" aria-label="Move up" disabled={!index} onClick={() => { const a = [...value]; [a[index - 1], a[index]] = [a[index], a[index - 1]]; onChange(path, a) }} className="p-2 disabled:opacity-30"><ArrowUp size={16}/></button>
        <button type="button" aria-label="Move down" disabled={index === value.length - 1} onClick={() => { const a = [...value]; [a[index + 1], a[index]] = [a[index], a[index + 1]]; onChange(path, a) }} className="p-2 disabled:opacity-30"><ArrowDown size={16}/></button>
        <button type="button" aria-label="Remove item" onClick={() => onChange(path, value.filter((_, i) => i !== index))} className="p-2 text-rose"><Trash2 size={16}/></button>
      </div></div><Fields value={item} path={[...path, index]} onChange={onChange}/>
    </div>)}
    {!['photos', 'videos'].includes(String(path.at(-1))) && <button type="button" onClick={() => { const first = value[0]; onChange(path, [...value, typeof first === 'string' ? '' : typeof first === 'number' ? 3 : first && typeof first === 'object' ? clone(first) : '']) }} className="flex min-h-10 items-center gap-2 rounded-full border border-burgundy/30 px-4 text-sm"><Plus size={16}/> Add {labelOf(path.at(-1) || 'item').toLowerCase()}</button>}
  </div>
  if (value && typeof value === 'object') return <div className="space-y-3">{Object.entries(value).map(([key, item]) => <label className="block" key={key}>
    <span className="mb-1 block text-sm text-burgundy/80">{labelOf(key)}</span>
    {typeof item === 'string' ? (item.length > 95 || ['text','message','paragraph'].some((x) => key.toLowerCase().includes(x)) ? <textarea value={item} rows={3} onChange={(e) => onChange([...path, key], e.target.value)} className="w-full rounded-lg border border-burgundy/20 bg-white/80 px-3 py-2"/> : <input value={item} onChange={(e) => onChange([...path, key], e.target.value)} className="w-full rounded-lg border border-burgundy/20 bg-white/80 px-3 py-2"/> ) : typeof item === 'number' ? <input type="number" step="any" value={item} onChange={(e) => onChange([...path, key], Number(e.target.value))} className="w-full rounded-lg border border-burgundy/20 bg-white/80 px-3 py-2"/> : typeof item === 'boolean' ? <input type="checkbox" checked={item} onChange={(e) => onChange([...path, key], e.target.checked)} className="h-5 w-5 accent-burgundy"/> : <Fields value={item} path={[...path, key]} onChange={onChange}/>}
  </label>)}</div>
  return <input value={value ?? ''} onChange={(e) => onChange(path, e.target.value)} className="w-full rounded-lg border border-burgundy/20 bg-white/80 px-3 py-2"/>
}

async function photoForUpload(file) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale)); canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close()
  const blob = await new Promise((resolve, reject) => canvas.toBlob((out) => out ? resolve(out) : reject(new Error('This browser could not convert the photo to WebP.')), 'image/webp', 0.84))
  return new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.webp`, { type: 'image/webp' })
}

export function CreatePage() {
  const [passcode, setPasscode] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => { if (credential()) setReady(true) }, [])
  async function enter(event) {
    event.preventDefault(); setBusy(true); setError('')
    try {
      const response = await fetch('/api/auth', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ passcode }) })
      const result = await response.json(); if (!response.ok) throw new Error(result.error || 'Could not verify the passcode.')
      sessionStorage.setItem('love-letter-create-session', result.credential); setReady(true)
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  if (ready) return <LetterEditor create/>
  return <main className="night flex min-h-svh items-center justify-center px-5 py-12 text-cream"><form onSubmit={enter} className="w-full max-w-sm rounded-2xl border border-gold/40 bg-wine/50 p-6 shadow-2xl">
    <a href="/" className="mb-8 flex items-center gap-2 text-sm text-cream/80"><ArrowLeft size={17}/> Back to the letter</a><p className="font-hand text-2xl text-blush">A little invitation</p><h1 className="mb-5 text-4xl italic">Make your own</h1>
    <label className="block text-lg">Passcode<input autoComplete="current-password" type="password" value={passcode} onChange={(e) => setPasscode(e.target.value)} className="mt-2 min-h-12 w-full rounded-lg bg-cream px-3 text-wine" required/></label>
    {error && <p role="alert" className="mt-3 text-blush">{error}</p>}<button disabled={busy} className="mt-5 min-h-12 w-full rounded-full bg-cream px-5 font-semibold text-burgundy">{busy ? 'Checking…' : 'Continue'}</button>
  </form></main>
}

export default function LetterEditor({ create = false, id: propId }) {
  const token = useMemo(() => create ? '' : editTokenFromLocation(), [create])
  const [id, setId] = useState(propId || '')
  const [content, setContent] = useState(() => newContent())
  const [loading, setLoading] = useState(!create)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState('')
  const [progress, setProgress] = useState(0)
  const [preview, setPreview] = useState(false)
  const [published, setPublished] = useState(null)
  const [ownerToken, setOwnerToken] = useState(token)
  const [saved, setSaved] = useState(false)
  const auth = credential()
  const setAt = (path, next) => setContent((previous) => setPath(previous, path, next))

  useEffect(() => {
    let alive = true
    async function start() {
      try {
        if (create) {
          const savedKey = Object.keys(localStorage).find((key) => key.startsWith('love-letter-draft-'))
          const savedDraft = savedKey ? JSON.parse(localStorage.getItem(savedKey)) : null
          if (savedDraft?.id && savedDraft?.content) { if (alive) { setId(savedDraft.id); setContent(savedDraft.content) }; return }
          const result = await requestLetter({ action: 'start', credential: auth })
          if (alive) setId(result.id)
        } else {
          const result = await readLetter(propId)
          const draft = localStorage.getItem(draftKey(propId))
          if (alive) { setId(propId); setContent(draft ? JSON.parse(draft).content : result.content) }
        }
      } catch (err) {
        if (alive) {
          if (create && /passcode session expired/i.test(err.message)) { sessionStorage.removeItem('love-letter-create-session'); window.location.reload(); return }
          setError(err.message)
        }
      } finally { if (alive) setLoading(false) }
    }
    start()
    return () => { alive = false }
  }, [create, propId])

  useEffect(() => {
    if (!id || loading || published) return
    try { localStorage.setItem(draftKey(id), JSON.stringify({ id, content, updatedAt: Date.now() })) }
    catch { setError('Draft could not be saved in this browser. Free some storage space and try again.') }
  }, [id, content, loading, published])

  async function addFile(file, kind, replaceIndex = -1) {
    setError('')
    const photos = content.memories?.photos || []; const videos = content.memories?.videos || []
    const items = kind === 'photo' ? photos : videos
    let slot = kind === 'photo' ? nextSlot(photos, 'photo', 8) : kind === 'video' ? nextSlot(videos, 'video', 8) : 0
    if (replaceIndex >= 0 && items[replaceIndex]) {
      try { const found = new URL(items[replaceIndex].src).pathname.match(new RegExp(`/${kind}-(\\d+)-`))?.[1]; if (found !== undefined) slot = Number(found) } catch { /* use the next free slot for an invalid old URL */ }
    }
    if (kind === 'photo' && replaceIndex < 0 && slot >= 8) return setError('You can add up to 8 photos. Remove one before adding another.')
    if (kind === 'video' && replaceIndex < 0 && slot >= 8) return setError('You can add up to 8 videos. Remove one before adding another.')
    const max = kind === 'video' ? 30 * 1024 * 1024 : kind === 'song' ? 8 * 1024 * 1024 : Infinity
    if (file.size > max) return setError(kind === 'video' ? 'That video is larger than 30 MB. Choose a smaller MP4.' : 'That song is larger than 8 MB. Choose a smaller MP3 or M4A.')
    if (kind === 'video' && (!file.name.toLowerCase().endsWith('.mp4') || (file.type && file.type !== 'video/mp4'))) return setError('Videos must be MP4 files. Convert the video to MP4 and try again.')
    if (kind === 'song' && !(/\.(mp3|m4a)$/i.test(file.name))) return setError('Songs must be MP3 or M4A files.')
    setUploading(file.name); setProgress(0)
    try {
      let readyFile = file; let ext = file.name.split('.').pop().toLowerCase()
      if (kind === 'photo') { readyFile = await photoForUpload(file); ext = 'webp' }
      if (kind === 'song') { ext = /\.m4a$/i.test(file.name) ? 'm4a' : 'mp3'; readyFile = new File([file], `song.${ext}`, { type: ext === 'mp3' ? 'audio/mpeg' : 'audio/mp4' }) }
      if (kind === 'video') readyFile = new File([file], 'memory.mp4', { type: 'video/mp4' })
      const pathname = `love-letters/${id}/media/${kind}-${slot}-${crypto.randomUUID()}.${ext}`
      const blob = await upload(pathname, readyFile, { access: 'public', handleUploadUrl: '/api/upload', clientPayload: JSON.stringify({ id, kind, credential: auth, editToken: ownerToken }), onUploadProgress: ({ percentage }) => setProgress(Math.round(percentage)) })
      if (kind === 'photo') setAt(['memories','photos'], replaceIndex < 0 ? [...photos, { src: blob.url, alt: '', caption: '', date: '' }] : photos.map((item, i) => i === replaceIndex ? { ...item, src: blob.url } : item))
      if (kind === 'video') setAt(['memories','videos'], replaceIndex < 0 ? [...videos, { src: blob.url, poster: '', caption: '', date: '', muted: true }] : videos.map((item, i) => i === replaceIndex ? { ...item, src: blob.url } : item))
      if (kind === 'song') setAt(['film','music'], blob.url)
    } catch (err) { setError(err.message || 'Upload failed. Check the file and your connection, then try again.') }
    finally { setUploading(''); setProgress(0) }
  }

  async function save() {
    setBusy(true); setError('')
    try {
      if (create && !published) {
        const result = await requestLetter({ action: 'publish', credential: auth, id, content })
        const share = `${location.origin}/g/${result.id}`; const edit = `${location.origin}/edit/${result.id}#${result.editToken}`
        sessionStorage.setItem(`love-letter-edit-${result.id}`, result.editToken)
        localStorage.removeItem(draftKey(id))
        setOwnerToken(result.editToken); setPublished({ id: result.id, share, edit }); setId(result.id); setSaved(true)
      } else { await requestLetter({ action: 'update', id, content, credential: auth, editToken: ownerToken }); setSaved(true) }
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  async function removeLetter() {
    if (!window.confirm('Delete this letter and every photo, video, and song it contains? This cannot be undone.')) return
    setBusy(true); setError('')
    try { await requestLetter({ action: 'delete', id, credential: auth, editToken: ownerToken }); localStorage.removeItem(draftKey(id)); sessionStorage.removeItem(`love-letter-edit-${id}`); location.assign('/') }
    catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  async function copy(value) { try { await navigator.clipboard.writeText(value); setSaved(true) } catch { setError('Copy was blocked by this browser. Press and hold the link to copy it.') } }

  if (loading) return <main className="night grid min-h-svh place-items-center text-cream"><LoaderCircle className="animate-spin"/> Loading your letter…</main>
  if (error && !id) return <main className="night min-h-svh px-5 py-16 text-center text-cream"><p>{error}</p><a className="mt-5 inline-block underline" href="/create">Back to create</a></main>
  if (preview) return <main className="min-h-svh bg-wine"><button onClick={() => setPreview(false)} className="fixed right-3 top-3 z-[60] min-h-11 rounded-full bg-cream px-4 text-burgundy shadow-lg">Close preview</button><ContentProvider value={content}><Story/></ContentProvider></main>
  const photos = content.memories?.photos || []; const videos = content.memories?.videos || []
  return <main className="min-h-svh bg-[#fbf3e6] px-4 pb-12 text-wine">
      <header className="mx-auto max-w-3xl pb-5 pt-6"><a href="/" className="flex items-center gap-2 text-sm text-burgundy"><ArrowLeft size={17}/> Back to the original letter</a><p className="mt-4 font-hand text-2xl text-rose">Made with love</p><h1 className="text-4xl italic text-burgundy">{create && !published ? 'Write your letter' : 'Edit your letter'}</h1><p className="mt-1 text-base">Your draft saves on this device as you work.</p></header>
    <div className="mx-auto max-w-3xl space-y-4">
      <details open className="grain rounded-2xl border border-gold/40 bg-paper p-4 shadow-sm"><summary className="cursor-pointer font-hand text-2xl text-burgundy">Your words</summary><p className="mb-4 mt-2 text-sm">Edit every text field from the original story. Use arrows to reorder lists.</p><Fields value={content} onChange={setAt}/></details>
      <details open className="rounded-2xl border border-gold/40 bg-paper p-4 shadow-sm"><summary className="cursor-pointer font-hand text-2xl text-burgundy">Photos · {photos.length}/8</summary><p className="mt-2 text-sm">Photos are resized in this browser to max 1200 px and WebP before upload.</p>{photos.map((photo, index) => <div key={photo.src} className="mt-2 flex items-center gap-3 rounded-xl bg-cream/70 p-2"><img src={photo.src} alt="" className="h-16 w-14 rounded object-cover"/><span className="min-w-0 flex-1 truncate text-sm">{photo.caption || `Photo ${index + 1}`}</span><label className="cursor-pointer rounded p-2 text-burgundy">Replace<input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files[0] && addFile(e.target.files[0], 'photo', index)}/></label><button onClick={() => setAt(['memories','photos'], photos.filter((_, i) => i !== index))} className="p-2 text-rose" aria-label="Remove photo"><Trash2 size={17}/></button></div>)}<label className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-burgundy px-4 text-cream"><ImagePlus size={17}/> Add photo<input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files[0] && addFile(e.target.files[0], 'photo')}/></label></details>
      <details open className="rounded-2xl border border-gold/40 bg-paper p-4 shadow-sm"><summary className="cursor-pointer font-hand text-2xl text-burgundy">Videos · {videos.length}/8</summary><p className="mt-2 text-sm">MP4 only, up to 30 MB each.</p>{videos.map((video, index) => <div key={video.src} className="mt-2 flex items-center gap-3 rounded-xl bg-cream/70 p-2"><Video size={20}/><span className="min-w-0 flex-1 truncate text-sm">{video.caption || `Video ${index + 1}`}</span><label className="cursor-pointer rounded p-2 text-burgundy">Replace<input type="file" accept="video/mp4,.mp4" className="sr-only" onChange={(e) => e.target.files[0] && addFile(e.target.files[0], 'video', index)}/></label><button onClick={() => setAt(['memories','videos'], videos.filter((_, i) => i !== index))} className="p-2 text-rose" aria-label="Remove video"><Trash2 size={17}/></button></div>)}<label className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-burgundy px-4 text-cream"><Video size={17}/> Add MP4<input type="file" accept="video/mp4,.mp4" className="sr-only" onChange={(e) => e.target.files[0] && addFile(e.target.files[0], 'video')}/></label></details>
      <details open className="rounded-2xl border border-gold/40 bg-paper p-4 shadow-sm"><summary className="cursor-pointer font-hand text-2xl text-burgundy">Song</summary><p className="mt-2 text-sm">MP3 or M4A, up to 8 MB.</p>{content.film?.music && <div className="mt-2 flex items-center gap-3"><FileAudio2 size={20}/><span className="min-w-0 flex-1 truncate text-sm">Song added</span><button onClick={() => setAt(['film','music'], '')} className="p-2 text-rose" aria-label="Remove song"><Trash2 size={17}/></button></div>}<label className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-burgundy px-4 text-cream"><FileAudio2 size={17}/> {content.film?.music ? 'Replace song' : 'Add song'}<input type="file" accept="audio/mpeg,audio/mp4,.mp3,.m4a" className="sr-only" onChange={(e) => e.target.files[0] && addFile(e.target.files[0], 'song')}/></label></details>
      {uploading && <div className="rounded-xl bg-blush/40 p-3" aria-live="polite"><div className="flex items-center gap-2"><LoaderCircle size={17} className="animate-spin"/> Uploading {uploading} · {progress}%</div><progress value={progress} max="100" className="mt-2 w-full"/></div>}
      {error && <p role="alert" className="rounded-xl border border-rose/40 bg-rose/10 p-3 text-burgundy">{error}</p>}
      {published && <section className="rounded-2xl border border-gold/50 bg-cream p-4"><h2 className="font-hand text-2xl text-burgundy">Your letter is published</h2><p className="mt-2 text-sm">Share this link:</p><div className="mt-1 flex gap-2"><input readOnly value={published.share} className="min-w-0 flex-1 rounded border px-2 text-sm"/><button onClick={() => copy(published.share)} aria-label="Copy share link" className="rounded bg-burgundy p-3 text-cream"><Copy size={17}/></button></div><p className="mt-3 text-sm">Keep this private edit link safe:</p><div className="mt-1 flex gap-2"><input readOnly value={published.edit} className="min-w-0 flex-1 rounded border px-2 text-xs"/><button onClick={() => copy(published.edit)} aria-label="Copy private edit link" className="rounded bg-burgundy p-3 text-cream"><Copy size={17}/></button></div></section>}
      <div className="sticky bottom-2 flex flex-wrap justify-center gap-2 rounded-2xl border border-gold/50 bg-cream/95 p-2 shadow-xl backdrop-blur"><button onClick={() => setPreview(true)} disabled={!!uploading} className="flex min-h-11 items-center gap-2 rounded-full border border-burgundy/30 px-4 text-burgundy"><Eye size={17}/> Preview</button><button onClick={save} disabled={busy || !!uploading || !id} className="flex min-h-11 items-center gap-2 rounded-full bg-burgundy px-5 text-cream disabled:opacity-60"><Save size={17}/>{busy ? 'Saving…' : create && !published ? 'Publish letter' : 'Save changes'}</button>{(!create || published) && <button onClick={removeLetter} disabled={busy} aria-label="Delete letter" className="grid min-h-11 w-11 place-items-center rounded-full border border-rose/40 text-rose"><Trash2 size={17}/></button>}</div>
      {saved && <p className="text-center text-sm text-burgundy" aria-live="polite">Saved. You can keep editing.</p>}
    </div>
  </main>
}
