export default function Location({ event, theme }) {
  const c = theme.colors
  const q = encodeURIComponent(event.mapQuery || event.location)
  // OSM embed with q param works via search; fallback to google maps embed without key
  const gmapSrc = `https://maps.google.com/maps?q=${q}&z=14&output=embed`
  return (
    <section className="py-16 px-6" style={{ background: c.bgAlt }}>
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-xs font-bold tracking-[0.3em] uppercase mb-3" style={{ color: c.primary }}>Où & quand</p>
          <h2 className="text-3xl md:text-4xl font-bold" style={{ color: c.text, fontFamily: `'${theme.fonts.heading}', serif` }}>Lieu de l'événement</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6 items-stretch">
          <div className="rounded-2xl p-6 shadow-md border flex flex-col justify-center" style={{ background: c.card, borderColor: c.border }}>
            <div className="text-4xl mb-4">📍</div>
            <h3 className="text-xl font-bold mb-2" style={{ color: c.text }}>{event.location}</h3>
            <p className="mb-6" style={{ color: c.textSoft }}>{event.address}</p>
            <p className="text-sm mb-6" style={{ color: c.textSoft }}>
              🗓️ {new Date(event.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              <br />🕐 {new Date(event.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${q}`}
                target="_blank" rel="noreferrer"
                className="px-5 py-2.5 rounded-full text-sm font-bold text-white shadow hover:scale-105 transition-transform"
                style={{ background: c.primary }}
              >
                Ouvrir dans Maps
              </a>
              <a
                href={`https://www.openstreetmap.org/search?query=${q}`}
                target="_blank" rel="noreferrer"
                className="px-5 py-2.5 rounded-full text-sm font-bold border-2 hover:scale-105 transition-transform"
                style={{ borderColor: c.primary, color: c.primaryDark }}
              >
                Itinéraire
              </a>
            </div>
          </div>
          <div className="rounded-2xl overflow-hidden shadow-md border min-h-[300px]" style={{ borderColor: c.border }}>
            <iframe
              title="Carte du lieu"
              src={gmapSrc}
              className="w-full h-full min-h-[300px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
