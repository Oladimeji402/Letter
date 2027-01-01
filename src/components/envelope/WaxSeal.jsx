import { motion } from 'framer-motion'

const HEART = 'M50 88C22 70 6 53 6 33C6 19 17 9 29 9c9 0 17 5 21 13C54 14 62 9 71 9c12 0 23 10 23 24 0 20-16 37-44 55z'
const LEFT = '0 0, 52% 0, 45% 30%, 56% 48%, 44% 68%, 50% 100%, 0 100%'
const RIGHT = '52% 0, 100% 0, 100% 100%, 50% 100%, 44% 68%, 56% 48%, 45% 30%'

function Wax({ id }) {
  return (
    <svg viewBox="0 0 100 96" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id={id} cx="35%" cy="28%" r="80%">
          <stop offset="0" stopColor="#e0475a" /><stop offset=".55" stopColor="#a8132c" /><stop offset="1" stopColor="#65081a" />
        </radialGradient>
      </defs>
      <path d={HEART} fill={`url(#${id})`} stroke="#7d0d22" strokeWidth="5" strokeLinejoin="round" />
      <path d={HEART} fill="none" stroke="#f08a92" strokeOpacity=".55" strokeWidth="1.4" transform="translate(50 47) scale(.74) translate(-50 -47)" />
      <ellipse cx="29" cy="27" rx="11" ry="6" fill="#fff" opacity=".28" transform="rotate(-35 29 27)" />
    </svg>
  )
}

export default function WaxSeal({ broken }) {
  // one solid seal until it breaks, so no seam shows beforehand
  if (!broken) return <span className="block h-full w-full" style={{ filter: 'drop-shadow(0 5px 5px rgba(46,10,22,.45))' }}><Wax id="wax" /></span>
  return [LEFT, RIGHT].map((shape, i) => (
    <motion.span key={i} className="absolute inset-0 block"
      style={{ filter: 'drop-shadow(0 5px 5px rgba(46,10,22,.45))' }}
      initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
      animate={{ x: i ? 46 : -46, y: 70, rotate: i ? 38 : -38, opacity: 0 }}
      transition={{ duration: 0.8, ease: [0.4, 0, 0.7, 0.4] }}>
      <span className="block h-full w-full" style={{ clipPath: `polygon(${shape})` }}><Wax id={`wax${i}`} /></span>
    </motion.span>
  ))
}
