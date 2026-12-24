// ─────────────────────────────────────────────────────────────────────────────
// Bloc 3 — Page super administrateur (réservée au propriétaire).
// Connexion séparée (/admin/connexion), compte « owner » uniquement.
// Contenu : 4 chiffres clés, toutes les invitations (suspendre/supprimer),
// les clients inscrits, réglages des prix et des thèmes. Les séries pour les
// graphiques (phase 2) sont déjà préparées par l'API et affichées en barres
// simples dès maintenant.
// ─────────────────────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from 'react';
import { PLANS, THEMES, formatFCFA, planById } from '../config/catalog.js';
import { api } from '../lib/api.js';

function MiniBars({ data, label, format }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  if (!data.length) return <p className="text-[clamp(0.875rem,2.75vw,0.9375rem)] text-encre-soft">Pas encore de données.</p>;
  return (
    <div>
      <div className="flex h-28 items-end gap-1.5" role="img" aria-label={label}>
        {data.map((d, i) => (
          <div key={i} className="flex min-w-0 flex-1 flex-col items-center gap-1">
            <span className="text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold text-encre-soft">{format ? format(d.value) : d.value}</span>
            <div className="w-full rounded-t-md bg-or transition-all" style={{ height: `${Math.max(4, (d.value / max) * 72)}px` }} title={`${d.label} : ${d.value}`} />
            <span className="max-w-full truncate text-[clamp(0.75rem,2.5vw,0.8125rem)] text-encre-soft">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Admin({ onLogout }) {
  const [stats, setStats] = useState(null);
  const [invitations, setInvitations] = useState([]);
  const [users, setUsers] = useState([]);
  const [prices, setPrices] = useState({});
  const [themesEnabled, setThemesEnabled] = useState({});
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [s, inv, u, cfg] = await Promise.all([
        api.adminStats(), api.adminInvitations(), api.adminUsers(), api.getConfig(),
      ]);
      setStats(s); setInvitations(inv.invitations || []); setUsers(u.users || []);
      setPrices({ ...Object.fromEntries(PLANS.map((p) => [p.id, p.defaultPrice])), ...(cfg.prices || {}) });
      setThemesEnabled(cfg.themesEnabled || {});
    } catch (e) {
      setError(e.message || 'Chargement impossible.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function act(id, action) {
    setError(''); setMsg('');
    try {
      await api.adminAction(id, action);
      setMsg(action === 'delete' ? 'Invitation supprimée.' : action === 'suspend' ? 'Invitation suspendue : sa page n’est plus accessible.' : 'Invitation réactivée.');
      load();
    } catch (e) { setError(e.message || 'Action impossible.'); }
  }

  async function savePrices(e) {
    e.preventDefault(); setError(''); setMsg('');
    const clean = Object.fromEntries(PLANS.map((p) => [p.id, Math.max(0, parseInt(prices[p.id], 10) || 0)]));
    try {
      await api.adminSetPrices(clean);
      setMsg('Prix mis à jour. Ils s’appliquent aux nouvelles créations dès maintenant.');
    } catch (err) { setError(err.message || 'Enregistrement impossible.'); }
  }

  async function toggleTheme(t, enabled) {
    setThemesEnabled((m) => ({ ...m, [t.id]: enabled }));
    try {
      await api.adminSetThemeEnabled(t.id, enabled);
      setMsg(enabled ? `Thème « ${t.name} » réactivé.` : `Thème « ${t.name} » masqué du catalogue public (les invitations existantes restent en ligne).`);
    } catch (e) { setError(e.message || 'Mise à jour impossible.'); }
  }

  if (loading) return <main className="grid min-h-[60vh] place-items-center bg-papier font-display text-[clamp(1.25rem,4vw,1.4rem)]">Chargement de l’administration…</main>;

  const k = stats?.kpis || { created: 0, paid: 0, revenue: 0, active: 0 };
  const dist = stats?.series?.planDistribution || { base: 0, photo: 0, complet: 0 };
  const distTotal = Math.max(1, dist.base + dist.photo + dist.complet);

  return (
    <main className="min-h-screen bg-papier pb-24">
      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[clamp(0.75rem,2.5vw,0.8125rem)] font-black uppercase tracking-[0.25em] text-corail">Super administrateur — accès propriétaire uniquement</p>
            <h1 className="mt-1 font-display text-[clamp(1.7rem,5.5vw,2.25rem)] font-black leading-tight">Pilotage InviteMe</h1>
          </div>
          <button onClick={onLogout} className="rounded-lg border-2 border-encre px-[clamp(0.875rem,2.5vw,1.125rem)] py-[clamp(0.5rem,1.75vw,0.625rem)] font-bold transition hover:bg-encre hover:text-papier">Se déconnecter</button>
        </div>

        {msg && <p className="mt-4 rounded-xl bg-sarcelle px-4 py-3 font-bold text-white">{msg}</p>}
        {error && <p role="alert" className="mt-4 rounded-xl bg-corail px-4 py-3 font-bold text-white">{error}</p>}

        {/* Chiffres clés */}
        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Chiffres clés">
          {[
            { label: 'Invitations créées', value: k.created },
            { label: 'Invitations payées', value: k.paid },
            { label: 'Argent encaissé', value: formatFCFA(k.revenue) },
            { label: 'Invitations actives', value: k.active },
          ].map((c) => (
            <div key={c.label} className="rounded-[22px] border-2 border-ligne bg-creme p-6 shadow-[0_10px_28px_rgba(35,32,28,0.06)]">
              <p className="text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold text-encre-soft">{c.label}</p>
              <p className="mt-2 font-display text-[clamp(2rem,7vw,2.5rem)] font-black">{c.value}</p>
            </div>
          ))}
        </section>

        {/* Séries préparées pour les graphiques (phase 2) */}
        <section className="mt-6 grid gap-4 lg:grid-cols-3">
          <div className="rounded-[22px] border-2 border-ligne bg-creme p-6">
            <h2 className="font-display text-[clamp(1.125rem,3.5vw,1.25rem)] font-bold">Invitations créées par jour</h2>
            <p className="mb-4 mt-1 text-[clamp(0.75rem,2.5vw,0.8125rem)] text-encre-soft">Série prête pour les graphiques de la phase 2.</p>
            <MiniBars label="Invitations créées par jour" data={(stats?.series?.createdPerDay || []).map((d) => ({ label: d.date?.slice(5) || '', value: d.count }))} />
          </div>
          <div className="rounded-[22px] border-2 border-ligne bg-creme p-6">
            <h2 className="font-display text-[clamp(1.125rem,3.5vw,1.25rem)] font-bold">Argent encaissé par semaine</h2>
            <p className="mb-4 mt-1 text-[clamp(0.75rem,2.5vw,0.8125rem)] text-encre-soft">Montants nets réellement reçus (webhooks SasPay).</p>
            <MiniBars label="Argent encaissé par semaine" data={(stats?.series?.revenuePerWeek || []).map((d) => ({ label: d.week?.slice(5) || '', value: d.amount }))} format={(v) => `${Math.round(v / 1000)}k`} />
          </div>
          <div className="rounded-[22px] border-2 border-ligne bg-creme p-6">
            <h2 className="font-display text-[clamp(1.125rem,3.5vw,1.25rem)] font-bold">Répartition des tarifs</h2>
            <div className="mt-4 space-y-3">
              {PLANS.map((p) => (
                <div key={p.id}>
                  <div className="flex justify-between text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold"><span>{p.name}</span><span>{dist[p.id] || 0}</span></div>
                  <div className="mt-1 h-3 overflow-hidden rounded-full bg-papier ring-1 ring-ligne">
                    <div className="h-full bg-corail" style={{ width: `${((dist[p.id] || 0) / distTotal) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[clamp(0.75rem,2.5vw,0.8125rem)] text-encre-soft">Préparé pour les graphiques de la phase 2.</p>
          </div>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          {/* Toutes les invitations */}
          <section className="rounded-[22px] border-2 border-ligne bg-creme p-6">
            <h2 className="font-display text-[clamp(1.5rem,5vw,1.75rem)] font-bold">Toutes les invitations</h2>
            <p className="mt-1 text-[clamp(0.875rem,2.75vw,0.9375rem)] text-encre-soft">Suspendre masque la page immédiatement (contenu abusif, par exemple). Supprimer efface tout, sans retour.</p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-[clamp(0.875rem,2.75vw,0.9375rem)]">
                <thead>
                  <tr className="border-b-2 border-ligne text-encre-soft">
                    <th className="py-2 pr-3">Invitation</th><th className="py-2 pr-3">Tarif</th><th className="py-2 pr-3">État</th><th className="py-2 pr-3">Confirmations</th><th className="py-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invitations.length === 0 && <tr><td colSpan={5} className="py-4 text-encre-soft">Aucune invitation pour l’instant.</td></tr>}
                  {invitations.map((inv) => (
                    <tr key={inv.id} className="border-b border-ligne/70">
                      <td className="py-2.5 pr-3">
                        <strong>{inv.eventTitle || inv.honoreeName}</strong>
                        <span className="block text-[clamp(0.75rem,2.5vw,0.8125rem)] text-encre-soft">/i/{inv.slug}</span>
                      </td>
                      <td className="py-2.5 pr-3">{planById(inv.plan).name}</td>
                      <td className="py-2.5 pr-3">
                        {inv.paymentStatus === 'paid' ? 'Payée' : 'En attente'}
                        {inv.suspended ? <span className="ml-1 rounded-full bg-red-700 px-2 py-0.5 text-[clamp(0.75rem,2.5vw,0.8125rem)] font-black text-white">Suspendue</span> : null}
                      </td>
                      <td className="py-2.5 pr-3">{inv.rsvpCount ?? 0} conf. · {inv.rsvpTotal ?? 0} pers.</td>
                      <td className="py-2.5">
                        <div className="flex flex-wrap gap-1.5">
                          {inv.suspended ? (
                            <button onClick={() => act(inv.id, 'unsuspend')} className="inline-flex min-h-[clamp(2.75rem,6vw,2.75rem)] items-center rounded-lg border-2 border-sarcelle px-[clamp(0.75rem,2vw,0.875rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold text-sarcelle hover:bg-sarcelle hover:text-white">Réactiver</button>
                          ) : (
                            <button onClick={() => act(inv.id, 'suspend')} className="inline-flex min-h-[clamp(2.75rem,6vw,2.75rem)] items-center rounded-lg border-2 border-or px-[clamp(0.75rem,2vw,0.875rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold hover:bg-or">Suspendre</button>
                          )}
                          <button onClick={() => act(inv.id, 'delete')} className="inline-flex min-h-[clamp(2.75rem,6vw,2.75rem)] items-center rounded-lg border-2 border-red-700 px-[clamp(0.75rem,2vw,0.875rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold text-red-700 hover:bg-red-700 hover:text-white">Supprimer</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="space-y-6">
            {/* Réglages prix */}
            <section className="rounded-[22px] border-2 border-ligne bg-creme p-6">
              <h2 className="font-display text-[clamp(1.25rem,4vw,1.4rem)] font-bold">Prix des tarifs (FCFA)</h2>
              <form onSubmit={savePrices} className="mt-4 space-y-3">
                {PLANS.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-3">
                    <label htmlFor={`price-${p.id}`} className="font-bold">{p.name}</label>
                    <input
                      id={`price-${p.id}`} type="number" min="0" step="50"
                      className="champ w-36 text-right"
                      value={prices[p.id] ?? p.defaultPrice}
                      onChange={(e) => setPrices((m) => ({ ...m, [p.id]: e.target.value }))}
                    />
                  </div>
                ))}
                <button className="w-full rounded-xl bg-encre px-[clamp(1rem,3vw,1.375rem)] py-[clamp(0.625rem,2vw,0.75rem)] font-bold text-papier transition hover:bg-corail">Enregistrer les prix</button>
                <p className="text-[clamp(0.75rem,2.5vw,0.8125rem)] text-encre-soft">Les prix sont lus par le formulaire et par le paiement : aucun code à déployer pour les changer.</p>
              </form>
            </section>

            {/* Thèmes */}
            <section className="rounded-[22px] border-2 border-ligne bg-creme p-6">
              <h2 className="font-display text-[clamp(1.25rem,4vw,1.4rem)] font-bold">Thèmes du catalogue</h2>
              <p className="mt-1 text-[clamp(0.875rem,2.75vw,0.9375rem)] text-encre-soft">Masquer un thème l’empêche d’être choisi pour les nouvelles invitations ; les pages déjà publiées restent en ligne.</p>
              <ul className="mt-4 space-y-2.5">
                {THEMES.map((t) => (
                  <li key={t.id} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2.5">
                      <img src={t.image} alt="" width="1280" height="720" loading="lazy" decoding="async" className="h-9 w-14 rounded-lg object-cover ring-1 ring-ligne" />
                      <span className="text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold">{t.name}</span>
                    </span>
                    <button
                      onClick={() => toggleTheme(t, !(themesEnabled[t.id] !== false))}
                      aria-pressed={themesEnabled[t.id] !== false}
                      className={`rounded-lg px-[clamp(0.75rem,2vw,0.875rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] text-[clamp(0.75rem,2.5vw,0.8125rem)] font-black ${themesEnabled[t.id] !== false ? 'bg-sarcelle text-white' : 'border-2 border-ligne text-encre-soft'}`}
                    >
                      {themesEnabled[t.id] !== false ? 'Visible' : 'Masqué'}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        {/* Clients */}
        <section className="mt-6 rounded-[22px] border-2 border-ligne bg-creme p-6">
          <h2 className="font-display text-[clamp(1.5rem,5vw,1.75rem)] font-bold">Clients inscrits</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-[clamp(0.875rem,2.75vw,0.9375rem)]">
              <thead><tr className="border-b-2 border-ligne text-encre-soft"><th className="py-2 pr-3">E-mail</th><th className="py-2 pr-3">Nom</th><th className="py-2 pr-3">Rôle</th><th className="py-2">Inscription</th></tr></thead>
              <tbody>
                {users.length === 0 && <tr><td colSpan={4} className="py-4 text-encre-soft">Aucun client inscrit pour l’instant.</td></tr>}
                {users.map((u, i) => (
                  <tr key={u.id || i} className="border-b border-ligne/70">
                    <td className="py-2.5 pr-3 font-bold">{u.email}</td>
                    <td className="py-2.5 pr-3">{u.name || '—'}</td>
                    <td className="py-2.5 pr-3">{u.role === 'owner' ? 'Propriétaire' : 'Organisateur'}</td>
                    <td className="py-2.5">
                      {u.createdAt ? new Date(typeof u.createdAt === 'number' ? u.createdAt : u.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
