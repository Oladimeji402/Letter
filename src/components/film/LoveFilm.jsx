import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Pause, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react'
import { useContent } from '../../content/ContentContext.jsx'
import FloatingHearts from '../finale/FloatingHearts.jsx'

// slow camera moves, alternated from scene to scene
const MOVES = [
  [{ scale: 1.02, x: '0%' }, { scale: 1.16, x: '-2%' }],
  [{ scale: 1.16, x: '2%' }, { scale: 1.03, x: '-1%' }],
]
const EMPTY_SCENES = []

function Scene({ scene, n, paused, memories }) {
  const reduce = useReducedMotion()
  const video = useRef(null)
  useEffect(() => {
    if (!video.current) return
    if (paused) video.current.pause()
    else video.current.play().catch(() => {})
  }, [paused])

  if (scene.words) {
    return <p className="grid h-full place-items-center text-balance px-8 text-center text-5xl italic leading-tight text-cream">{scene.words}</p>
  }
  const photo = scene.photo !== undefined && memories.photos[scene.photo]
  const clip = scene.video !== undefined && memories.videos[scene.video]
  const [from, to] = MOVES[n % 2]
  return (
    <>
      {photo && (
        <motion.img src={photo.src} alt={photo.alt} className="h-full w-full object-cover"
          initial={reduce ? false : from} animate={reduce ? undefined : to}
          transition={{ duration: scene.seconds + 1, ease: 'linear' }} />
      )}
      {clip && <video ref={video} src={clip.src} poster={clip.poster} muted={clip.muted ?? true} playsInline loop autoPlay className="h-full w-full object-cover" />}
      <div className="absolute inset-0" style={{ background: 'linear-gradient(transparent 50%, rgba(20,4,10,.88))' }} />
      <motion.p className="absolute inset-x-0 bottom-8 text-balance px-6 text-center font-hand text-4xl leading-snug text-cream"
        initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 1.2 }}>
        {scene.line}
      </motion.p>
    </>
  )
}

export default function LoveFilm({ audio, onClose }) {
  const { film, memories } = useContent()
  const [index, setIndex] = useState(0)
  const [time, setTime] = useState(0)
  const [paused, setPaused] = useState(false)
  const [muted, setMuted] = useState(false)
  const [done, setDone] = useState(false)
  const root = useRef(null)
  const pausedForVisibility = useRef(false)
  const scenes = Array.isArray(film.scenes) ? film.scenes : EMPTY_SCENES
  const scene = scenes[index] || { words: '', seconds: 1 }

  useEffect(() => {
    const previous = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    root.current.focus()
    const key = (e) => e.key === 'Escape' && onClose(false)
    const hidden = () => {
      if (document.hidden) {
        setPaused((currentlyPaused) => {
          if (!currentlyPaused) pausedForVisibility.current = true
          return true
        })
      } else if (pausedForVisibility.current) {
        pausedForVisibility.current = false
        setPaused(false)
      }
    }
    window.addEventListener('keydown', key)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      document.documentElement.style.overflow = previous
      window.removeEventListener('keydown', key)
      document.removeEventListener('visibilitychange', hidden)
    }
  }, [])

  useEffect(() => {
    const a = audio.current
    if (!a) return
    a.muted = muted
    if (paused) a.pause()
    else a.play().catch(() => {})
  }, [paused, muted, audio])

  useEffect(() => {
    if (paused || done) return
    const id = setInterval(() => setTime((t) => t + 0.1), 100)
    return () => clearInterval(id)
  }, [paused, done])

  useEffect(() => {
    if (!scenes.length) { setDone(true); return }
    if (done || time < scene.seconds) return
    if (index === scenes.length - 1) setDone(true)
    else { setIndex(index + 1); setTime(0) }
  }, [time, scene, index, done])

  const restart = () => { setIndex(0); setTime(0); setDone(false); setPaused(false); if (audio.current) audio.current.currentTime = 0 }
  const control = 'grid h-12 w-12 place-items-center rounded-full border border-cream/35 text-cream'

  return createPortal(
    <motion.div ref={root} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Our film"
      className="fixed inset-0 z-50 flex flex-col bg-black outline-none"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
      <div className="flex gap-1 px-3 pt-3" aria-hidden>
        {scenes.map((s, i) => (
          <span key={i} className="h-[3px] flex-1 overflow-hidden rounded bg-cream/25">
            <span className="block h-full bg-gold" style={{ width: `${done || i < index ? 100 : i === index ? Math.min(100, (time / s.seconds) * 100) : 0}%` }} />
          </span>
        ))}
      </div>

      <div className="relative mx-auto my-3 w-full max-w-lg flex-1 overflow-hidden" onClick={() => !done && setPaused((p) => !p)}>
        <AnimatePresence>
          <motion.div key={index} className="absolute inset-0 overflow-hidden"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.1 }}>
            <Scene scene={scene} n={index} paused={paused} memories={memories} />
          </motion.div>
        </AnimatePresence>
        {(done || scene.words) && <FloatingHearts count={8} />}
        {done && (
          <div className="absolute inset-x-0 bottom-10 flex flex-col items-center gap-3">
            <button onClick={() => onClose(true)} className="min-h-14 rounded-full bg-cream px-8 text-xl font-semibold text-burgundy">{film.end}</button>
            <button onClick={restart} className="flex min-h-11 items-center gap-2 italic text-cream"><RotateCcw size={16} aria-hidden /> Watch again</button>
          </div>
        )}
      </div>

      <div className="flex justify-center gap-5 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button className={control} onClick={() => (done ? restart() : setPaused((p) => !p))} aria-label={paused || done ? 'Play' : 'Pause'}>{paused || done ? <Play /> : <Pause />}</button>
        <button className={control} onClick={() => setMuted((m) => !m)} aria-label={muted ? 'Turn music on' : 'Turn music off'}>{muted ? <VolumeX /> : <Volume2 />}</button>
        <button className={control} onClick={() => onClose(false)} aria-label="Close film"><X /></button>
      </div>
    </motion.div>,
    document.body,
  )
}
