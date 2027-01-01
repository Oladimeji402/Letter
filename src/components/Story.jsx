import { useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import EnvelopeScene from './envelope/EnvelopeScene.jsx'
import LoveLetter from './letter/LoveLetter.jsx'
import Scrapbook from './memories/Scrapbook.jsx'
import Reasons from './reasons/Reasons.jsx'
import Finale from './finale/Finale.jsx'

export default function Story() {
  const [opened, setOpened] = useState(false)
  const replay = () => { setOpened(false); window.scrollTo(0, 0) }
  return <MotionConfig reducedMotion="user">
    <AnimatePresence mode="wait">
      {!opened ? <motion.div key="envelope" exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
        <EnvelopeScene onOpened={() => { window.scrollTo(0, 0); setOpened(true) }} />
      </motion.div> : <motion.main key="story" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
        <LoveLetter /><Scrapbook /><Reasons /><Finale onReplay={replay} />
      </motion.main>}
    </AnimatePresence>
  </MotionConfig>
}
