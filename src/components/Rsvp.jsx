import { useState } from 'react'

export default function Rsvp({ event, theme }) {
  const c = theme.colors
  const storageKey = `inviteme-rsvp-${event.names}-${event.date}`
  const [form, setForm] = useState({ name: '', email: '', guests: 1, attending: 'yes', message: '' })
  const [sent, setSent] = useState(false)
  const [list, setList] = useState(() => {
    try { return JSON.parse(localStorage.getItem(storageKey) || '[]') } catch { return [] }
  })

  const submit = (e) => {
    e.preventDefault()
    const entry = { ...form, at: new Date().toISOString() }
    const next = [...list, entry]
    setList(next)
    try { localStorage.setItem(storageKey, JSON.stringify(next)) } catch {}
    setSent(true)
  }

  const attendingCount = list.filter(r => r.attending === 'yes').reduce((s, r) => s + Number(r.guests || 1), 0)

  const inputCls = "w-full rounded-xl border px-4 py-3 text-sm outline-none focus:ring-2 transition"
  const inputStyle = { background: c.card, borderColor: c.border, color: c.text }

  return (
    <section id="rsvp" className="py-16 px-6" style={{ background: c.bg }}>
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-xs font-bold tracking-[0.3em] uppercase mb-3" style={{ color: c.primary }}>Répondez s'il vous plaît</p>
          <h2 className="text-3xl md:text-4xl font-bold mb-3" style={{ color: c.text, fontFamily: `'${theme.fonts.heading}', serif` }}>Confirmation de présence</h2>
          {list.length > 0 && (
            <p className="text-sm font-semibold" style={{ color: c.textSoft }}>
              🎉 {attendingCount} invité{attendingCount > 1 ? 's' : ''} confirmé{attendingCount > 1 ? 's' : ''} pour le moment
            </p>
          )}
        </div>

        {sent ? (
          <div className="rounded-3xl p-10 text-center shadow-lg border animate-fade-up" style={{ background: c.card, borderColor: c.border }}>
            <div className="text-6xl mb-4">💌</div>
            <h3 className="text-2xl font-bold mb-2" style={{ color: c.text }}>Merci {form.name.split(' ')[0]} !</h3>
            <p className="mb-6" style={{ color: c.textSoft }}>
              {form.attending === 'yes'
                ? `Votre présence est confirmée (${form.guests} personne${form.guests > 1 ? 's' : ''}). On a hâte de vous voir !`
                : 'Merci pour votre réponse. Vous nous manquerez, mais on vous enverra des photos !'}
            </p>
            <button onClick={() => { setSent(false); setForm({ name: '', email: '', guests: 1, attending: 'yes', message: '' }) }}
              className="px-6 py-2.5 rounded-full text-sm font-bold text-white" style={{ background: c.primary }}>
              Répondre à nouveau
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="rounded-3xl p-6 md:p-8 shadow-lg border space-y-4" style={{ background: c.card, borderColor: c.border }}>
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: c.text }}>Nom complet *</label>
              <input required className={inputCls} style={inputStyle} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Votre nom" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: c.text }}>Email</label>
              <input type="email" className={inputCls} style={inputStyle} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="vous@exemple.com" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1.5" style={{ color: c.text }}>Je serai</label>
                <select className={inputCls} style={inputStyle} value={form.attending} onChange={e => setForm({ ...form, attending: e.target.value })}>
                  <option value="yes">Présent(e) 🎉</option>
                  <option value="no">Absent(e) 😢</option>
                  <option value="maybe">Peut-être 🤔</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5" style={{ color: c.text }}>Nombre de personnes</label>
                <select className={inputCls} style={inputStyle} value={form.guests} onChange={e => setForm({ ...form, guests: Number(e.target.value) })}>
                  {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: c.text }}>Message (optionnel)</label>
              <textarea rows={3} className={inputCls} style={inputStyle} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} placeholder="Un petit mot pour les organisateurs…" />
            </div>
            <button type="submit" className="w-full py-3.5 rounded-full font-bold text-white shadow-lg hover:scale-[1.02] transition-transform" style={{ background: c.primary }}>
              Envoyer ma réponse ✉️
            </button>
          </form>
        )}

        {list.length > 0 && (
          <div className="mt-8">
            <h3 className="text-sm font-bold uppercase tracking-widest mb-3 text-center" style={{ color: c.textSoft }}>Réponses reçues ({list.length})</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {list.slice().reverse().map((r, i) => (
                <div key={i} className="flex items-center justify-between rounded-xl px-4 py-2.5 border text-sm" style={{ background: c.card, borderColor: c.border }}>
                  <span className="font-semibold" style={{ color: c.text }}>{r.name}</span>
                  <span style={{ color: c.textSoft }}>
                    {r.attending === 'yes' ? '✅ Présent' : r.attending === 'no' ? '❌ Absent' : '🤔 Peut-être'} · {r.guests} pers.
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
