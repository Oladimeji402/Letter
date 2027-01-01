import { useEffect, useRef, useState } from 'react'
import { Play } from 'lucide-react'

export default function VideoMemory({ video, index }) {
  const ref = useRef(null)
  const [started, setStarted] = useState(false)
  const [nearViewport, setNearViewport] = useState(false)
  const play = () => { setStarted(true); ref.current.play().catch(() => {}) }
  useEffect(() => {
    const element = ref.current
    if (!video?.src || !element || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setNearViewport(true)
      if (entry.intersectionRatio >= 0.55) {
        element.preload = 'auto'
        if ((video.muted ?? true) || started) element.play().catch(() => {})
      } else element.pause()
    }, { rootMargin: '300px 0px', threshold: [0, 0.55] })
    observer.observe(element)
    return () => { observer.disconnect(); element.pause() }
  }, [started, video?.muted, video?.src])
  if (!video?.src) return null
  return (
    <figure id={`video-memory-${index}`} className="mx-auto mt-14 max-w-xs rotate-1 bg-white p-3 pb-4 shadow-2xl">
      <div className="relative">
        <video ref={ref} src={video.src} poster={nearViewport ? video.poster : undefined} preload="none" playsInline loop controls={started} muted={video.muted ?? true}
          onPlay={() => setStarted(true)} className="block aspect-[4/5] w-full bg-wine object-cover" />
        {!started && (
          <button onClick={play} aria-label={`Play video: ${video.caption}`} className="absolute inset-0 grid place-items-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-cream/95 text-burgundy shadow-xl"><Play className="ml-1 fill-current" /></span>
          </button>
        )}
      </div>
      <figcaption className="pt-3 text-center font-hand text-wine">
        <span className="block text-2xl">{video.caption}</span>
        {video.date && <span className="text-lg text-burgundy/70">{video.date}</span>}
      </figcaption>
    </figure>
  )
}
