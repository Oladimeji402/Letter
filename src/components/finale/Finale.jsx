import { useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { Heart, RotateCcw } from 'lucide-react'
import FloatingHearts from './FloatingHearts.jsx'
import { useContent } from '../../content/ContentContext.jsx'

export default function Finale({ onReplay }) {
  const { finale } = useContent()
  const ref = useRef(null)
  const visible = useInView(ref, { amount: 0.2 })
  const [burst, setBurst] = useState(0)
  const rise = (delay) => ({
    initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.6 }, transition: { duration: 1.4, delay },
  })
  return (
    <section ref={ref} id="finale" tabIndex={-1} className="night relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 py-16 text-center text-cream outline-none">
      {visible && <FloatingHearts burst={burst} />}
      <div className="relative">
        <motion.p {...rise(0.1)} className="text-[clamp(5rem,30vw,10rem)] leading-none text-transparent"
          style={{ backgroundImage: 'linear-gradient(160deg,#f6e2b0,#c19a55 55%,#f3d9a0)', backgroundClip: 'text', WebkitBackgroundClip: 'text' }}>
          {finale.year}
        </motion.p>
        <motion.h2 {...rise(0.7)} className="mx-auto mt-4 max-w-md text-balance text-5xl italic leading-tight">{finale.headline}</motion.h2>
        <motion.p {...rise(1.4)} className="mx-auto mt-6 max-w-xs text-balance font-hand text-3xl leading-snug text-blush">{finale.message}</motion.p>
        <motion.div {...rise(2)}>
          <button onClick={() => setBurst((b) => b + 1)} className="mt-10 inline-flex min-h-14 items-center gap-3 rounded-full bg-cream px-8 text-xl font-semibold text-burgundy shadow-2xl active:scale-95">
            <Heart className="fill-rose text-rose" size={20} aria-hidden /> {finale.button}
          </button>
        </motion.div>
        <p className="mt-4 min-h-8 italic" aria-live="polite">{burst > 0 && finale.after}</p>
        <button onClick={onReplay} className="mx-auto mt-4 flex min-h-11 items-center gap-2 italic text-cream/80 underline underline-offset-4">
          <RotateCcw size={16} aria-hidden /> {finale.replay}
        </button>
      </div>
    </section>
  )
}
