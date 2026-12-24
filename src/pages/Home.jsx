import { THEME_LIST } from '../data/themes.js'
import { DEMO_EVENTS } from '../data/demoEvents.js'

const FEATURES = [
  { icon: '⏳', title: 'Compte à rebours', desc: 'Un décompte en direct qui crée l\'impatience avant le grand jour.' },
  { icon: '📝', title: 'RSVP intégré', desc: 'Confirmation de présence, nombre d\'invités et suivi des réponses en temps réel.' },
  { icon: '🗓️', title: 'Programme détaillé', desc: 'Une frise chronologique claire : cérémonie, dîner, danse, surprises…' },
  { icon: '📍', title: 'Lieu & carte', desc: 'Adresse complète, carte intégrée et itinéraire en un clic.' },
  { icon: '🖼️', title: 'Galerie photos', desc: 'Une galerie avec visionneuse plein écran pour partager vos plus beaux souvenirs.' },
  { icon: '📤', title: 'Partage facile', desc: 'WhatsApp, Facebook, X et export calendrier (.ics) — sans effort.' }
]

export default function Home({ onOpenTheme, onCreate }) {
  return (
    <div className="min-h-screen" style={{ background: '#FFFBF2', color: '#2C2418' }}>
      {/* ── Header ── */}
      <header className="sticky top-0 z-40 backdrop-blur-md border-b bg-white/80">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="flex items-center gap-2 font-bold text-xl" style={{ fontFamily: "'Playfair Display', serif" }}>
            <span className="text-2xl">✉️</span> InviteMe
          </span>
          <div className="flex gap-3">
            <a href="#themes" className="hidden sm:block px-4 py-2 rounded-full text-sm font-semibold hover:bg-orange-50">Thèmes</a>
            <button onClick={onCreate} className="px-5 py-2.5 rounded-full text-sm font-bold text-white shadow hover:scale-105 transition-transform" style={{ background: '#EA580C' }}>
              + Créer ma page
            </button>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="px-6 pt-20 pb-16 text-center max-w-4xl mx-auto">
        <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-[0.25em] bg-orange-100 text-orange-700 mb-6 animate-fade-up">
          Invitations · réinventées
        </span>
        <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6 animate-fade-up" style={{ fontFamily: "'Playfair Display', serif", animationDelay: '0.1s' }}>
          Plus d'enveloppes.<br />
          <span className="text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(90deg,#EA580C,#D4AF37,#B08D4F)' }}>
            Des landing pages
          </span><br />
          qui invitent vraiment.
        </h1>
        <p className="text-lg md:text-xl text-stone-600 leading-relaxed mb-10 max-w-2xl mx-auto animate-fade-up" style={{ animationDelay: '0.2s' }}>
          Mariage, anniversaire, baptême, fiançailles, gala, événement pro…
          Choisissez un thème, et votre invitation devient une page élégante
          avec RSVP, compte à rebours, galerie et programme.
        </p>
        <div className="flex flex-wrap justify-center gap-4 animate-fade-up" style={{ animationDelay: '0.3s' }}>
          <a href="#themes" className="px-8 py-3.5 rounded-full font-bold text-white shadow-xl hover:scale-105 transition-transform" style={{ background: '#EA580C' }}>
            Voir les thèmes ↓
          </a>
          <button onClick={() => onOpenTheme('mariage')} className="px-8 py-3.5 rounded-full font-bold border-2 border-stone-300 bg-white hover:scale-105 transition-transform">
            💍 Exemple : Mariage
          </button>
        </div>
        <p className="mt-6 text-sm text-stone-500 animate-fade-up" style={{ animationDelay: '0.4s' }}>
          ✨ Aucun compte requis · Gratuit · En ligne en 30 secondes
        </p>
      </section>

      {/* ── Galerie de thèmes ── */}
      <section id="themes" className="px-6 pb-20 max-w-6xl mx-auto scroll-mt-20">
        <div className="text-center mb-12">
          <p className="text-xs font-bold tracking-[0.3em] uppercase text-orange-600 mb-3">Choisissez votre ambiance</p>
          <h2 className="text-3xl md:text-4xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>
            Un thème, un univers
          </h2>
          <p className="text-stone-600 mt-3">Le style de la page s'adapte entièrement au thème choisi.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {THEME_LIST.map((t, i) => {
            const ev = DEMO_EVENTS[t.id]
            const dark = t.heroStyle === 'dark' || t.heroStyle === 'luxury'
            return (
              <button
                key={t.id}
                onClick={() => onOpenTheme(t.id)}
                className="text-left rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 animate-fade-up group"
                style={{ background: t.colors.card, border: `1px solid ${t.colors.border}`, animationDelay: `${i * 0.07}s` }}
              >
                <div className="h-40 relative overflow-hidden flex flex-col items-center justify-center text-center px-5" style={{ background: t.colors.heroGradient }}>
                  <span className="text-4xl mb-2 group-hover:scale-125 transition-transform">{t.icon}</span>
                  <span className="font-bold text-lg" style={{ color: t.colors.heroText, fontFamily: `'${t.fonts.heading}', serif` }}>{ev.names}</span>
                  <span className="text-sm" style={{ color: t.colors.heroSub }}>{ev.location}</span>
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-lg" style={{ color: t.colors.text }}>{t.label}</h3>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: t.colors.badge, color: t.colors.primaryDark }}>{t.tagline}</span>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: t.colors.textSoft }}>{t.description}</p>
                  <div className="flex gap-2 mt-4">
                    {[t.colors.primary, t.colors.accent, t.colors.bgAlt].map((col, j) => (
                      <span key={j} className="w-6 h-6 rounded-full border shadow-inner" style={{ background: col, borderColor: t.colors.border }} />
                    ))}
                    <span className="ml-auto text-sm font-bold" style={{ color: t.colors.primary }}>Ouvrir →</span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* ── Fonctionnalités ── */}
      <section className="py-16 px-6" style={{ background: '#F7F2E7' }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs font-bold tracking-[0.3em] uppercase text-[#B08D4F] mb-3">Tout est intégré</p>
            <h2 className="text-3xl md:text-4xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>Une invitation complète</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-3xl bg-white p-6 shadow-md border border-stone-200 hover:shadow-lg transition-shadow">
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="font-bold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-stone-600 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Comment ça marche ── */}
      <section className="py-16 px-6 max-w-5xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12" style={{ fontFamily: "'Playfair Display', serif" }}>
          En 3 étapes
        </h2>
        <div className="grid md:grid-cols-3 gap-6 text-center">
          {[
            { n: '1', t: 'Choisissez un thème', d: 'Mariage, anniversaire, baptême, gala… chaque thème apporte son propre style.' },
            { n: '2', t: 'Personnalisez', d: 'Noms, date, lieu, programme, photos : tout se remplit en quelques clics.' },
            { n: '3', t: 'Partagez', d: 'Envoyez le lien à vos invités par WhatsApp ou email. Ils confirment en ligne.' }
          ].map((s) => (
            <div key={s.n} className="rounded-3xl bg-white p-7 shadow-md border border-stone-200">
              <div className="w-12 h-12 mx-auto rounded-full flex items-center justify-center text-white font-extrabold text-xl mb-4" style={{ background: '#EA580C' }}>{s.n}</div>
              <h3 className="font-bold text-lg mb-2">{s.t}</h3>
              <p className="text-sm text-stone-600 leading-relaxed">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA final ── */}
      <section className="px-6 pb-20">
        <div className="max-w-4xl mx-auto rounded-[2rem] px-8 py-14 text-center text-white shadow-2xl" style={{ background: 'linear-gradient(135deg,#EA580C,#B45309,#92400E)' }}>
          <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>Prêt à envoyer votre invitation ?</h2>
          <p className="text-orange-100 mb-8 max-w-xl mx-auto">Créez votre landing page en moins d'une minute et regardez vos confirmations arriver.</p>
          <button onClick={onCreate} className="px-8 py-3.5 rounded-full font-bold bg-white text-orange-700 shadow-xl hover:scale-105 transition-transform">
            Créer ma landing page →
          </button>
        </div>
      </section>

      <footer className="py-8 px-6 text-center text-sm text-stone-500 border-t border-stone-200">
        InviteMe — Landing pages d'invitation · Mariage, anniversaire, baptême, fiançailles, gala & événements pro
      </footer>
    </div>
  )
}
