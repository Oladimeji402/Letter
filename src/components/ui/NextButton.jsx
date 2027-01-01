import { ChevronDown } from 'lucide-react'
import { useReducedMotion } from 'framer-motion'

export default function NextButton({ to, children, light = false }) {
  const reduce = useReducedMotion()
  const go = () => {
    const el = document.getElementById(to)
    el?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
    el?.focus({ preventScroll: true })
  }
  return (
    <button onClick={go} className={`mx-auto mt-12 flex min-h-12 items-center gap-2 rounded-full border px-6 py-3 italic ${light ? 'border-gold/70 text-cream' : 'border-burgundy/40 text-burgundy'}`}>
      {children} <ChevronDown size={18} aria-hidden />
    </button>
  )
}
