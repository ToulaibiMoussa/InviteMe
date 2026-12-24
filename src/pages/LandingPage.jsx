import Hero from '../components/Hero.jsx'
import Countdown from '../components/Countdown.jsx'
import Program from '../components/Program.jsx'
import Gallery from '../components/Gallery.jsx'
import Location from '../components/Location.jsx'
import Rsvp from '../components/Rsvp.jsx'
import ShareBar from '../components/ShareBar.jsx'
import { THEME_LIST } from '../data/themes.js'

export default function LandingPage({ event, theme, onThemeChange, onHome, onCreate }) {
  const c = theme.colors
  return (
    <div style={{ background: c.bg, color: c.text, fontFamily: `'${theme.fonts.body}', sans-serif` }}>
      {/* ── Barre supérieure ── */}
      <nav
        className="sticky top-0 z-40 backdrop-blur-md border-b shadow-sm"
        style={{ background: `${c.bg}f2`, borderColor: c.border }}
      >
        <div className="max-w-6xl mx-auto px-4 md:px-6 h-14 flex items-center justify-between gap-3">
          <button onClick={onHome} className="flex items-center gap-2 font-bold shrink-0" style={{ color: c.primaryDark }}>
            <span className="text-xl">✉️</span>
            <span className="hidden sm:inline" style={{ fontFamily: `'${theme.fonts.heading}', serif` }}>InviteMe</span>
          </button>

          {/* Sélecteur de thème */}
          <div className="flex items-center gap-1 overflow-x-auto py-1 flex-1 justify-center" style={{ scrollbarWidth: 'none' }}>
            {THEME_LIST.map(t => (
              <button
                key={t.id}
                onClick={() => onThemeChange(t.id)}
                title={t.label}
                className="px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all"
                style={
                  t.id === theme.id
                    ? { background: t.colors.primary, color: '#fff', boxShadow: `0 4px 14px ${t.colors.primary}55` }
                    : { background: t.colors.badge, color: t.colors.primaryDark }
                }
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          <button
            onClick={onCreate}
            className="px-4 py-2 rounded-full text-xs font-bold text-white shadow shrink-0 hover:scale-105 transition-transform"
            style={{ background: c.primary }}
          >
            + Créer
          </button>
        </div>
      </nav>

      <Hero event={event} theme={theme} />
      <Countdown date={event.date} theme={theme} />
      <Program event={event} theme={theme} />
      <Gallery event={event} theme={theme} />
      <Location event={event} theme={theme} />
      <Rsvp event={event} theme={theme} />
      <ShareBar event={event} theme={theme} />

      {/* ── Pied de page ── */}
      <footer className="py-10 px-6 text-center" style={{ background: c.bgAlt }}>
        <div className="text-3xl mb-3">{theme.icon}</div>
        <p className="font-bold text-lg mb-1" style={{ fontFamily: `'${theme.fonts.heading}', serif` }}>{event.names}</p>
        <p className="text-sm mb-2" style={{ color: c.textSoft }}>
          {new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })} · {event.location}
        </p>
        {event.contact && (
          <p className="text-sm mb-4" style={{ color: c.textSoft }}>📞 Contact : {event.contact}</p>
        )}
        <div className="h-px w-24 mx-auto my-5" style={{ background: c.primary }} />
        <p className="text-xs" style={{ color: c.textSoft }}>
          Fait avec ❤️ sur <button onClick={onHome} className="font-bold underline" style={{ color: c.primary }}>InviteMe</button> — Landing pages d'invitation
        </p>
      </footer>
    </div>
  )
}
