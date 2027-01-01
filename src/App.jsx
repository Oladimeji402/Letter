import { useEffect, useState } from 'react'
import { ContentProvider, defaultContent } from './content/ContentContext.jsx'
import Story from './components/Story.jsx'
import LetterEditor, { CreatePage } from './components/LetterEditor.jsx'
import { readLetter } from './lib/api.js'

function PublicLetter({ id }) {
  const [content, setContent] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { let alive = true; readLetter(id).then((data) => { if (alive) setContent(data.content) }).catch((err) => { if (alive) setError(err.message) }); return () => { alive = false } }, [id])
  if (error) return <main className="night grid min-h-svh place-items-center px-6 text-center text-cream"><div><h1 className="text-4xl italic">Letter not found</h1><p className="mt-3">{error}</p><a href="/" className="mt-5 inline-block underline">Back to the original</a></div></main>
  if (!content) return <main className="night grid min-h-svh place-items-center text-cream">Opening your letter…</main>
  return <ContentProvider value={content}><Story/></ContentProvider>
}

export default function App() {
  const path = window.location.pathname
  const publicMatch = path.match(/^\/g\/([a-f0-9]{48})\/?$/)
  const editMatch = path.match(/^\/edit\/([a-f0-9]{48})\/?$/)
  let page = <ContentProvider value={defaultContent}><Story/></ContentProvider>
  if (path === '/create' || path === '/create/') page = <CreatePage/>
  else if (publicMatch) page = <PublicLetter id={publicMatch[1]}/>
  else if (editMatch) page = <LetterEditor id={editMatch[1]}/>
  return page
}
