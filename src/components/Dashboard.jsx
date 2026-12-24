// ─────────────────────────────────────────────────────────────────────────────
// Bloc 2 — Tableau de bord de l'organisateur.
// L'organisateur voit les NOMS COMPLETS des invités qui ont confirmé et le
// nombre de personnes pour chacun. Aucun numéro de téléphone d'invité n'existe
// dans le système. Après la fête : message + compte à rebours honnête de
// suppression (fin de l'événement + 7 jours).
// ─────────────────────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { planById, themeById } from '../config/catalog.js';
import { api } from '../lib/api.js';
import { formatDateFR } from './InvitationView.jsx';

function daysLeft(expiresAt) {
  if (!expiresAt) return null;
  const ms = new Date(expiresAt).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / (24 * 3600 * 1000)));
}

export default function Dashboard({ go, user, onLogout }) {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState(null);
  const [rsvpsById, setRsvpsById] = useState({});
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [editId, setEditId] = useState(null);
  const [copied, setCopied] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const r = await api.myInvitations();
      setInvitations(r.invitations || []);
    } catch (e) {
      setError(e.message || 'Impossible de charger vos invitations.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function toggleRsvps(inv) {
    if (openId === inv.id) { setOpenId(null); return; }
    setOpenId(inv.id);
    if (!rsvpsById[inv.id]) {
      try {
        const r = await api.myRsvps(inv.id);
        setRsvpsById((m) => ({ ...m, [inv.id]: r.rsvps || [] }));
      } catch { setRsvpsById((m) => ({ ...m, [inv.id]: [] })); }
    }
  }

  async function del(id) {
    try {
      await api.deleteMyInvitation(id);
      setInvitations((list) => list.filter((i) => i.id !== id));
      setConfirmDeleteId(null);
    } catch (e) { setError(e.message || 'Suppression impossible.'); }
  }

  function copyLink(slug) {
    const url = `${window.location.origin}/i/${slug}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(slug);
    setTimeout(() => setCopied(''), 2500);
  }

  return (
    <main className="texture-papier min-h-screen bg-papier pb-24">
      <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[clamp(0.75rem,2.5vw,0.8125rem)] font-black uppercase tracking-[0.25em] text-corail">Espace organisateur</p>
            <h1 className="mt-1 font-display text-[clamp(1.8rem,6vw,2.5rem)] font-black leading-tight">Mes invitations</h1>
            <p className="mt-1 text-[clamp(0.875rem,2.75vw,0.9375rem)] text-encre-soft">{user?.email}</p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <button onClick={() => go('/')} className="inline-flex min-h-[48px] items-center justify-center whitespace-nowrap rounded-xl border-2 border-ligne px-[clamp(0.875rem,2.5vw,1.125rem)] py-[clamp(0.5rem,1.75vw,0.625rem)] font-bold transition hover:border-encre">← Accueil</button>
            <button onClick={() => go('/creer')} className="inline-flex min-h-[48px] items-center justify-center whitespace-nowrap rounded-xl bg-corail px-[clamp(1rem,3vw,1.375rem)] py-[clamp(0.625rem,2vw,0.75rem)] font-bold text-white shadow-lg transition hover:bg-corail-dark">
              + Nouvelle invitation
            </button>
            <button onClick={onLogout} className="inline-flex min-h-[48px] items-center justify-center whitespace-nowrap rounded-xl border-2 border-encre px-[clamp(0.875rem,2.5vw,1.125rem)] py-[clamp(0.5rem,1.75vw,0.625rem)] font-bold transition hover:bg-encre hover:text-papier">Se déconnecter</button>
          </div>
        </div>

        {error && <p role="alert" className="mt-5 rounded-xl bg-corail px-4 py-3 font-bold text-white">{error}</p>}
        {loading && <p className="mt-10 text-center font-display text-[clamp(1.25rem,4vw,1.4rem)]">Chargement de vos invitations…</p>}

        {!loading && invitations.length === 0 && (
          <div className="mt-10 rounded-[24px] border-2 border-dashed border-or bg-creme p-10 text-center">
            <p className="text-[clamp(2.5rem,8vw,3rem)]" aria-hidden="true">✉</p>
            <h2 className="mt-4 font-display text-[clamp(1.5rem,5vw,1.75rem)] font-bold">Aucune invitation pour le moment</h2>
            <p className="mx-auto mt-2 max-w-md text-encre-soft">Créez votre première invitation : anniversaire, mariage ou Noël. L’aperçu est gratuit.</p>
            <button onClick={() => go('/creer')} className="mt-6 rounded-xl bg-corail px-[clamp(1rem,3vw,1.375rem)] py-[clamp(0.625rem,2vw,0.75rem)] font-bold text-white hover:bg-corail-dark">Créer mon invitation</button>
          </div>
        )}

        <div className="mt-8 space-y-5">
          {invitations.map((inv, idx) => {
            const plan = planById(inv.plan);
            const theme = themeById(inv.themeId);
            const left = daysLeft(inv.expiresAt);
            const eventPassed = inv.eventDate && new Date(inv.eventDate + 'T23:59:59').getTime() < Date.now();
            const slug = inv.slug;
            const link = `${window.location.origin}/i/${slug}`;
            const rsvps = rsvpsById[inv.id];
            return (
              <motion.article
                key={inv.id}
                initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.06 }}
                className="overflow-hidden rounded-[24px] border-2 border-ligne bg-creme shadow-[0_12px_32px_rgba(35,32,28,0.07)]"
              >
                <div className="flex flex-wrap gap-4 p-5 sm:p-6">
                  <img src={theme.image} alt="" width="1280" height="720" loading="lazy" decoding="async" className="h-24 w-32 shrink-0 rounded-2xl object-cover sm:h-28 sm:w-44" />
                  <div className="min-w-[220px] flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-[clamp(1.5rem,5vw,1.75rem)] font-bold leading-tight">{inv.eventTitle || inv.honoreeName}</h2>
                      <span className={`rounded-full px-3 py-1 text-[clamp(0.75rem,2.5vw,0.8125rem)] font-black ${inv.paymentStatus === 'paid' ? 'bg-sarcelle text-white' : 'bg-or text-encre'}`}>
                        {inv.paymentStatus === 'paid' ? 'Payée — en ligne' : 'En attente de paiement'}
                      </span>
                      <span className="rounded-full border-2 border-ligne px-3 py-1 text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold text-encre-soft">{plan.name} · {theme.name}</span>
                      {inv.suspended && <span className="rounded-full bg-red-700 px-3 py-1 text-[clamp(0.75rem,2.5vw,0.8125rem)] font-black text-white">Suspendue</span>}
                    </div>
                    <p className="mt-1.5 capitalize text-encre-soft">{formatDateFR(inv.eventDate, inv.eventTime)}{inv.place ? ` — ${inv.place}` : ''}</p>
                    <p className="mt-2 text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold">
                      {inv.rsvpCount ?? 0} confirmation{(inv.rsvpCount ?? 0) > 1 ? 's' : ''} ·{' '}
                      <span className="text-sarcelle">{inv.rsvpTotal ?? 0} personne{(inv.rsvpTotal ?? 0) > 1 ? 's' : ''} annoncées au total</span>
                    </p>
                    {inv.paymentStatus === 'paid' && !inv.suspended && (
                      <p className="mt-1 break-all text-[clamp(0.875rem,2.75vw,0.9375rem)] text-encre-soft">{link}</p>
                    )}
                  </div>
                </div>

                {eventPassed && left !== null && left > 0 && (
                  <div className="border-t-2 border-dashed border-or bg-papier px-5 py-4 sm:px-6">
                    <p className="font-display text-[clamp(1.125rem,3.5vw,1.25rem)] font-bold">« Cet événement est terminé — j’espère que vous avez passé une excellente fête ! »</p>
                    <p className="mt-1 text-[clamp(0.875rem,2.75vw,0.9375rem)] text-encre-soft">
                      Cette invitation sera supprimée dans <strong className="text-encre">{left} jour{left > 1 ? 's' : ''}</strong>{left > 1 ? '' : ' (compte à rebours réel)'}.
                      Vous pouvez la supprimer tout de suite si vous le souhaitez — la suppression est immédiate et définitive.
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 border-t border-ligne bg-papier/60 px-5 py-3.5 sm:px-6">
                  {inv.paymentStatus === 'paid' && (
                    <>
                      <button onClick={() => copyLink(slug)} className="rounded-lg bg-encre inline-flex min-h-[clamp(2.75rem,6vw,2.75rem)] items-center px-[clamp(0.75rem,2vw,0.875rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold text-papier transition hover:bg-corail">
                        {copied === slug ? 'Lien copié ✓' : 'Copier le lien'}
                      </button>
                      <a href={`/i/${slug}`} target="_blank" rel="noreferrer" className="rounded-lg border-2 border-encre inline-flex min-h-[clamp(2.75rem,6vw,2.75rem)] items-center px-[clamp(0.75rem,2vw,0.875rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold transition hover:bg-encre hover:text-papier">Voir la page</a>
                    </>
                  )}
                  <button onClick={() => toggleRsvps(inv)} className="rounded-lg border-2 border-or bg-creme inline-flex min-h-[clamp(2.75rem,6vw,2.75rem)] items-center px-[clamp(0.75rem,2vw,0.875rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold transition hover:bg-or">
                    Invités confirmés ({inv.rsvpCount ?? 0})
                  </button>
                  <button onClick={() => setEditId(editId === inv.id ? null : inv.id)} className="rounded-lg border-2 border-ligne bg-creme inline-flex min-h-[clamp(2.75rem,6vw,2.75rem)] items-center px-[clamp(0.75rem,2vw,0.875rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold transition hover:border-encre">
                    Modifier
                  </button>
                  <span className="flex-1" />
                  {confirmDeleteId === inv.id ? (
                    <span className="flex flex-wrap items-center gap-2 text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold">
                      Supprimer définitivement ?
                      <button onClick={() => del(inv.id)} className="rounded-lg bg-red-700 inline-flex min-h-[clamp(2.75rem,6vw,2.75rem)] items-center px-[clamp(0.75rem,2vw,0.875rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] text-white">Oui, supprimer</button>
                      <button onClick={() => setConfirmDeleteId(null)} className="rounded-lg border-2 border-ligne inline-flex min-h-[clamp(2.75rem,6vw,2.75rem)] items-center px-[clamp(0.75rem,2vw,0.875rem)] py-[clamp(0.375rem,1.25vw,0.5rem)]">Non</button>
                    </span>
                  ) : (
                    <button onClick={() => setConfirmDeleteId(inv.id)} className="rounded-lg inline-flex min-h-[clamp(2.75rem,6vw,2.75rem)] items-center px-[clamp(0.75rem,2vw,0.875rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold text-red-700 transition hover:bg-red-50">Supprimer</button>
                  )}
                </div>

                <AnimatePresence>
                  {openId === inv.id && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-ligne">
                      <div className="px-5 py-4 sm:px-6">
                        <h3 className="font-display text-[clamp(1.125rem,3.5vw,1.25rem)] font-bold">Qui vient ?</h3>
                        {!rsvps ? (
                          <p className="mt-2 text-[clamp(0.875rem,2.75vw,0.9375rem)] text-encre-soft">Chargement…</p>
                        ) : rsvps.length === 0 ? (
                          <p className="mt-2 text-[clamp(0.875rem,2.75vw,0.9375rem)] text-encre-soft">Personne n’a encore confirmé. Partagez le lien pour inviter vos proches à réagir.</p>
                        ) : (
                          <ul className="mt-3 divide-y divide-ligne">
                            {rsvps.map((r, i) => (
                              <li key={r.id || i} className="flex flex-wrap items-baseline justify-between gap-2 py-2.5">
                                <span>
                                  <strong>{r.guestName}</strong>
                                  <span className="ml-2 rounded-full bg-papier px-2.5 py-0.5 text-[clamp(0.75rem,2.5vw,0.8125rem)] font-black text-encre-soft ring-1 ring-ligne">
                                    {r.guestsCount} personne{(Number(r.guestsCount) || 1) > 1 ? 's' : ''}
                                  </span>
                                  {r.message && <span className="mt-1 block text-[clamp(0.875rem,2.75vw,0.9375rem)] italic text-encre-soft">« {r.message} »</span>}
                                </span>
                                <span className="text-[clamp(0.75rem,2.5vw,0.8125rem)] text-encre-soft">
                                  {r.createdAt ? new Date(r.createdAt).toLocaleDateString('fr-FR') : ''}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                        <p className="mt-3 text-[clamp(0.75rem,2.5vw,0.8125rem)] leading-relaxed text-encre-soft">
                          Les nombres de personnes viennent des formulaires de confirmation remplis par vos invités :
                          le total est une estimation (chaque invité déclare son nombre). Aucun numéro de téléphone d’invité
                          n’est collecté ni conservé.
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {editId === inv.id && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-ligne">
                      <EditForm invitation={inv} onSaved={(updated) => {
                        setInvitations((list) => list.map((x) => (x.id === inv.id ? updated : x)));
                        setEditId(null);
                      }} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.article>
            );
          })}
        </div>
      </div>
    </main>
  );
}

function EditForm({ invitation, onSaved }) {
  const [form, setForm] = useState({
    honoreeName: invitation.honoreeName || '', eventTitle: invitation.eventTitle || '',
    message: invitation.message || '', eventDate: invitation.eventDate || '', eventTime: invitation.eventTime || '',
    place: invitation.place || '', whatsapp: invitation.whatsapp || '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function save(e) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const updated = await api.updateMyInvitation(invitation.id, form);
      onSaved({ ...invitation, ...updated });
    } catch (err) {
      setError(err.message || 'Enregistrement impossible.');
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={save} className="space-y-4 px-5 py-5 sm:px-6">
      <h3 className="font-display text-[clamp(1.125rem,3.5vw,1.25rem)] font-bold">Modifier les informations</h3>
      {error && <p role="alert" className="rounded-xl bg-corail px-4 py-2.5 text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold text-white">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="etiquette" htmlFor={`e-title`}>Titre de l’événement</label><input id="e-title" className="champ" value={form.eventTitle} onChange={set('eventTitle')} /></div>
        <div><label className="etiquette" htmlFor="e-name">Personne fêtée</label><input id="e-name" className="champ" value={form.honoreeName} onChange={set('honoreeName')} /></div>
      </div>
      <div><label className="etiquette" htmlFor="e-msg">Message personnalisé</label><textarea id="e-msg" rows={3} maxLength={600} className="champ" value={form.message} onChange={set('message')} /></div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div><label className="etiquette" htmlFor="e-date">Date</label><input id="e-date" type="date" className="champ" value={form.eventDate} onChange={set('eventDate')} /></div>
        <div><label className="etiquette" htmlFor="e-time">Heure</label><input id="e-time" className="champ" value={form.eventTime} onChange={set('eventTime')} /></div>
        <div><label className="etiquette" htmlFor="e-place">Lieu</label><input id="e-place" className="champ" value={form.place} onChange={set('place')} /></div>
      </div>
      <div>
        <label className="etiquette" htmlFor="e-wa">Numéro WhatsApp (organisateur)</label>
        <input id="e-wa" type="tel" className="champ" value={form.whatsapp} onChange={set('whatsapp')} />
        <p className="note-verrou"><span aria-hidden="true">ℹ</span><span>Utilisé uniquement pour le lien wa.me des confirmations de vos invités.</span></p>
      </div>
      <button disabled={busy} className="rounded-xl bg-corail px-[clamp(1rem,3vw,1.375rem)] py-[clamp(0.625rem,2vw,0.75rem)] font-bold text-white hover:bg-corail-dark disabled:opacity-60">
        {busy ? 'Enregistrement…' : 'Enregistrer les modifications'}
      </button>
    </form>
  );
}
