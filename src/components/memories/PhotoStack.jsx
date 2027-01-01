import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function PhotoStack({ photos = [], index, setIndex }) {
  const root = useRef(null)
  const [nearViewport, setNearViewport] = useState(false)
  const shown = photos.length ? index % photos.length : 0
  useEffect(() => {
    const element = root.current
    if (!element || typeof IntersectionObserver === 'undefined') { setNearViewport(true); return }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNearViewport(true); observer.disconnect() }
    }, { rootMargin: '300px 0px' })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!nearViewport || photos.length < 2) return
    for (const offset of [-1, 1]) {
      const adjacent = photos[(shown + offset + photos.length) % photos.length]
      const image = new Image()
      image.decoding = 'async'
      image.src = adjacent.src
    }
  }, [nearViewport, photos, shown])
  if (!photos.length) return <p className="mx-auto max-w-xs rounded bg-cream/70 p-5 text-center italic text-burgundy">No photos added yet.</p>
  const go = (d) => setIndex((i) => ((i % photos.length) + d + photos.length) % photos.length)
  const p = photos[shown]
  const arrow = 'grid h-12 w-12 place-items-center rounded-full bg-burgundy text-cream shadow-lg'
  return (
    <div ref={root} className="mx-auto max-w-sm" id="photo-stack">
      <div className="relative mx-auto w-[86%]">
        <div aria-hidden className="absolute inset-0 rotate-6 bg-white/80 shadow-lg" />
        <div aria-hidden className="absolute inset-0 -rotate-[4deg] bg-white shadow-lg" />
        <AnimatePresence mode="wait">
          <motion.figure key={shown} className="relative m-0 touch-pan-y select-none bg-white p-3 pb-4 shadow-2xl"
            initial={{ opacity: 0, x: 60, rotate: 7 }} animate={{ opacity: 1, x: 0, rotate: -1.5 }} exit={{ opacity: 0, x: -60, rotate: -8 }}
            transition={{ duration: 0.35 }}
            drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.7}
            onDragEnd={(_, info) => { if (info.offset.x < -60) go(1); else if (info.offset.x > 60) go(-1) }}>
            <span aria-hidden className="absolute -top-3 left-1/2 h-7 w-24 -translate-x-1/2 -rotate-3 bg-gold/45" />
            <img src={p.src} alt={p.alt} width="800" height="900" loading="lazy" draggable="false" decoding="async" className="block aspect-[8/9] w-full object-cover" />
            <figcaption className="px-1 pt-3 text-center font-hand text-wine">
              <span className="block text-2xl leading-tight">{p.caption}</span>
              {p.date && <span className="text-lg text-burgundy/70">{p.date}</span>}
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>
      <div className="mt-6 flex items-center justify-center gap-6">
        <button className={arrow} onClick={() => go(-1)} aria-label="Previous photo"><ChevronLeft /></button>
        <span className="min-w-14 text-center italic" aria-live="polite">{shown + 1} of {photos.length}</span>
        <button className={arrow} onClick={() => go(1)} aria-label="Next photo"><ChevronRight /></button>
      </div>
    </div>
  )
}
