import { useState } from 'react'

export default function ShareBar({ event, theme }) {
  const c = theme.colors
  const [copied, setCopied] = useState(false)
  const url = typeof window !== 'undefined' ? window.location.href : ''
  const text = `Vous êtes invité(e) : ${event.names} — ${new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })} à ${event.location}`

  const copy = async () => {
    try { await navigator.clipboard.writeText(url) } catch {}
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const downloadIcs = () => {
    const d = new Date(event.date)
    const pad = (n) => String(n).padStart(2, '0')
    const dt = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`
    const end = new Date(d.getTime() + 3 * 3600000)
    const dtEnd = `${end.getFullYear()}${pad(end.getMonth() + 1)}${pad(end.getDate())}T${pad(end.getHours())}${pad(end.getMinutes())}00`
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//InviteMe//FR', 'BEGIN:VEVENT', `UID:${Date.now()}@inviteme`, `DTSTART:${dt}`, `DTEND:${dtEnd}`, `SUMMARY:${event.names}`, `LOCATION:${event.location}`, `DESCRIPTION:${event.message}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
    const blob = new Blob([ics], { type: 'text/calendar' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'invitation.ics'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <section className="py-14 px-6" style={{ background: c.bgAlt }}>
      <div className="max-w-3xl mx-auto text-center">
        <h2 className="text-2xl md:text-3xl font-bold mb-2" style={{ color: c.text, fontFamily: `'${theme.fonts.heading}', serif` }}>Partagez l'invitation</h2>
        <p className="text-sm mb-8" style={{ color: c.textSoft }}>Envoyez cette page à vos invités en un clic</p>
        <div className="flex flex-wrap justify-center gap-3">
          <a href={`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`} target="_blank" rel="noreferrer"
            className="px-5 py-3 rounded-full font-bold text-white shadow hover:scale-105 transition-transform" style={{ background: '#25D366' }}>
            💬 WhatsApp
          </a>
          <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer"
            className="px-5 py-3 rounded-full font-bold text-white shadow hover:scale-105 transition-transform" style={{ background: '#1877F2' }}>
            👍 Facebook
          </a>
          <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer"
            className="px-5 py-3 rounded-full font-bold text-white shadow hover:scale-105 transition-transform" style={{ background: '#000000' }}>
            𝕏 Twitter
          </a>
          <button onClick={copy} className="px-5 py-3 rounded-full font-bold text-white shadow hover:scale-105 transition-transform" style={{ background: c.primary }}>
            {copied ? '✅ Lien copié !' : '🔗 Copier le lien'}
          </button>
          <button onClick={downloadIcs} className="px-5 py-3 rounded-full font-bold border-2 hover:scale-105 transition-transform" style={{ borderColor: c.primary, color: c.primaryDark, background: c.card }}>
            📅 Ajouter au calendrier
          </button>
        </div>
      </div>
    </section>
  )
}
