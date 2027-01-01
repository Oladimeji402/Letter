import { motion, useReducedMotion } from 'framer-motion'
import { Heart } from 'lucide-react'

const COLORS = ['#ecc3c0', '#d8667a', '#c19a55', '#fbf3e6']
// fixed pseudo-random layout so hearts don't jump on re-render
const spread = (n) => Array.from({ length: n }, (_, i) => ({
  left: (i * 37 + 7) % 92, size: 12 + ((i * 7) % 18), dur: 7 + ((i * 5) % 7), delay: (i * 0.9) % 7, color: COLORS[i % 4],
}))

export default function FloatingHearts({ count = 14, burst = 0 }) {
  const reduce = useReducedMotion()
  if (reduce) {
    return <div aria-hidden className="pointer-events-none absolute inset-0">
      {spread(10).map((h, i) => <Heart key={i} size={h.size} color={h.color} fill={h.color} className="absolute opacity-60" style={{ left: `${h.left}%`, top: `${(i * 29 + 5) % 95}%` }} />)}
    </div>
  }
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {spread(count).map((h, i) => (
        <motion.span key={i} className="absolute top-full" style={{ left: `${h.left}%` }}
          animate={{ y: ['0vh', '-115svh'], x: [0, 18, -12, 8], opacity: [0, 0.8, 0.8, 0] }}
          transition={{ duration: h.dur, delay: h.delay, repeat: Infinity, ease: 'linear' }}>
          <Heart size={h.size} color={h.color} fill={h.color} />
        </motion.span>
      ))}
      {burst > 0 && spread(26).map((h, i) => (
        <motion.span key={`${burst}-${i}`} className="absolute left-1/2 top-[68%]"
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.3 }}
          animate={{ x: Math.cos(i * 2.4) * (50 + (i % 5) * 28), y: Math.sin(i * 2.4) * (80 + (i % 4) * 45) - 130, opacity: 0, scale: 1.4 }}
          transition={{ duration: 2, ease: 'easeOut' }}>
          <Heart size={h.size} color={h.color} fill={h.color} />
        </motion.span>
      ))}
    </div>
  )
}
