import { createContext, useContext } from 'react'
import * as defaults from './content.js'

const defaultContent = {
  names: defaults.names,
  intro: defaults.intro,
  letter: defaults.letter,
  memories: defaults.memories,
  reasons: defaults.reasons,
  finale: defaults.finale,
  film: defaults.film,
}

const ContentContext = createContext(defaultContent)

export function ContentProvider({ value = defaultContent, children }) {
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}

export function useContent() {
  return useContext(ContentContext)
}

export { defaultContent }
