// Routage simple (sans bibliothèque) : l'application est un petit nombre de
// vues, toutes servies par le même Worker. Les pages privées portent la
// mention noindex (en-tête X-Robots-Tag côté Worker + robots.txt).
import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import Landing from './components/Landing.jsx';
import Wizard from './components/Wizard.jsx';
import Dashboard from './components/Dashboard.jsx';
import Admin from './components/Admin.jsx';
import { LoginPage } from './components/Auth.jsx';
import { GuestInvitationPage } from './components/InvitationView.jsx';
import { ConfidentialitePage, MentionsLegalesPage, ConditionsPage } from './components/Legal.jsx';
import { api } from './lib/api.js';

// Vitrine isolée (/demo) : chargée à la demande, hors du bundle principal.
const ShowcasePage = lazy(() => import('./showcase/ShowcasePage.jsx'));
import { sessionGet } from './lib/storage.js';

function currentPath() {
  return window.location.pathname.replace(/\/+$/, '') || '/';
}

export default function App() {
  const [path, setPath] = useState(currentPath);
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [config, setConfig] = useState({ turnstileSiteKey: '' });
  // Lu à chaque rendu : la galerie de thèmes pose ce préréglage avant de naviguer.
  const presetTheme = sessionGet('inviteme_preset_theme') || '';

  const go = useCallback((to) => {
    if (to.startsWith('#')) {
      window.location.hash = to;
      return;
    }
    window.history.pushState({}, '', to);
    setPath(currentPath());
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const onPop = () => setPath(currentPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    api.me().then((r) => setUser(r.user)).catch(() => {}).finally(() => setAuthChecked(true));
    api.getConfig().then(setConfig).catch(() => {});
  }, [path]);

  // Redirection si déjà connecté : dans un effet (jamais pendant le rendu,
  // où pushState + setState provoqueraient des avertissements React).
  useEffect(() => {
    if (path === '/connexion' && user) go(user.role === 'owner' ? '/admin' : '/app');
    if (path === '/admin/connexion' && user?.role === 'owner') go('/admin');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, user]);

  // Pages privées : jamais indexées.
  useEffect(() => {
    const isPrivate = /^\/(i|app|admin|connexion|creer)/.test(path);
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', isPrivate ? 'noindex, nofollow' : 'index, follow');
    const legalTitle = {
      '/confidentialite': 'Politique de confidentialité — InviteMe',
      '/mentions-legales': 'Mentions légales — InviteMe',
      '/conditions': 'Conditions d’utilisation — InviteMe',
    }[path];
    document.title = isPrivate
      ? 'Invitation privée — InviteMe'
      : legalTitle || 'InviteMe — Invitations en ligne pour anniversaires, mariages et Noël | inviteme.cc';
  }, [path]);

  const onLoggedIn = useCallback((u) => {
    setUser(u);
    go(u.role === 'owner' ? '/admin' : '/app');
  }, [go]);

  const logout = useCallback(async () => {
    await api.logout().catch(() => {});
    setUser(null);
    go('/');
  }, [go]);

  // Garde d'authentification : APRÈS tous les hooks (un return anticipé entre
  // les hooks changerait leur nombre d'un rendu à l'autre → crash React).
  const needsAuth = /^\/(app|admin($|connexion)|connexion)/.test(path);
  if (needsAuth && !authChecked) {
    return (
      <main className="grid min-h-screen place-items-center bg-papier font-display text-[clamp(1.25rem,4vw,1.4rem)]">
        Un instant…
      </main>
    );
  }

  // ── Routes ────────────────────────────────────────────────────────────────
  if (path.startsWith('/i/')) {
    const slug = decodeURIComponent(path.slice(3));
    return (
      <>
        <SimpleHeader go={go} user={user} />
        <GuestInvitationPage slug={slug} turnstileSiteKey={config.turnstileSiteKey} go={go} />
      </>
    );
  }

  if (path === '/creer') {
    return <Wizard go={go} presetTheme={presetTheme} />;
  }

  if (path === '/connexion') {
    if (user) return null; // redirection gérée par l'effet ci-dessus
    return <LoginPage go={go} onLoggedIn={onLoggedIn} />;
  }

  if (path === '/admin/connexion') {
    if (user?.role === 'owner') return null; // redirection gérée par l'effet ci-dessus
    return <LoginPage go={go} ownerOnly onLoggedIn={onLoggedIn} />;
  }

  if (path === '/app') {
    if (!user) return <LoginPage go={go} onLoggedIn={onLoggedIn} />;
    if (user.role === 'owner') return <Admin onLogout={logout} />;
    return <Dashboard go={go} user={user} onLogout={logout} />;
  }

  if (path === '/admin') {
    if (user?.role !== 'owner') return <LoginPage go={go} ownerOnly onLoggedIn={onLoggedIn} />;
    return <Admin onLogout={logout} />;
  }

  // Pages légales publiques (confidentialité, mentions légales, conditions)
  if (path === '/confidentialite') return <ConfidentialitePage go={go} />;
  if (path === '/mentions-legales') return <MentionsLegalesPage go={go} />;
  if (path === '/conditions') return <ConditionsPage go={go} />;

  // Vitrine 3D isolée (démonstration, aucune donnée envoyée)
  if (path === '/demo') {
    return (
      <Suspense fallback={null}>
        <ShowcasePage go={go} />
      </Suspense>
    );
  }

  // Accueil public (page unique défilante)
  return <Landing go={go} loggedIn={!!user} onLogout={logout} />;
}

function SimpleHeader({ go, user }) {
  return (
    <header className="flex items-center justify-between bg-encre px-[clamp(1rem,4vw,2rem)] py-[clamp(0.75rem,3vw,1rem)] text-papier">
      <button onClick={() => go('/')} className="font-display text-[clamp(1.125rem,3.5vw,1.25rem)] font-black">
        Invite<span className="text-corail">Me</span>
      </button>
      <nav className="flex items-center gap-[clamp(0.5rem,2vw,0.75rem)] text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold">
        {user ? (
          <button onClick={() => go(user.role === 'owner' ? '/admin' : '/app')} className="inline-flex min-h-[clamp(2.75rem,6vw,2.75rem)] items-center rounded-lg bg-papier px-[clamp(0.75rem,2vw,0.875rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] text-encre hover:bg-or">
            Mon espace
          </button>
        ) : (
          <>
            <button onClick={() => go('/connexion')} className="inline-flex min-h-[clamp(2.75rem,6vw,2.75rem)] items-center rounded-lg border-2 border-papier/40 px-[clamp(0.75rem,2vw,0.875rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] hover:border-papier">Se connecter</button>
            <button onClick={() => go('/creer')} className="inline-flex min-h-[clamp(2.75rem,6vw,2.75rem)] items-center rounded-lg bg-corail px-[clamp(0.75rem,2vw,0.875rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] text-white hover:bg-corail-dark">Créer mon invitation</button>
          </>
        )}
      </nav>
    </header>
  );
}
