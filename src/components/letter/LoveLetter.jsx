import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, Play } from 'lucide-react'
import { useContent } from '../../content/ContentContext.jsx'
import NextButton from '../ui/NextButton.jsx'
import LoveFilm from '../film/LoveFilm.jsx'

// The outer box is watched for visibility; the inner one is clipped and revealed.
// (A fully clipped element never counts as "in view", so it can't watch itself.)
function Write({ children, delay = 0.1, className = '' }) {
  return (
    <motion.div className={className} initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.3 }}>
      <motion.div transition={{ duration: 1.2, delay }} variants={{
        hidden: { opacity: 0, y: 8, clipPath: 'inset(0 0 100% 0)' },
        shown: { opacity: 1, y: 0, clipPath: 'inset(0 0 -20% 0)' },
      }}>
        {children}
      </motion.div>
    </motion.div>
  )
}

// one third of the sheet, swinging open from its top edge
function Fold({ children, delay, className = '' }) {
  return (
    <motion.div className={`grain bg-cream px-7 sm:px-12 ${className}`}
      style={{ transformOrigin: 'top', transformPerspective: 1200 }}
      initial={{ rotateX: -88, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  )
}

export default function LoveLetter() {
  const { film, letter, names } = useContent()
  const [playing, setPlaying] = useState(false)
  const audio = useRef(null)
  // start the music inside the tap itself, otherwise phones block it
  const play = () => {
    if (audio.current) {
      audio.current.currentTime = 0
      audio.current.volume = 0.6
      audio.current.play().catch(() => {})
    }
    setPlaying(true)
  }
  const close = (finished) => {
    audio.current?.pause()
    setPlaying(false)
    if (finished) requestAnimationFrame(() => document.getElementById('memories')?.scrollIntoView())
  }
  return (
    <section id="letter" tabIndex={-1} className="px-4 py-10 outline-none" style={{ background: 'linear-gradient(#45101f, #8d3a4d 55%, #ecc3c0)' }}>
      <article className="mx-auto max-w-xl font-hand text-[1.6rem] leading-[1.45] text-wine" style={{ filter: 'drop-shadow(0 24px 30px rgba(46,10,22,.45))' }}>
        <Fold delay={0.2} className="rounded-t-md pt-10 pb-5">
          <p className="text-right text-xl text-burgundy/80">{letter.date}</p>
          <h2 className="mt-4 text-4xl font-semibold text-burgundy">{letter.greeting}</h2>
        </Fold>
        <Fold delay={0.7} className="border-t border-burgundy/10 py-5">
          {letter.paragraphs.map((p, i) => (
            <Write key={i} className="mb-5" delay={i === 0 ? 1.3 : 0.1}><p>{p}</p></Write>
          ))}
        </Fold>
        <Fold delay={1.2} className="rounded-b-md border-t border-burgundy/10 pt-4 pb-10 text-right">
          <Write delay={0.2}>
            <p>{letter.closing}</p>
            <p className="mt-1 text-4xl font-semibold text-burgundy">{names.you}</p>
            <Heart className="ml-auto mt-2 fill-rose text-rose" size={22} aria-hidden />
          </Write>
        </Fold>
      </article>
      <button onClick={play} className="mx-auto mt-12 flex min-h-14 items-center gap-3 rounded-full bg-burgundy px-8 text-xl font-semibold text-cream shadow-2xl active:scale-95">
        <Play size={20} className="fill-current" aria-hidden /> {film.button}
      </button>
      {film.music && <audio ref={audio} src={film.music} loop preload="auto" />}
      <AnimatePresence>{playing && <LoveFilm audio={audio} onClose={close} />}</AnimatePresence>
      <NextButton to="memories">See our memories</NextButton>
    </section>
  )
}
