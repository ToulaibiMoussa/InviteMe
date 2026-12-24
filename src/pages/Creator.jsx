import { useState } from 'react'
import { THEME_LIST } from '../data/themes.js'

export default function Creator({ onBack, onPublish }) {
  const [themeId, setThemeId] = useState('mariage')
  const [form, setForm] = useState({
    names: '',
    subtitle: '',
    date: '',
    location: '',
    address: '',
    message: '',
    dressCode: '',
    contact: ''
  })
  const [programText, setProgramText] = useState('17:00 — Accueil\n18:00 — Cérémonie\n20:00 — Dîner\n22:00 — Soirée')
  const [galleryText, setGalleryText] = useState('')

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    const program = programText.split('\n').map(line => {
      const [time, ...rest] = line.split('—')
      const title = (rest.join('—').trim() || 'Moment').trim()
      return { time: (time || '').trim() || '—', title, desc: '' }
    }).filter(p => p.title)
    const gallery = galleryText.split('\n').map(s => s.trim()).filter(Boolean)
    onPublish({
      themeId,
      names: form.names.trim() || 'Votre événement',
      subtitle: form.subtitle.trim() || 'Vous êtes invité(e) !',
      date: form.date || new Date(Date.now() + 30 * 86400000).toISOString(),
      location: form.location.trim() || 'Lieu à confirmer',
      address: form.address.trim() || form.location.trim(),
      mapQuery: form.location.trim() || 'Dakar, Sénégal',
      message: form.message.trim() || 'Nous avons le plaisir de vous inviter à célébrer avec nous !',
      program,
      gallery,
      dressCode: form.dressCode.trim(),
      contact: form.contact.trim()
    })
  }

  const inputCls = "w-full rounded-xl border border-stone-200 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-400 bg-white"
  const labelCls = "block text-sm font-semibold mb-1.5 text-stone-700"

  return (
    <div className="min-h-screen bg-[#FFFBF2] pb-20">
      <header className="sticky top-0 z-40 backdrop-blur-md border-b bg-white/80">
        <div className="max-w-3xl mx-auto px-6 h-16 flex items-center justify-between">
          <button onClick={onBack} className="font-bold text-lg" style={{ fontFamily: "'Playfair Display', serif" }}>← InviteMe</button>
          <span className="text-sm font-semibold text-stone-500">Créer une landing page</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 pt-10">
        <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>Créez votre invitation</h1>
        <p className="text-stone-600 mb-10">Remplissez les informations, choisissez un thème — et regardez votre page prendre vie.</p>

        <form onSubmit={submit} className="space-y-8">
          {/* Thème */}
          <section>
            <h2 className="text-lg font-bold mb-4">1 · Choisissez un thème</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {THEME_LIST.map(t => (
                <button type="button" key={t.id} onClick={() => setThemeId(t.id)}
                  className="rounded-2xl p-4 text-left transition-all hover:scale-[1.03]"
                  style={{
                    background: t.id === themeId ? t.colors.heroGradient : '#fff',
                    border: `2px solid ${t.id === themeId ? t.colors.primary : '#e7e5e4'}`,
                    boxShadow: t.id === themeId ? `0 8px 20px ${t.colors.primary}44` : undefined
                  }}>
                  <div className="text-3xl mb-1">{t.icon}</div>
                  <div className="font-bold text-sm" style={{ color: t.colors.heroText }}>{t.label}</div>
                  <div className="text-xs" style={{ color: t.colors.heroSub }}>{t.tagline}</div>
                </button>
              ))}
            </div>
          </section>

          {/* Infos */}
          <section className="rounded-3xl bg-white border border-stone-200 shadow-md p-6 space-y-4">
            <h2 className="text-lg font-bold">2 · Informations</h2>
            <div>
              <label className={labelCls}>Noms / Titre de l'événement *</label>
              <input className={inputCls} required value={form.names} onChange={set('names')} placeholder="Ex : Aïcha & Moussa" />
            </div>
            <div>
              <label className={labelCls}>Sous-titre / Accroche</label>
              <input className={inputCls} value={form.subtitle} onChange={set('subtitle')} placeholder="Ex : Nous nous marions !" />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Date & heure *</label>
                <input type="datetime-local" className={inputCls} required value={form.date} onChange={set('date')} />
              </div>
              <div>
                <label className={labelCls}>Lieu</label>
                <input className={inputCls} value={form.location} onChange={set('location')} placeholder="Ex : Jardin des Roses, Thiès" />
              </div>
            </div>
            <div>
              <label className={labelCls}>Adresse complète</label>
              <input className={inputCls} value={form.address} onChange={set('address')} placeholder="Rue, quartier, ville" />
            </div>
            <div>
              <label className={labelCls}>Message d'invitation</label>
              <textarea rows={3} className={inputCls} value={form.message} onChange={set('message')} placeholder="Un mot doux pour vos invités…" />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Dress code</label>
                <input className={inputCls} value={form.dressCode} onChange={set('dressCode')} placeholder="Ex : Tenue de soirée" />
              </div>
              <div>
                <label className={labelCls}>Contact</label>
                <input className={inputCls} value={form.contact} onChange={set('contact')} placeholder="Téléphone ou email" />
              </div>
            </div>
          </section>

          {/* Programme */}
          <section className="rounded-3xl bg-white border border-stone-200 shadow-md p-6">
            <h2 className="text-lg font-bold mb-1">3 · Programme</h2>
            <p className="text-sm text-stone-500 mb-4">Une ligne par moment, au format <code className="bg-stone-100 px-1 rounded">heure — titre</code></p>
            <textarea rows={6} className={inputCls} value={programText} onChange={e => setProgramText(e.target.value)} />
          </section>

          {/* Galerie */}
          <section className="rounded-3xl bg-white border border-stone-200 shadow-md p-6">
            <h2 className="text-lg font-bold mb-1">4 · Galerie photos <span className="text-stone-400 font-normal">(optionnel)</span></h2>
            <p className="text-sm text-stone-500 mb-4">URLs d'images, une par ligne (ex : des liens Unsplash, Imgur…)</p>
            <textarea rows={4} className={inputCls} value={galleryText} onChange={e => setGalleryText(e.target.value)} placeholder="https://images.unsplash.com/photo-…\nhttps://…" />
          </section>

          <button type="submit" className="w-full py-4 rounded-full font-bold text-white text-lg shadow-xl hover:scale-[1.02] transition-transform" style={{ background: '#EA580C' }}>
            🚀 Publier ma landing page
          </button>
        </form>
      </main>
    </div>
  )
}
