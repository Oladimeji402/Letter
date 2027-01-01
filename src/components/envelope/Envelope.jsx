import { motion } from 'framer-motion'
import WaxSeal from './WaxSeal.jsx'

// stage: 0 closed, 1 seal breaking, 2 flap opening, 3 flap behind + letter rising
export default function Envelope({ stage, onSeal }) {
  const FLAP = 'polygon(0 0, 100% 0, 53% 97%, 50% 100%, 47% 97%)'
  return (
    <div className="envelope">
      {/* back panel */}
      <div className="env-layer grain rounded-md" style={{ backgroundColor: '#d9bd98', boxShadow: '0 30px 50px -12px rgba(0,0,0,.6), 0 8px 16px rgba(0,0,0,.3)' }} />

      {/* the letter */}
      <motion.div className="grain absolute left-[6%] right-[6%] top-[8%] h-[84%] rounded-sm bg-cream px-5 pt-5 text-center shadow-lg"
        style={{ zIndex: 2 }}
        animate={{ y: stage >= 3 ? '-58%' : '0%', scale: stage >= 3 ? 1.03 : 1 }}
        transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}>
        <p className="font-hand text-3xl text-burgundy">A Special Note, Just for You.</p>
        <div className="mx-auto mt-2 h-px w-16 bg-gold" />
      </motion.div>

      {/* front pocket: two sides and the bottom fold */}
      <div className="env-layer" style={{ zIndex: 3, filter: 'drop-shadow(0 -2px 3px rgba(80,40,20,.18))' }}>
        <div className="env-layer grain rounded-md" style={{ backgroundColor: '#ead3b1', clipPath: 'polygon(0 0, 52% 56%, 0 100%)' }} />
        <div className="env-layer grain rounded-md" style={{ backgroundColor: '#e6cda9', clipPath: 'polygon(100% 0, 48% 56%, 100% 100%)' }} />
        <div className="env-layer grain rounded-md" style={{ backgroundColor: '#f0dcbd', clipPath: 'polygon(0 100%, 47% 48%, 50% 46%, 53% 48%, 100% 100%)' }} />
      </div>

      {/* flap, hinged on its top edge */}
      <motion.div className="absolute left-0 top-0 h-[60%] w-full"
        style={{ transformOrigin: '50% 0%', transformStyle: 'preserve-3d', zIndex: stage >= 3 ? 1 : 4 }}
        animate={{ rotateX: stage >= 2 ? 180 : 0 }}
        transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}>
        <div className="face" style={{ filter: 'drop-shadow(0 4px 4px rgba(80,40,20,.3))' }}>
          <div className="face grain" style={{ clipPath: FLAP, background: 'linear-gradient(#e9d0ac, #f3e1c4)' }} />
        </div>
        <div className="face grain" style={{ clipPath: FLAP, transform: 'rotateX(180deg) scaleY(-1)', background: 'linear-gradient(#c99a93, #e4bcb4)' }} />
      </motion.div>

      {/* seal, sitting on the tip of the flap */}
      <div className="absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2" style={{ zIndex: 5, pointerEvents: stage ? 'none' : 'auto' }}>
        <motion.button onClick={onSeal} disabled={stage > 0} aria-label="Break the heart seal and open the letter"
          className="relative block h-[84px] w-[88px] rounded-full"
          animate={stage === 0 ? { scale: [1, 1.07, 1] } : { scale: 1 }}
          transition={stage === 0 ? { duration: 2.4, repeat: Infinity } : { duration: 0.2 }}
          whileTap={{ scale: 0.92 }}>
          <WaxSeal broken={stage >= 1} />
        </motion.button>
      </div>
    </div>
  )
}
