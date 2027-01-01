import { useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useContent } from '../../content/ContentContext.jsx'
import PhotoStack from './PhotoStack.jsx'
import VideoMemory from './VideoMemory.jsx'
import Timeline from './Timeline.jsx'
import NextButton from '../ui/NextButton.jsx'

export default function Scrapbook() {
  const { memories } = useContent()
  const photos = memories.photos || []
  const videos = memories.videos || []
  const [index, setIndex] = useState(0)
  const reduce = useReducedMotion()
  const show = (i) => {
    if (!photos.length) return
    setIndex(Math.min(i, photos.length - 1))
    document.getElementById('photo-stack')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
  }
  const showVideo = (i) => {
    document.getElementById(`video-memory-${i}`)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
  }
  return (
    <section id="memories" tabIndex={-1} className="grain overflow-hidden px-5 py-16 outline-none" style={{ backgroundColor: '#ecc3c0' }}>
      <h2 className="text-center text-5xl text-burgundy">{memories.title}</h2>
      <p className="mb-10 mt-2 text-center italic">{memories.intro}</p>
      <PhotoStack photos={photos} index={index} setIndex={setIndex} />
      {videos.map((v, i) => <VideoMemory key={v.caption} video={v} index={i} />)}
      <Timeline title={memories.timelineTitle} items={memories.timeline} onShow={show} onShowVideo={showVideo} />
      <NextButton to="reasons">What I love about you</NextButton>
    </section>
  )
}
