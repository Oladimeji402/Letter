import { useState } from 'react'
import { motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { useContent } from '../../content/ContentContext.jsx'
import NextButton from '../ui/NextButton.jsx'

// a small folded note: the cover swings up to show what is written inside
function Note({ note, open, onToggle, tilt }) {
  return (
    <button onClick={onToggle} aria-expanded={open} className="relative block min-h-48 w-full text-center" style={{ perspective: 900, rotate: `${tilt}deg` }}>
      <span className="grain absolute inset-0 grid place-items-center rounded bg-cream p-3 shadow-xl">
        <span className="font-hand text-[1.4rem] leading-snug text-wine" aria-hidden={!open}>{note.text}</span>
      </span>
      <motion.span className="absolute inset-0 block" style={{ transformOrigin: 'top', transformStyle: 'preserve-3d' }}
        animate={{ rotateX: open ? 172 : 0 }} transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}>
        <span className="face flex flex-col items-center justify-center gap-3 rounded border border-gold/60 bg-burgundy text-cream shadow-lg">
          <Heart size={26} className="fill-blush text-blush" aria-hidden />
          <span className="text-2xl italic">{note.label}</span>
        </span>
      </motion.span>
    </button>
  )
}

export default function Reasons() {
  const { reasons } = useContent()
  const [open, setOpen] = useState([])
  const [seen, setSeen] = useState(new Set())
  const toggle = (i) => {
    setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]))
    setSeen((s) => new Set(s).add(i))
  }
  return (
    <section id="reasons" tabIndex={-1} className="overflow-hidden px-4 py-20 outline-none" style={{ background: 'linear-gradient(#fbf3e6, #f3d9d2)' }}>
      <h2 className="text-center text-balance text-5xl leading-tight text-burgundy">{reasons.title}</h2>
      <p className="mt-3 text-center italic">{reasons.intro}</p>
      {/* top padding leaves room for the lifted covers */}
      <div className="mx-auto mt-12 grid max-w-2xl grid-cols-2 gap-x-3 gap-y-10 sm:grid-cols-3 sm:gap-x-6">
        {reasons.notes.map((n, i) => (
          <Note key={n.label} note={n} open={open.includes(i)} onToggle={() => toggle(i)} tilt={i % 2 ? 1.5 : -1.5} />
        ))}
      </div>
      <p className="mt-8 text-center font-hand text-2xl text-burgundy" aria-live="polite">
        {seen.size === reasons.notes.length ? 'And that is only the start.' : `${seen.size} of ${reasons.notes.length} opened`}
      </p>
      <NextButton to="finale">One last surprise</NextButton>
    </section>
  )
}
