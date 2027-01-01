import { Heart, Image as ImageIcon, Video as VideoIcon } from 'lucide-react'

export default function Timeline({ title, items, onShow, onShowVideo }) {
  return (
    <div className="mx-auto mt-20 max-w-md">
      <h3 className="text-center text-4xl italic text-burgundy">{title}</h3>
      <ol className="mt-8 list-none border-l-2 border-dashed border-gold pl-7">
        {items.map((t) => (
          <li key={t.title} className="relative mb-9 last:mb-0">
            <Heart aria-hidden size={18} className="absolute -left-[38px] top-1 fill-rose text-rose" />
            {t.date && <p className="font-hand text-xl text-burgundy/80">{t.date}</p>}
            <p className="text-2xl font-semibold">{t.title}</p>
            <p>{t.text}</p>
            {t.photo !== undefined && (
              <button onClick={() => onShow(t.photo)} className="mt-1 flex min-h-11 items-center gap-2 italic text-burgundy underline decoration-gold underline-offset-4">
                <ImageIcon size={17} aria-hidden /> See this photo
              </button>
            )}
            {t.video !== undefined && (
              <button onClick={() => onShowVideo(t.video)} className="mt-1 flex min-h-11 items-center gap-2 italic text-burgundy underline decoration-gold underline-offset-4">
                <VideoIcon size={17} aria-hidden /> See this video
              </button>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}
