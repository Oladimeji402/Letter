import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import Envelope from './Envelope.jsx'
import { useContent } from '../../content/ContentContext.jsx'

export default function EnvelopeScene({ onOpened }) {
  const { intro } = useContent()
  const [stage, setStage] = useState(0)
  const reduce = useReducedMotion()
  const timers = useRef([])
  const rx = useSpring(useMotionValue(0), { stiffness: 90, damping: 14 })
  const ry = useSpring(useMotionValue(0), { stiffness: 90, damping: 14 })
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // gentle tilt that follows a finger or mouse
  const tilt = (e) => {
    if (reduce || stage) return
    ry.set((e.clientX / window.innerWidth - 0.5) * 16)
    rx.set((0.5 - e.clientY / window.innerHeight) * 12)
  }
  const level = () => { rx.set(0); ry.set(0) }

  const open = () => {
    if (stage) return
    level()
    if (reduce) return onOpened()
    setStage(1)
    const at = (ms, fn) => timers.current.push(setTimeout(fn, ms))
    at(550, () => setStage(2))
    at(1500, () => setStage(3))
    at(3100, onOpened)
  }

  return (
    <div onPointerMove={tilt} onPointerUp={level} onPointerLeave={level}
      className="night flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 py-10 text-center text-cream">
      <h1 className="max-w-sm text-balance text-4xl italic leading-tight">{intro.above}</h1>
      {/* extra top room so the rising letter never covers the heading */}
      <motion.div className="mt-24 mb-10" style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
        initial={{ y: 30, opacity: 0 }} animate={{ y: stage >= 2 ? 72 : 0, opacity: 1 }} transition={{ duration: 1 }}>
        <Envelope stage={stage} onSeal={open} />
      </motion.div>
      <p className={`max-w-xs text-balance text-xl transition-opacity duration-300 ${stage ? 'opacity-0' : ''}`}>{intro.below}</p>
      <p className={`mt-2 font-hand text-2xl text-blush transition-opacity duration-300 ${stage >= 2 ? 'opacity-0' : ''}`} aria-live="polite">{stage ? 'Opening...' : intro.hint}</p>
    </div>
  )
}
