// Connexion organisateur et connexion propriétaire (séparée, /admin/connexion).
import { useEffect, useState } from 'react';
import { api, DEMO_HINTS } from '../lib/api.js';

export function LoginPage({ go, ownerOnly = false, onLoggedIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [demo, setDemo] = useState(false);

  useEffect(() => { api.probe().then(setDemo); }, []);

  async function submit(e) {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      const r = await api.login(email.trim(), password);
      if (ownerOnly && r.user.role !== 'owner') {
        await api.logout();
        setError('Cet espace est réservé au compte du propriétaire.');
        return;
      }
      onLoggedIn(r.user);
    } catch (err) {
      setError(err.message || 'Connexion impossible.');
    } finally { setBusy(false); }
  }

  return (
    <main className="texture-papier grid min-h-screen place-items-center bg-papier px-4 py-16">
      <section className="w-full max-w-md rounded-[26px] border-2 border-ligne bg-creme p-8 shadow-xl">
        <button onClick={() => go('/')} className="text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold text-encre-soft hover:text-corail">← Accueil</button>
        <h1 className="mt-4 font-display text-[clamp(1.7rem,6vw,2.2rem)] font-black leading-tight">
          {ownerOnly ? 'Administration InviteMe' : 'Se connecter'}
        </h1>
        <p className="mt-2 text-[clamp(0.875rem,2.75vw,0.9375rem)] text-encre-soft">
          {ownerOnly
            ? 'Accès réservé au propriétaire du service. Les clients ne peuvent pas entrer ici.'
            : 'Retrouvez vos invitations, vos confirmations et votre lien à partager.'}
        </p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="etiquette" htmlFor="login-email">Adresse e-mail</label>
            <input id="login-email" type="email" className="champ" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
          </div>
          <div>
            <label className="etiquette" htmlFor="login-pass">Mot de passe</label>
            <input id="login-pass" type="password" className="champ" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
          </div>
          {error && <p role="alert" className="rounded-xl bg-corail px-4 py-3 text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold text-white">{error}</p>}
          <button disabled={busy} className="w-full rounded-xl bg-corail px-[clamp(1rem,3vw,1.375rem)] py-[clamp(0.625rem,2vw,0.75rem)] font-bold text-white shadow-lg transition hover:bg-corail-dark disabled:opacity-60">
            {busy ? 'Connexion…' : ownerOnly ? 'Entrer dans l’administration' : 'Se connecter'}
          </button>
        </form>
        {!ownerOnly && (
          <p className="mt-5 text-center text-[clamp(0.875rem,2.75vw,0.9375rem)] text-encre-soft">
            Pas encore de compte ? Il est créé automatiquement au moment du paiement de votre première invitation.{' '}
            <button onClick={() => go('/creer')} className="font-bold text-corail underline">Créer mon invitation</button>
          </p>
        )}
        {demo && (
          <div className="mt-5 rounded-2xl bg-papier p-4 text-[clamp(0.875rem,2.75vw,0.9375rem)] ring-1 ring-or">
            <p className="font-black">Mode démo — comptes de test :</p>
            <p className="mt-1">Organisateur : <code>{DEMO_HINTS.user.email}</code> / <code>{DEMO_HINTS.user.password}</code></p>
            <p>Propriétaire : <code>{DEMO_HINTS.owner.email}</code> / <code>{DEMO_HINTS.owner.password}</code></p>
          </div>
        )}
      </section>
    </main>
  );
}
