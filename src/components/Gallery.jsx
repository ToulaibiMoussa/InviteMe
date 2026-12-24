import { useState } from 'react'

export default function Gallery({ event, theme }) {
  const c = theme.colors
  const [lightbox, setLightbox] = useState(null)
  if (!event.gallery?.length) return null
  return (
    <section className="py-16 px-6" style={{ background: c.bg }}>
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-xs font-bold tracking-[0.3em] uppercase mb-3" style={{ color: c.primary }}>Souvenirs</p>
          <h2 className="text-3xl md:text-4xl font-bold" style={{ color: c.text, fontFamily: `'${theme.fonts.heading}', serif` }}>Galerie</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
          {event.gallery.map((src, i) => (
            <button
              key={i}
              onClick={() => setLightbox(i)}
              className="relative rounded-2xl overflow-hidden aspect-[4/3] group shadow-md hover:shadow-xl transition-shadow"
            >
              <img src={src} alt={`Photo ${i + 1}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" loading="lazy" />
              <span className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
            </button>
          ))}
        </div>
      </div>
      {lightbox !== null && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={() => setLightbox(null)}>
          <button className="absolute top-4 right-4 text-white text-3xl font-bold" onClick={() => setLightbox(null)}>✕</button>
          <button
            className="absolute left-4 text-white text-4xl px-3"
            onClick={(e) => { e.stopPropagation(); setLightbox((lightbox - 1 + event.gallery.length) % event.gallery.length) }}
          >‹</button>
          <img src={event.gallery[lightbox]} alt="Agrandie" className="max-h-[85vh] max-w-[90vw] rounded-xl shadow-2xl" />
          <button
            className="absolute right-4 text-white text-4xl px-3"
            onClick={(e) => { e.stopPropagation(); setLightbox((lightbox + 1) % event.gallery.length) }}
          >›</button>
        </div>
      )}
    </section>
  )
}
