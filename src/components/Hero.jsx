import { ThemeDecor } from './Decorations'

function formatDateFR(iso) {
  const d = new Date(iso)
  return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}
function formatTimeFR(iso) {
  const d = new Date(iso)
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}

export default function Hero({ event, theme }) {
  const c = theme.colors
  const isDark = theme.heroStyle === 'dark' || theme.heroStyle === 'luxury'
  return (
    <header className="relative overflow-hidden" style={{ background: c.heroGradient }}>
      <ThemeDecor theme={theme} />
      <div className="relative max-w-4xl mx-auto px-6 pt-20 pb-16 md:pt-28 md:pb-24 text-center">
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-[0.25em] mb-8 animate-fade-up"
          style={{ background: c.badge, color: c.primaryDark }}
        >
          <span>{theme.icon}</span> {theme.label}
        </div>

        <p className="text-sm md:text-base font-medium uppercase tracking-[0.35em] mb-4 animate-fade-up" style={{ color: c.heroSub, animationDelay: '0.1s' }}>
          {event.subtitle}
        </p>

        <h1
          className="text-4xl md:text-6xl lg:text-7xl font-bold leading-tight mb-6 animate-fade-up"
          style={{ color: c.heroText, fontFamily: `'${theme.fonts.heading}', serif`, animationDelay: '0.2s' }}
        >
          {event.names}
        </h1>

        <div className="flex items-center justify-center gap-3 mb-8 animate-fade-up" style={{ animationDelay: '0.3s' }}>
          <span className="h-px w-12 md:w-20" style={{ background: c.primary }} />
          <span style={{ color: c.primary }}>✦</span>
          <span className="h-px w-12 md:w-20" style={{ background: c.primary }} />
        </div>

        <p className="text-lg md:text-xl mb-2 animate-fade-up" style={{ color: c.heroText, animationDelay: '0.35s' }}>
          <span className="font-semibold capitalize">{formatDateFR(event.date)}</span>
          <span className="mx-2 opacity-50">·</span>
          <span>{formatTimeFR(event.date)}</span>
        </p>
        <p className="text-base md:text-lg mb-10 animate-fade-up" style={{ color: c.heroSub, animationDelay: '0.4s' }}>
          📍 {event.location}
        </p>

        <p className="max-w-2xl mx-auto text-base md:text-lg leading-relaxed mb-10 animate-fade-up" style={{ color: c.heroSub, animationDelay: '0.45s' }}>
          {event.message}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 animate-fade-up" style={{ animationDelay: '0.5s' }}>
          <a
            href="#rsvp"
            className="px-8 py-3.5 rounded-full font-bold text-white shadow-xl hover:scale-105 transition-transform"
            style={{ background: c.primary }}
          >
            Confirmer ma présence
          </a>
          <a
            href="#programme"
            className="px-8 py-3.5 rounded-full font-bold border-2 hover:scale-105 transition-transform"
            style={{ borderColor: c.primary, color: isDark ? c.heroText : c.primaryDark, background: isDark ? 'transparent' : 'rgba(255,255,255,0.6)' }}
          >
            Voir le programme
          </a>
        </div>

        {event.dressCode && (
          <p className="mt-8 text-sm animate-fade-up" style={{ color: c.heroSub, animationDelay: '0.55s' }}>
            👗 Dress code : <span className="font-semibold">{event.dressCode}</span>
          </p>
        )}
      </div>
    </header>
  )
}
