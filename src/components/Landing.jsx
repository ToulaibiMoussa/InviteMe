// ─────────────────────────────────────────────────────────────────────────────
// Bloc 1 — Page publique (visiteur), une seule page défilante.
// Le texte de cette page existe aussi en HTML statique dans index.html
// (SEO sans JavaScript) ; React prend le relais dès le chargement et affiche
// la même chose, en interactif, avec la 3D et les animations.
//
// ── Responsive « mobile d'abord » (refonte après recette utilisateur) ──
// La majorité des visiteurs ouvre InviteMe depuis un téléphone : tout est
// donc d'abord dimensionné pour ≤ 360 px, puis agrandi aux paliers sm/lg.
// Règles appliquées partout dans ce fichier :
//   • Typographie fluide : tailles en clamp() liées à la largeur réelle de
//     l'écran (jamais de corps fixe qui déborde ou qui devient illisible).
//   • Aucun débordement horizontal : conteneurs px-4 sm:px-6, décors
//     absolus rognés par overflow-hidden de section + overflow-x-clip racine.
//   • Cibles tactiles ≥ 48 px de haut ; sur mobile les boutons principaux
//     occupent toute la largeur utile (pattern des sites type Apple).
//   • Rien ne dépend du survol souris : la puce « Voir l'aperçu » des thèmes
//     est visible au tactile, révélée seulement sous pointeur fin (lg).
//   • En-tête compact dès 320 px : libellés raccourcis sur mobile
//     (« Connexion », « Créer »), bouton connexion en simple lien texte ;
//     navigation complète réservée au ≥ lg.
// Hero centré façon Apple : pastille, très grand titre, paragraphe, boutons,
// puis le visuel 3D centré en dessous — même composition à toutes les
// largeurs, seule l'échelle change.
//
// Direction artistique « premium éditoriale » (guide Anthropic) : Fraunces
// en grands corps avec italiques d'accent, filets dorés fins, dominante
// encre/papier, accents corail/or — aucun dégradé violet, aucune carte SaaS.
//
// Fiabilité (recette réelle) : tout composant JSX est importé en tête, les
// prix passent par formatFCFA (catalog.js) qui formate AVANT de nettoyer.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { CATEGORIES, THEMES, PLANS, priceOf, formatFCFA, themeById } from '../config/catalog.js';
import { api } from '../lib/api.js';
import { InvitationHero } from './InvitationView.jsx';
import { sessionSet } from '../lib/storage.js';

// Carte d'invitation du hero : vraie carte en 3D CSS (perspective, couches
// en translateZ, inclinaison lente en aller-retour façon verre tenu en main).
// Remplace l'ancien canvas three.js qui imitait une carte et rendait mal :
// nette à toutes les tailles, texte réel, et three.js ne sert plus qu'aux
// pages d'invitation (particules). Coupée si l'utilisateur a activé
// « réduire les animations » (useReducedMotion + CSS global).
function HeroInvitationCard() {
  const reduceMotion = useReducedMotion();
  return (
    <div className="[perspective:1200px]">
      {/* Carte arrière décalée : profondeur immédiate */}
      <div className="absolute inset-0 -rotate-3 translate-y-3 rounded-[26px] border-2 border-or/70 bg-creme shadow-2xl" aria-hidden="true" />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 1, y: 0, rotateY: [-7, 7, -7], rotateX: [3, -2, 3] }}
        transition={reduceMotion
          ? { duration: 0.8 }
          : {
              opacity: { duration: 0.8 },
              y: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
              rotateY: { duration: 10, repeat: Infinity, ease: 'easeInOut' },
              rotateX: { duration: 10, repeat: Infinity, ease: 'easeInOut' },
            }}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative aspect-[4/5] w-full"
      >
        <div className="absolute inset-0 overflow-hidden rounded-[26px] shadow-[0_40px_90px_rgba(35,32,28,0.38)]">
          <img src="/themes/anniversaire-solaire.jpg" alt="" width="1280" height="720" fetchPriority="high" decoding="async" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/10" aria-hidden="true" />
        </div>
        <div className="pointer-events-none absolute inset-3 rounded-[20px] border border-or/80 sm:inset-4" style={{ transform: 'translateZ(28px)' }} aria-hidden="true" />
        <div className="relative flex h-full flex-col items-center justify-center px-6 text-center text-white [transform-style:preserve-3d]">
          <p className="text-[clamp(0.75rem,2.5vw,0.8125rem)] font-black uppercase tracking-[0.32em] text-or" style={{ transform: 'translateZ(45px)' }}>Vous êtes invité·e</p>
          <p className="mt-3 font-display text-[clamp(2rem,8vw,2.9rem)] font-black italic leading-[1.05] drop-shadow-lg" style={{ transform: 'translateZ(75px)' }}>Awa Diop</p>
          <p className="mt-2 font-display text-[clamp(1.125rem,3.5vw,1.25rem)] italic text-white/90" style={{ transform: 'translateZ(55px)' }}>Awa a 30 ans !</p>
          <div className="my-4 h-px w-16 bg-or" style={{ transform: 'translateZ(40px)' }} aria-hidden="true" />
          <p className="text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold" style={{ transform: 'translateZ(45px)' }}>Samedi 26 décembre · 20h00</p>
          <p className="mt-1 text-[clamp(0.875rem,2.75vw,0.9375rem)] text-white/85" style={{ transform: 'translateZ(45px)' }}>Dakar, Almadies — chez Awa</p>
          <span className="mt-6 inline-flex min-h-[44px] items-center rounded-xl bg-corail px-[clamp(1rem,3vw,1.375rem)] py-[clamp(0.625rem,2vw,0.75rem)] text-[clamp(0.875rem,2.75vw,0.9375rem)] font-black text-white shadow-xl" style={{ transform: 'translateZ(65px)' }}>Confirmer ma présence</span>
        </div>
      </motion.div>
    </div>
  );
}

const SAMPLES = {
  'anniversaire-solaire': { honoreeName: 'Awa Diop', eventTitle: 'Awa a 30 ans !', message: 'Trente ans de rires, de danses et de belles personnes autour de moi. Venez souffler les bougies avec moi — il y aura de la musique, des bons plats et beaucoup de confettis !', eventDate: '2026-12-26', eventTime: '20h00', place: 'Dakar, Almadies — chez Awa' },
  'anniversaire-nuit-doree': { honoreeName: 'Claire Martin', eventTitle: 'Une nuit dorée pour Claire', message: 'Une soirée scintillante sous les étoiles pour célébrer Claire comme il se doit. Tenue chic bienvenue, bonne humeur obligatoire.', eventDate: '2027-01-16', eventTime: '19h30', place: 'Paris 6e — adresse confirmée aux invités' },
  'anniversaire-enfant': { honoreeName: 'Léo', eventTitle: 'Léo a 6 ans !', message: 'Léo souffle ses 6 bougies ! Au programme : des ballons, des copains, un gâteau géant et plein de surprises. Les papas et mamans sont les bienvenus.', eventDate: '2027-02-06', eventTime: '15h00', place: 'Lyon — parc de la Tête d’Or (coin pique-nique)' },
  'mariage-romantique': { honoreeName: 'Sofia & Karim', eventTitle: 'Sofia & Karim se marient', message: 'Entourés de leurs familles et de leurs amis, Sofia et Karim se diront « oui » au milieu des fleurs. Cérémonie suivie d’un vin d’honneur, puis de la grande soirée.', eventDate: '2027-05-22', eventTime: '16h00', place: 'Château des Lumières — domaine & jardins' },
  'mariage-blanc-or': { honoreeName: 'Élise & Noah', eventTitle: 'Élise & Noah', message: 'Nous avons l’honneur de vous inviter à notre mariage. Une journée lumineuse, en blanc et or, à célébrer ensemble jusqu’au bout de la nuit.', eventDate: '2027-06-12', eventTime: '15h30', place: 'Orangerie du Parc — salon des Glaces' },
  'mariage-moderne': { honoreeName: 'Mara & Jules', eventTitle: 'Mara & Jules se marient', message: 'Pas de chichis, juste nous, nos proches et une très belle journée. Cérémonie laïque à 17h, dîner sur la terrasse, puis danse jusqu’à tard.', eventDate: '2027-09-04', eventTime: '17h00', place: 'Atelier Verd’ — terrasse & verrière' },
  'noel-neige': { honoreeName: 'Famille Moreau', eventTitle: 'Noël des Moreau', message: 'La neige tombe, les lumières scintillent… La famille Moreau vous ouvre ses portes pour une soirée de Noël féérique, vin chaud et contes au coin du feu.', eventDate: '2026-12-24', eventTime: '19h00', place: 'Chalet des Pins — Banlieue de Grenoble' },
  'noel-rouge-or': { honoreeName: 'Famille Diallo', eventTitle: 'Le grand repas de Noël', message: 'Autour d’une table bien garnie, en rouge et or comme il se doit : la famille Diallo vous attend pour le plus chaleureux des Noëls.', eventDate: '2026-12-25', eventTime: '13h00', place: 'Chez les Diallo — Thiès' },
  'noel-enfant': { honoreeName: 'Les petits lutins', eventTitle: 'Noël des enfants', message: 'Bonhomme de neige, petit renne et étoiles qui dansent : les lutins invitent les enfants (et leurs parents) à une après-midi de Noël magique.', eventDate: '2026-12-20', eventTime: '14h30', place: 'Salle des Fêtes — ateliers dès 14h' },
};

const MARQUEE_ITEMS = ['Sans abonnement', 'Aperçu gratuit', 'Paiement unique', 'Confirmations en temps réel', 'Suppression automatique après la fête'];

function Reveal({ children, delay = 0, className = '' }) {
  const reduceMotion = useReducedMotion();
  // « Réduire les animations » : pas de translation — le contenu apparaît
  // immédiatement (le CSS global ne suffit pas pour Framer Motion).
  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

// Petit label éditorial numéroté, centré (mobile) entre deux filets courts.
function SectionLabel({ index, title, dark = false }) {
  const rule = `h-px w-[clamp(1.5rem,5vw,3.5rem)] shrink-0 ${dark ? 'bg-or/60' : 'bg-encre/20'}`;
  return (
    <Reveal>
      <div className={`flex items-center justify-center gap-[clamp(0.75rem,2.5vw,1rem)] ${dark ? 'text-papier' : 'text-encre'}`}>
        <span className={rule} aria-hidden="true" />
        <span className={`font-display text-[clamp(0.875rem,2.75vw,0.9375rem)] font-black italic ${dark ? 'text-or' : 'text-corail-dark'}`}>{index}</span>
        <span className="whitespace-nowrap text-[clamp(0.75rem,2.5vw,0.8125rem)] font-black uppercase tracking-[0.24em]">{title}</span>
        <span className={rule} aria-hidden="true" />
      </div>
    </Reveal>
  );
}


// Carte tarif : UN SEUL modèle pour les trois plans. La carte mise en
// avant ne diffère que par son cadre doré, son fond encre et son bouton
// clair — plus de branche « highlight » dupliquée qui pouvait diverger.
// Hauteur : chaîne explicite h-full + min-h commun + liste flex-1 +
// bouton mt-auto : les trois cartes mesurent toujours la même hauteur,
// quel que soit le contenu.
function PlanCard({ plan, prices, goCreate }) {
  const dark = plan.highlight;
  const content = (
    <>
      <h3 className="font-display text-[clamp(0.8125rem,1.95vw,1.25rem)] font-bold sm:text-[clamp(1.25rem,3.5vw,1.4rem)]">{plan.name}</h3>
      <p className={`mt-[clamp(0.1625rem,0.39vw,0.25rem)] font-display italic ${dark ? 'text-papier/60' : 'text-encre-soft'}`}>{plan.tagline}</p>
      <p className="mt-[clamp(0.975rem,2.34vw,1.5rem)] flex flex-wrap items-baseline gap-x-2 sm:mt-[clamp(1.1375rem,2.73vw,1.75rem)]">
        <span className={`font-display text-[clamp(2.3rem,9vw,3rem)] font-black leading-none tracking-tight ${dark ? 'text-papier' : 'text-encre'}`}>{formatFCFA(priceOf(plan, prices))}</span>
        <span className={`text-[clamp(0.75rem,2.5vw,0.875rem)] font-bold ${dark ? 'text-or' : 'text-encre-soft'}`}>/ invitation</span>
      </p>
      <div className={`my-[clamp(0.975rem,2.34vw,1.5rem)] h-px sm:my-[clamp(1.1375rem,2.73vw,1.75rem)] ${dark ? 'bg-gradient-to-r from-transparent via-or/70 to-transparent' : 'bg-encre/10'}`} aria-hidden="true" />
      <ul className={`flex-1 space-y-[clamp(0.75rem,2.5vw,0.875rem)] pb-[clamp(1.25rem,3.5vw,1.75rem)] text-[clamp(0.875rem,2.75vw,0.9375rem)] ${dark ? 'text-papier' : 'text-encre/85'}`}>
        {plan.included.map((f) => (
          <li key={f} className="flex gap-[clamp(0.75rem,2.5vw,0.875rem)]">
            <span className={`grid h-[clamp(1.125rem,3.5vw,1.25rem)] w-[clamp(1.125rem,3.5vw,1.25rem)] shrink-0 translate-y-[clamp(0.125rem,0.5vw,0.25rem)] place-items-center rounded-full text-[clamp(0.75rem,2.5vw,0.8125rem)] font-black ${dark ? 'bg-or text-encre' : 'bg-sarcelle/15 text-sarcelle'}`} aria-hidden="true">✓</span>
            <span>{f}</span>
          </li>
        ))}
        {plan.excluded.map((f) => (
          <li key={f} className={`flex gap-[clamp(0.75rem,2.5vw,0.875rem)] ${dark ? 'text-papier/45' : 'text-encre-soft/70'}`}>
            <span className="translate-y-[clamp(0.125rem,0.5vw,0.25rem)] px-[clamp(0.25rem,1vw,0.25rem)]" aria-hidden="true">—</span>
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <button onClick={goCreate} className={`mt-auto inline-flex min-h-[clamp(3rem,7vw,3.25rem)] w-full items-center justify-center rounded-xl px-[clamp(1rem,3vw,1.375rem)] py-[clamp(0.625rem,2vw,0.75rem)] text-[clamp(0.9375rem,3vw,1rem)] font-bold transition ${dark ? 'bg-papier text-encre hover:bg-or hover:text-encre' : 'border border-encre/70 text-encre hover:bg-encre hover:text-papier'}`}>
        Choisir {plan.name}{dark ? ' →' : ''}
      </button>
    </>
  );

  if (dark) {
    return (
      <article className="relative flex h-full min-h-[clamp(32rem,62vh,36rem)] w-full flex-col rounded-[24px] bg-gradient-to-b from-or via-[#e8cf8a] to-or p-[1.5px] shadow-[0_36px_70px_rgba(35,32,28,0.30)] sm:rounded-[28px]">
        <span className="absolute -top-3.5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-corail px-[clamp(0.65rem,1.56vw,1rem)] py-[clamp(0.2438rem,0.59vw,0.375rem)] text-[clamp(0.75rem,2.5vw,0.8125rem)] font-black uppercase tracking-[0.18em] text-white shadow-lg">Le plus choisi</span>
        <div className="flex min-h-0 flex-1 flex-col rounded-[23px] bg-encre p-[clamp(0.975rem,2.34vw,1.5rem)] text-papier sm:rounded-[27px] sm:p-[clamp(1.3rem,3.12vw,2rem)]">
          {content}
        </div>
      </article>
    );
  }
  return (
    <article className="flex h-full min-h-[clamp(32rem,62vh,36rem)] w-full flex-col rounded-[24px] border border-encre/12 bg-creme p-[clamp(0.975rem,2.34vw,1.5rem)] transition hover:border-or/60 hover:shadow-[0_24px_50px_rgba(35,32,28,0.10)] sm:rounded-[28px] sm:p-[clamp(1.3rem,3.12vw,2rem)]">
      {content}
    </article>
  );
}

// Barre latérale droite de l'organisateur : accès directs permanents
// (tableau de bord, nouvelle invitation, déconnexion) — visible dès
// qu'une session existe, jamais pour les visiteurs anonymes.
function OrganizerRail({ go, onLogout }) {
  const item = 'flex min-h-[clamp(2.75rem,6vw,2.75rem)] flex-col items-center justify-center gap-1 rounded-xl border border-encre/12 bg-creme px-[clamp(0.5rem,1.5vw,0.625rem)] py-[clamp(0.5rem,1.5vw,0.625rem)] text-[clamp(0.625rem,1.75vw,0.6875rem)] font-bold text-encre shadow-lg transition hover:border-or hover:bg-or/10';
  return (
    <nav aria-label="Accès rapide organisateur" className="fixed right-[clamp(0.75rem,2vw,1rem)] top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-[clamp(0.5rem,1.5vw,0.75rem)] lg:flex">
      <button onClick={() => go('/app')} className={item}>
        <span aria-hidden="true" className="text-[clamp(1rem,2.5vw,1.125rem)] leading-none">📊</span>
        Tableau de bord
      </button>
      <button onClick={() => go('/creer')} className={item}>
        <span aria-hidden="true" className="text-[clamp(1rem,2.5vw,1.125rem)] leading-none">✨</span>
        Nouvelle invitation
      </button>
      <button onClick={onLogout} className={item}>
        <span aria-hidden="true" className="text-[clamp(1rem,2.5vw,1.125rem)] leading-none">⏻</span>
        Déconnexion
      </button>
    </nav>
  );
}

export function SiteHeader({ onLogin, onCreate, loggedIn, onDashboard }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const link = 'whitespace-nowrap text-[clamp(0.8125rem,2.5vw,0.875rem)] font-bold uppercase tracking-[0.14em] text-encre/70 transition hover:text-encre';
  // Mobile (<sm) : bouton connexion en simple lien texte + libellés courts,
  // pour que logo + actions tiennent dès 320 px de large. Le libellé complet
  // et la bordure pill apparaissent à partir de sm.
  const loginCls = 'inline-flex min-h-[44px] items-center whitespace-nowrap px-[clamp(0.5rem,2vw,0.75rem)] text-[clamp(0.8125rem,2.5vw,0.875rem)] font-bold text-encre transition hover:text-corail sm:rounded-lg sm:border sm:border-encre/70 sm:px-[clamp(0.75rem,2vw,0.875rem)] sm:py-[clamp(0.375rem,1.25vw,0.5rem)] sm:text-[clamp(0.875rem,2.75vw,0.9375rem)] sm:hover:bg-encre sm:hover:text-papier';
  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${scrolled ? 'bg-papier/90 shadow-[0_1px_0_rgba(35,32,28,0.08),0_16px_40px_rgba(35,32,28,0.08)] backdrop-blur-md' : 'bg-transparent'}`}>
      <div className="mx-auto flex h-[clamp(4rem,10vw,4.5rem)] max-w-6xl items-center justify-between gap-[clamp(0.5rem,2vw,0.75rem)] px-[clamp(1rem,4vw,2rem)]">
        <a href="/" className="flex shrink-0 items-center gap-2 whitespace-nowrap font-display text-[clamp(1.125rem,3.5vw,1.25rem)] font-black tracking-tight sm:gap-2.5 sm:text-[clamp(1.125rem,3.5vw,1.375rem)]">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-encre text-papier shadow-md sm:h-9 sm:w-9" aria-hidden="true">
            <span className="font-display text-[clamp(0.75rem,2.5vw,0.8125rem)] font-black italic text-or">i</span>
          </span>
          Invite<span className="-ml-1 italic text-corail sm:-ml-1.5">Me</span>
        </a>
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Navigation principale">
          <a className={link} href="#accueil">Accueil</a>
          <a className={link} href="#comment-ca-marche">Comment ça marche</a>
          <a className={link} href="#themes">Thèmes</a>
          <a className={link} href="#tarifs">Tarifs</a>
        </nav>
        <div className="flex shrink-0 items-center gap-[clamp(0.375rem,1.5vw,0.5rem)]">
          {loggedIn ? (
            <button onClick={onDashboard} className={loginCls}>
              <span className="sm:hidden">Mon espace</span>
              <span className="hidden sm:inline">Mon tableau de bord</span>
            </button>
          ) : (
            <button onClick={onLogin} className={loginCls}>
              <span className="sm:hidden">Connexion</span>
              <span className="hidden sm:inline">Se connecter</span>
            </button>
          )}
          <button onClick={onCreate} className="group inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-lg bg-encre px-[clamp(0.75rem,2vw,0.875rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] text-[clamp(0.8125rem,2.5vw,0.875rem)] font-bold text-papier shadow-md transition hover:bg-corail">
            <span className="sm:hidden">Créer</span>
            <span className="hidden sm:inline">Créer mon invitation</span>
            <span className="ml-1 inline-block transition-transform group-hover:translate-x-0.5" aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default function Landing({ go, loggedIn, onLogout }) {
  const [prices, setPrices] = useState(null);
  const [previewTheme, setPreviewTheme] = useState(null);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    api.getConfig()
      .then((c) => { setPrices(c.prices); setDemoMode(!!c.demo); })
      .catch(() => setPrices(Object.fromEntries(PLANS.map((p) => [p.id, p.defaultPrice]))));
  }, []);

  const goCreate = (themeId) => {
    if (themeId) sessionSet('inviteme_preset_theme', themeId);
    go('/creer');
  };

  // Modale d'aperçu : Échap pour fermer, focus initial sur « Fermer »,
  // restitution du focus au déclencheur à la fermeture (WCAG 2.1.2 / 2.4.3).
  const closeRef = useRef(null);
  const lastTriggerRef = useRef(null);
  useEffect(() => {
    if (!previewTheme) return;
    lastTriggerRef.current = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') setPreviewTheme(null); };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      lastTriggerRef.current?.focus?.();
    };
  }, [previewTheme]);

  return (
    <div className="overflow-x-clip bg-papier text-encre antialiased">
      <SiteHeader
        loggedIn={loggedIn}
        onLogin={() => go('/connexion')}
        onCreate={() => goCreate()}
        onDashboard={() => go('/app')}
      />

      {loggedIn && <OrganizerRail go={go} onLogout={onLogout} />}

      {/* ── Hero centré (composition unique, échelle fluide) ── */}
      <section id="accueil" className="relative overflow-hidden pt-[clamp(4.55rem,10.94vw,7rem)] sm:pt-[clamp(6.5rem,15.62vw,10rem)]">
        {/* Halos chauds centrés + mot « Fête » en filigrane derrière le titre */}
        <div className="pointer-events-none absolute left-1/2 top-[-10rem] h-[26rem] w-[min(92vw,36rem)] -translate-x-1/2 rounded-full opacity-70" style={{ background: 'radial-gradient(circle, rgba(201,162,39,0.30) 0%, rgba(201,162,39,0) 65%)' }} aria-hidden="true" />
        <div className="pointer-events-none absolute -left-24 top-[clamp(11.7rem,28.12vw,18rem)] h-[clamp(13rem,31.25vw,20rem)] w-[clamp(13rem,31.25vw,20rem)] rounded-full opacity-60" style={{ background: 'radial-gradient(circle, rgba(228,87,46,0.16) 0%, rgba(228,87,46,0) 65%)' }} aria-hidden="true" />
        <div className="texte-contour pointer-events-none absolute inset-x-0 top-[clamp(2.6rem,6.25vw,4rem)] select-none whitespace-nowrap text-center font-display text-[clamp(6.5rem,24vw,19rem)] font-black leading-none text-transparent sm:top-[clamp(3.9rem,9.38vw,6rem)]" aria-hidden="true">Fête</div>

        {/* Contenu du hero : toujours entre 70 % et 90 % du conteneur parent */}
        <div className="relative mx-auto w-[clamp(70%,85%,90%)] px-[clamp(0.8125rem,3vw,1.5rem)] text-center">
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="inline-flex max-w-full items-center gap-[clamp(0.4062rem,0.98vw,0.625rem)] rounded-full border border-or/60 bg-creme/80 px-[clamp(0.65rem,1.56vw,1rem)] py-[clamp(0.2438rem,0.59vw,0.375rem)] text-[clamp(0.75rem,2.5vw,0.8125rem)] font-black uppercase tracking-[0.2em] text-encre-soft sm:text-[clamp(0.75rem,2.5vw,0.8125rem)] sm:tracking-[0.24em]">
            <span className="h-[clamp(0.2438rem,0.59vw,0.375rem)] w-[clamp(0.2438rem,0.59vw,0.375rem)] shrink-0 rounded-full bg-sarcelle animate-clignote" aria-hidden="true" />
            <span className="whitespace-nowrap">Anniversaire · Mariage · Noël</span>
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-[clamp(0.8125rem,1.95vw,1.25rem)] font-display text-[clamp(2.5rem,10.5vw,4.75rem)] font-black leading-[1.04] tracking-tight sm:mt-[clamp(0.975rem,2.34vw,1.5rem)]"
          >
            Une invitation qui <em className="font-light italic text-corail">s’ouvre</em> comme une fête.
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.18, ease: [0.22, 1, 0.36, 1] }} className="mx-auto mt-[clamp(0.8125rem,1.95vw,1.25rem)] max-w-[clamp(18rem,92vw,36rem)] text-[clamp(0.75rem,2.5vw,1rem)] leading-relaxed text-encre-soft sm:mt-[clamp(0.975rem,2.34vw,1.5rem)] sm:text-[clamp(0.75rem,2.75vw,1.125rem)]">
            Choisissez un thème animé, écrivez votre message, voyez l’aperçu gratuit avec vos propres
            informations, payez une seule fois — puis partagez le lien. Vos invités confirment leur
            présence en un geste. <span className="font-bold text-encre">Sans abonnement, dès 1 000 FCFA.</span>
          </motion.p>
          {/* Les deux boutons restent sur la même ligne à toutes les largeurs :
              chaque bouton grandit de façon fluide (base clamp(10rem, 42vw, 20rem)),
              le retour à la ligne n'a lieu qu'en dessous d'environ 300 px. */}
          <motion.div initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.28, ease: [0.22, 1, 0.36, 1] }} className="mx-auto mt-[clamp(2rem,6vw,2.25rem)] flex flex-row flex-wrap items-stretch justify-center gap-[clamp(0.75rem,2.5vw,1rem)]">
            <button onClick={() => goCreate()} className="group inline-flex min-h-[clamp(3rem,7vw,3.375rem)] [flex:1_1_clamp(10rem,42vw,20rem)] items-center justify-center rounded-xl bg-encre px-[clamp(1.125rem,3vw,1.5rem)] text-[clamp(0.9375rem,3vw,1rem)] font-bold text-papier shadow-[0_16px_36px_rgba(35,32,28,0.28)] transition hover:bg-corail">
              Créer mon invitation <span className="ml-[clamp(0.1625rem,0.39vw,0.25rem)] inline-block transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
            </button>
            <a href="#themes" className="inline-flex min-h-[clamp(3rem,7vw,3.375rem)] [flex:1_1_clamp(10rem,42vw,20rem)] items-center justify-center rounded-xl border border-encre/25 bg-creme/70 px-[clamp(1.125rem,3vw,1.5rem)] text-[clamp(0.9375rem,3vw,1rem)] font-bold backdrop-blur transition hover:border-encre hover:bg-encre hover:text-papier">
              Découvrir les thèmes
            </a>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.7 }} className="mt-[clamp(0.975rem,2.34vw,1.5rem)] flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[clamp(0.75rem,2.5vw,0.875rem)] font-semibold text-encre-soft sm:mt-[clamp(1.1375rem,2.73vw,1.75rem)]">
            <span className="flex items-center gap-[clamp(0.2438rem,0.59vw,0.375rem)]"><span className="text-or" aria-hidden="true">✦</span> Aperçu gratuit, sans inscription</span>
            <span className="flex items-center gap-[clamp(0.2438rem,0.59vw,0.375rem)]"><span className="text-or" aria-hidden="true">✦</span> Mobile Money ou carte via SasPay</span>
            <span className="flex items-center gap-[clamp(0.2438rem,0.59vw,0.375rem)]"><span className="text-or" aria-hidden="true">✦</span> Confirmations en temps réel</span>
          </motion.div>
        </div>

        {/* Carte d'invitation 3D CSS, centrée sous le texte */}
        <div className="relative mx-auto mt-[clamp(1.95rem,4.69vw,3rem)] w-full max-w-[420px] px-[clamp(0.65rem,1.56vw,1rem)] sm:mt-[clamp(2.6rem,6.25vw,4rem)] sm:px-[clamp(0.975rem,2.34vw,1.5rem)]">
          <HeroInvitationCard />
          <div className="absolute -top-3.5 right-[clamp(0.975rem,2.34vw,1.5rem)] rotate-2 rounded-full bg-sarcelle px-[clamp(0.4875rem,1.17vw,0.75rem)] py-[clamp(0.2438rem,0.59vw,0.375rem)] text-[clamp(0.75rem,2.5vw,0.8125rem)] font-black text-white shadow-lg sm:-top-4 sm:right-[clamp(1.3rem,3.12vw,2rem)] sm:px-[clamp(0.5687rem,1.37vw,0.875rem)] sm:text-[clamp(0.75rem,2.5vw,0.8125rem)]" aria-hidden="true">
            Paiement confirmé ✓
          </div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.6 }} className="absolute -bottom-6 left-[clamp(0.975rem,2.34vw,1.5rem)] max-w-[80%] animate-flotte rounded-2xl border border-ligne bg-creme/95 px-[clamp(0.5687rem,1.37vw,0.875rem)] py-[clamp(0.4062rem,0.98vw,0.625rem)] shadow-xl backdrop-blur sm:left-[clamp(1.3rem,3.12vw,2rem)] sm:px-[clamp(0.65rem,1.56vw,1rem)] sm:py-[clamp(0.4875rem,1.17vw,0.75rem)]" aria-hidden="true">
            <p className="text-[clamp(0.75rem,2.5vw,0.8125rem)] font-black uppercase tracking-[0.16em] text-encre-soft sm:text-[clamp(0.75rem,2.5vw,0.8125rem)]">Awa ouvre son invitation</p>
            <p className="mt-[clamp(0.0813rem,0.2vw,0.125rem)] font-display text-[clamp(0.75rem,2.5vw,0.875rem)] font-bold sm:text-[clamp(0.75rem,2.5vw,0.9375rem)]">« 24 invités ont déjà confirmé »</p>
          </motion.div>
        </div>

        {/* Petite bannière défilante : deux copies identiques = boucle sans couture */}
        <div className="relative mt-[clamp(2.6rem,6.25vw,4rem)] overflow-hidden border-y border-or/40 bg-encre py-[clamp(0.4875rem,1.17vw,0.75rem)] text-papier sm:mt-[clamp(3.9rem,9.38vw,6rem)] sm:py-[clamp(0.5687rem,1.37vw,0.875rem)]" aria-hidden="true">
          <div className="flex w-max animate-marquee whitespace-nowrap font-display text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold uppercase tracking-[0.22em] sm:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:tracking-[0.28em]">
            {[0, 1].map((k) => (
              <span key={k} className="flex shrink-0 items-center">
                {MARQUEE_ITEMS.map((t) => (
                  <span key={t} className="flex items-center">{t}<span className="mx-[clamp(0.975rem,2.34vw,1.5rem)] text-or sm:mx-[clamp(1.3rem,3.12vw,2rem)]">✦</span></span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Comment ça marche : titre centré, séparateurs fins sur mobile ── */}
      <section id="comment-ca-marche" className="mx-auto w-[clamp(70%,92vw,72rem)] scroll-mt-[clamp(5rem,10vw,6rem)] px-[clamp(1rem,4vw,2rem)] py-[clamp(4rem,10vw,6rem)]">
        <SectionLabel index="01" title="Comment ça marche" />
        <Reveal delay={0.05}>
          <h2 className="mx-auto mt-[clamp(1.25rem,4vw,1.5rem)] w-[clamp(70%,85%,90%)] text-center font-display text-[clamp(2rem,7.5vw,3.4rem)] font-black leading-[1.08]">
            Trois gestes, <em className="font-light italic text-corail">une belle fête</em> annoncée.
          </h2>
        </Reveal>
        {/* Grille de 3 à partir de md. En dessous : carrousel horizontal
            scroll-snap (une étape par position, snap-center) — hauteur
            égale garantie par items-stretch + h-full (carte et Reveal). */}
        <div className="-mx-[clamp(1rem,4vw,2rem)] mt-[clamp(2.5rem,7vw,3.5rem)] flex items-stretch snap-x snap-mandatory gap-[clamp(1.25rem,3vw,1.5rem)] overflow-x-auto px-[clamp(1rem,4vw,2rem)] pb-[clamp(0.75rem,2vw,1rem)] sans-scrollbar md:mx-0 md:grid md:auto-rows-fr md:grid-cols-3 md:gap-[clamp(1.5rem,4vw,2.5rem)] md:overflow-visible md:px-0 md:pb-0">
          {[
            { n: 'I', title: 'Choisissez votre fête et votre thème', text: 'Anniversaire, mariage ou Noël — puis l’un des trois univers de la catégorie. Touchez un thème pour voir un aperçu animé, exactement comme le verront vos invités.' },
            { n: 'II', title: 'Remplissez vos informations', text: 'Le nom de la personne fêtée, votre message, la date, l’heure, le lieu — et sa photo selon votre tarif. L’aperçu gratuit montre votre vraie invitation, sans créer de compte.' },
            { n: 'III', title: 'Payez et partagez', text: 'Mobile Money ou carte, via SasPay. Dès la confirmation, votre lien devient actif : envoyez-le à vos invités et suivez les présences en direct, dans votre tableau de bord.' },
          ].map((s, i) => (
            <Reveal key={s.n} delay={i * 0.12} className="h-full min-h-0 w-[82%] shrink-0 snap-center sm:w-[62%] md:w-auto">
              <article className="group h-full min-h-[clamp(16rem,40vh,18.5rem)] w-full px-[clamp(0.25rem,2vw,0.5rem)] py-[clamp(1rem,3vw,1.5rem)] text-center md:min-h-0 md:px-[clamp(1rem,3vw,1.5rem)] md:py-[clamp(0.5rem,2vw,1rem)] md:text-left md:first:pl-0 md:last:pr-0">
                <p className="font-display text-[clamp(2.25rem,7vw,3rem)] font-light italic leading-none text-[#8a6d1d] transition-colors group-hover:text-corail" aria-hidden="true">{s.n}</p>
                <h3 className="mt-[clamp(0.75rem,2.5vw,1rem)] font-display text-[clamp(1.25rem,3.5vw,1.55rem)] font-bold leading-snug">{s.title}</h3>
                <p className="mx-auto mt-[clamp(0.625rem,2vw,0.75rem)] w-[clamp(70%,85%,90%)] text-[clamp(0.9375rem,2.75vw,1rem)] leading-relaxed text-encre-soft md:mx-0 md:w-auto md:max-w-[clamp(18rem,30vw,28rem)]">{s.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Thèmes : nuit profonde, cartes adaptées au tactile ── */}
      <section id="themes" className="relative scroll-mt-20 overflow-hidden bg-encre py-16 text-papier sm:scroll-mt-24 sm:py-24 lg:py-28">
        <div className="pointer-events-none absolute left-1/2 top-0 h-96 w-[min(160vw,60rem)] -translate-x-1/2 rounded-full opacity-25" style={{ background: 'radial-gradient(ellipse, rgba(201,162,39,0.35) 0%, rgba(201,162,39,0) 65%)' }} aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionLabel index="02" title="Les thèmes" dark />
          <Reveal delay={0.05}>
            <div className="mt-5 text-center sm:mt-6">
              <h2 className="mx-auto max-w-2xl font-display text-[clamp(2rem,7.5vw,3.4rem)] font-black leading-[1.08]">
                Neuf univers, <em className="font-light italic text-or">zéro copier-coller</em>.
              </h2>
              <p className="mx-auto mt-[clamp(1rem,3vw,1.25rem)] w-[clamp(70%,85%,90%)] text-[clamp(0.9375rem,2.75vw,1rem)] leading-relaxed text-papier/65">
                Chaque thème a son image de fond créée pour InviteMe, sa police, sa palette et son mouvement.
                Touchez un thème pour voir l’aperçu animé.
              </p>
            </div>
          </Reveal>

          {CATEGORIES.map((cat, catIdx) => (
            <div key={cat.id} className="mt-12 sm:mt-14">
              <Reveal>
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-white/12 pb-3.5">
                  <span className="font-display text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold italic text-or">{String(catIdx + 1).padStart(2, '0')}</span>
                  <h3 className="font-display text-[clamp(1.35rem,4vw,1.8rem)] font-bold leading-tight">{cat.name}</h3>
                  <span className="hidden font-display text-[clamp(0.9375rem,2.75vw,1rem)] italic text-papier/50 md:inline">{cat.tagline}</span>
                  <span className="ml-auto shrink-0 text-or" aria-hidden="true">{cat.glyph}</span>
                </div>
              </Reveal>
              <div className="-mx-4 mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sans-scrollbar sm:mx-0 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
                {THEMES.filter((t) => t.category === cat.id).map((t, i) => (
                  <Reveal key={t.id} delay={i * 0.1} className="w-[82%] shrink-0 snap-center sm:w-auto">
                    <button
                      onClick={() => setPreviewTheme(t.id)}
                      className="group relative block aspect-[3/4] w-full overflow-hidden rounded-[20px] text-left shadow-[0_24px_50px_rgba(0,0,0,0.45)] ring-1 ring-white/15 transition focus:outline-none focus:ring-2 focus:ring-or sm:aspect-[3/4] sm:rounded-[24px] lg:aspect-[4/5]"
                      aria-label={`Voir l’aperçu du thème ${t.name}`}
                    >
                      <img src={t.image} alt={t.imageAlt} width="1280" height="720" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition duration-[900ms] ease-out group-hover:scale-[1.06]" />
                      <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" aria-hidden="true" />
                      <span className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                        <span className="block font-display text-[clamp(1.25rem,4vw,1.4rem)] font-bold leading-tight text-white sm:text-[1.65rem]" style={{ fontFamily: t.fonts.display }}>{t.name}</span>
                        <span className="mt-1 block max-w-[92%] text-[clamp(0.8125rem,2.5vw,0.875rem)] leading-snug text-white/75">{t.tagline}</span>
                        {/* Visible au tactile ; révélée au survol seulement en pointeur fin (lg) */}
                        <span className="mt-3 inline-flex min-h-[clamp(2.75rem,6vw,2.5rem)] items-center gap-1.5 rounded-lg bg-white/95 px-[clamp(0.75rem,2vw,0.875rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] text-[clamp(0.75rem,2.5vw,0.8125rem)] font-black text-encre shadow-lg transition duration-300 lg:translate-y-1 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-visible:translate-y-0 lg:group-focus-visible:opacity-100">
                          Voir l’aperçu <span aria-hidden="true">→</span>
                        </span>
                      </span>
                    </button>
                  </Reveal>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Tarifs : épuré, une seule carte mise en avant ── */}
      {/* Conteneur tarifs resserré : 88 vw borné à 64 rem (80 % d'un écran
          1280 px) — les cartes sont donc plus étroites que sur max-w-6xl. */}
      <section id="tarifs" className="mx-auto w-[clamp(70%,88vw,64rem)] scroll-mt-[clamp(5rem,10vw,6rem)] px-[clamp(1rem,4vw,2rem)] py-[clamp(4rem,10vw,6rem)]">
        <SectionLabel index="03" title="Tarifs" />
        <Reveal delay={0.05}>
          <div className="mt-[clamp(0.8125rem,1.95vw,1.25rem)] text-center sm:mt-[clamp(0.975rem,2.34vw,1.5rem)]">
            <h2 className="mx-auto max-w-[clamp(18rem,92vw,42rem)] font-display text-[clamp(2rem,7.5vw,3.4rem)] font-black leading-[1.08]">
              Un paiement par invitation, <em className="font-light italic text-corail">pas d’abonnement</em>.
            </h2>
            <p className="mx-auto mt-[clamp(0.65rem,1.56vw,1rem)] max-w-[clamp(18rem,92vw,36rem)] text-[clamp(0.75rem,2.5vw,0.9375rem)] leading-relaxed text-encre-soft">
              Votre invitation reste en ligne jusqu’à la fin de la fête, encore 7 jours, puis tout est
              supprimé automatiquement. Aucun frais caché, aucune reconduction.
            </p>
          </div>
        </Reveal>

        {/* gap-[clamp(1.3rem,3.12vw,2rem)] sur mobile : la pastille « Le plus choisi » ne touche jamais la carte précédente */}
        {/* items-stretch (carrousel mobile ET grille lg) : toutes les cartes
            ont exactement la même hauteur, quel que soit le contenu. Le
            bouton, en mt-auto, reste collé au bas de chaque carte. */}
        <div className="-mx-[clamp(1rem,4vw,2rem)] mt-[clamp(3rem,8vw,4rem)] flex items-stretch snap-x snap-mandatory gap-[clamp(1.25rem,3vw,1.25rem)] overflow-x-auto px-[clamp(1rem,4vw,2rem)] pb-[clamp(1rem,3vw,1.25rem)] pt-[clamp(1.25rem,3vw,1.25rem)] sans-scrollbar sm:mx-0 sm:mt-[clamp(3.5rem,8vw,4rem)] sm:px-0 lg:grid lg:auto-rows-fr lg:grid-cols-3 lg:items-stretch lg:gap-[clamp(1.25rem,3vw,1.25rem)] lg:overflow-visible lg:pb-0 lg:pt-0">
          {PLANS.map((plan, i) => (
            <Reveal key={plan.id} delay={i * 0.12} className="h-full min-h-0 w-[78%] shrink-0 snap-center self-stretch sm:w-[60%] lg:w-auto">
              <PlanCard plan={plan} prices={prices} goCreate={goCreate} />
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-[clamp(1.625rem,3.91vw,2.5rem)]">
          <div className="flex flex-col items-center gap-[clamp(0.325rem,0.78vw,0.5rem)] text-center text-[clamp(0.75rem,2.5vw,0.875rem)] leading-relaxed text-encre-soft sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-8">
            <span>Paiement par <strong className="text-encre">Mobile Money</strong> ou <strong className="text-encre">carte bancaire</strong>, via SasPay</span>
            <span aria-hidden="true" className="hidden text-or sm:inline">✦</span>
            <span>La musique arrive bientôt dans le tarif Complet — nous réglons les droits d’auteur.</span>
          </div>
        </Reveal>
      </section>

      {/* ── Appel final ── */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[24px] bg-encre px-5 py-12 text-center text-papier shadow-[0_40px_90px_rgba(35,32,28,0.35)] sm:rounded-[32px] sm:px-12 sm:py-20">
            <div className="pointer-events-none absolute inset-0 opacity-[0.13]" style={{ backgroundImage: 'radial-gradient(rgba(201,162,39,0.9) 1.2px, transparent 1.2px)', backgroundSize: '26px 26px' }} aria-hidden="true" />
            <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[min(120vw,36rem)] -translate-x-1/2 rounded-full opacity-30" style={{ background: 'radial-gradient(ellipse, rgba(201,162,39,0.5) 0%, rgba(201,162,39,0) 65%)' }} aria-hidden="true" />
            <p className="relative font-display text-[clamp(0.875rem,2.75vw,0.9375rem)] italic text-or">À vos invités de découvrir…</p>
            <h2 className="relative mx-auto mt-4 max-w-2xl font-display text-[clamp(1.9rem,7.5vw,3.2rem)] font-black leading-[1.1]">
              Votre fête mérite <em className="font-light italic text-or">une belle invitation</em>.
            </h2>
            <p className="relative mx-auto mt-5 max-w-xl leading-relaxed text-papier/70">
              L’aperçu est gratuit et sans inscription. Vous ne payez que si le résultat vous plaît.
            </p>
            <button onClick={() => goCreate()} className="group relative mt-9 inline-flex min-h-[54px] w-full items-center justify-center rounded-xl bg-corail px-[clamp(1.25rem,3.5vw,1.75rem)] text-[clamp(0.9375rem,2.75vw,1rem)] font-black text-white shadow-[0_20px_45px_rgba(228,87,46,0.45)] transition hover:bg-corail-dark sm:w-auto">
              Créer mon invitation <span className="ml-1 inline-block transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
            </button>
          </div>
        </Reveal>
      </section>

      {/* ── Pied de page (style Upwork) : fond clair, grille de colonnes
          de liens, réseaux sociaux, puis barre inférieure de copyright. ── */}
      <footer id="confidentialite" className="relative scroll-mt-[clamp(5rem,10vw,6rem)] border-t border-ligne bg-creme text-encre">
        <div className="mx-auto w-[clamp(70%,92vw,72rem)] px-[clamp(1rem,4vw,2rem)] py-[clamp(3rem,8vw,4.5rem)]">
          <div className="grid gap-[clamp(2.5rem,6vw,4rem)] sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.15fr]">
            {/* Colonne marque */}
            <div>
              <p className="font-display text-[clamp(1.5rem,4vw,1.75rem)] font-black leading-none">
                Invite<span className="italic text-corail">Me</span>
              </p>
              <p className="mt-[clamp(1rem,3vw,1.25rem)] max-w-[clamp(16rem,80vw,22rem)] text-[clamp(0.875rem,2.75vw,0.9375rem)] leading-relaxed text-encre-soft">
                Des invitations en ligne pour anniversaires, mariages et Noël,
                payées par invitation. Lancé au Sénégal, ouvert au monde entier.
              </p>
              <div className="mt-[clamp(1.25rem,4vw,1.75rem)] flex items-center gap-[clamp(0.625rem,2vw,0.75rem)]">
                {[
                  { label: 'InviteMe sur X', href: 'https://x.com/', glyph: '𝕏' },
                  { label: 'InviteMe sur Facebook', href: 'https://www.facebook.com/', glyph: 'f' },
                  { label: 'InviteMe sur LinkedIn', href: 'https://www.linkedin.com/', glyph: 'in' },
                  { label: 'InviteMe sur Instagram', href: 'https://www.instagram.com/', glyph: '◎' },
                ].map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label}
                    className="inline-grid h-[clamp(2.25rem,5vw,2.5rem)] w-[clamp(2.25rem,5vw,2.5rem)] place-items-center rounded-full border border-encre/20 bg-white text-[clamp(0.875rem,2.5vw,1rem)] font-black text-encre transition hover:border-encre hover:bg-encre hover:text-papier">
                    {s.glyph}
                  </a>
                ))}
              </div>
              {demoMode && (
                <p className="mt-[clamp(1rem,3vw,1.25rem)] inline-block rounded-full bg-or px-[clamp(0.75rem,2.5vw,0.75rem)] py-[clamp(0.375rem,1.5vw,0.5rem)] text-[clamp(0.75rem,2.5vw,0.8125rem)] font-black text-encre">
                  Aperçu démo — données locales
                </p>
              )}
            </div>

            {/* Colonnes de liens */}
            <nav aria-label="Explorer">
              <h3 className="font-display text-[clamp(1rem,3vw,1.125rem)] font-bold">Explorer</h3>
              <ul className="mt-[clamp(1rem,3vw,1.25rem)] space-y-[clamp(0.625rem,2vw,0.75rem)]">
                {[
                  ['#accueil', 'Accueil'],
                  ['#comment-ca-marche', 'Comment ça marche'],
                  ['#themes', 'Thèmes'],
                  ['#tarifs', 'Tarifs'],
                ].map(([href, label]) => (
                  <li key={href}>
                    <a href={href} className="text-[clamp(0.875rem,2.75vw,0.9375rem)] text-encre-soft transition hover:text-corail">{label}</a>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Compte">
              <h3 className="font-display text-[clamp(1rem,3vw,1.125rem)] font-bold">Compte</h3>
              <ul className="mt-[clamp(1rem,3vw,1.25rem)] space-y-[clamp(0.625rem,2vw,0.75rem)]">
                <li><button onClick={() => goCreate()} className="text-[clamp(0.875rem,2.75vw,0.9375rem)] text-encre-soft transition hover:text-corail">Créer mon invitation</button></li>
                {loggedIn ? (
                  <>
                    <li><button onClick={() => go('/app')} className="text-[clamp(0.875rem,2.75vw,0.9375rem)] text-encre-soft transition hover:text-corail">Mon tableau de bord</button></li>
                    <li><button onClick={onLogout} className="text-[clamp(0.875rem,2.75vw,0.9375rem)] text-encre-soft transition hover:text-corail">Se déconnecter</button></li>
                  </>
                ) : (
                  <li><button onClick={() => go('/connexion')} className="text-[clamp(0.875rem,2.75vw,0.9375rem)] text-encre-soft transition hover:text-corail">Se connecter</button></li>
                )}
              </ul>
            </nav>
            <div>
              <h3 className="font-display text-[clamp(1rem,3vw,1.125rem)] font-bold">Vos données, en toute clarté</h3>
              <p className="mt-[clamp(1rem,3vw,1.25rem)] max-w-[clamp(16rem,80vw,22rem)] text-[clamp(0.875rem,2.75vw,0.9375rem)] leading-relaxed text-encre-soft">
                InviteMe ne collecte que ce qui sert à votre invitation. Nous ne vendons
                jamais vos données, et nous ne demandons jamais le numéro de téléphone
                des invités. Après la fête (+ 7 jours maximum), tout est supprimé
                automatiquement.
              </p>
              <nav className="mt-[clamp(1.25rem,4vw,1.75rem)] flex flex-col items-start gap-[clamp(0.625rem,2vw,0.75rem)]" aria-label="Pages légales">
                <button onClick={() => go('/confidentialite')} className="text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold text-[#8a6d1d] underline decoration-[#8a6d1d]/40 underline-offset-4 transition hover:text-encre">Politique de confidentialité</button>
                <button onClick={() => go('/mentions-legales')} className="text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold text-[#8a6d1d] underline decoration-[#8a6d1d]/40 underline-offset-4 transition hover:text-encre">Mentions légales</button>
                <button onClick={() => go('/conditions')} className="text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold text-[#8a6d1d] underline decoration-[#8a6d1d]/40 underline-offset-4 transition hover:text-encre">Conditions d’utilisation</button>
              </nav>
              <p className="mt-[clamp(1.25rem,4vw,1.75rem)] max-w-[clamp(16rem,80vw,22rem)] text-[clamp(0.75rem,2.5vw,0.8125rem)] leading-relaxed text-encre-soft/80">
                Textes complets en langage simple, conformes à la loi sénégalaise
                n° 2008-12 sur les données personnelles. Vérification juridique
                complète en cours avant le lancement public.
              </p>
            </div>
          </div>
        </div>
        {/* Barre inférieure façon Upwork : copyright à gauche, liens légaux à droite */}
        <div className="border-t border-encre/10">
          <div className="mx-auto flex w-[clamp(70%,92vw,72rem)] flex-col items-center gap-[clamp(0.5rem,2vw,0.75rem)] px-[clamp(1rem,4vw,2rem)] py-[clamp(1rem,3vw,1.25rem)] text-center sm:flex-row sm:justify-between sm:text-left">
            <p className="text-[clamp(0.75rem,2.5vw,0.8125rem)] leading-relaxed text-encre-soft">
              © {new Date().getFullYear()} InviteMe — inviteme.cc · Paiement sécurisé par SasPay
            </p>
            <nav className="flex flex-wrap items-center justify-center gap-x-[clamp(1rem,3vw,1.5rem)] gap-y-1 text-[clamp(0.75rem,2.5vw,0.8125rem)]" aria-label="Liens légaux du pied de page">
              <button onClick={() => go('/confidentialite')} className="text-encre-soft transition hover:text-corail">Confidentialité</button>
              <button onClick={() => go('/mentions-legales')} className="text-encre-soft transition hover:text-corail">Mentions légales</button>
              <button onClick={() => go('/conditions')} className="text-encre-soft transition hover:text-corail">Conditions</button>
            </nav>
          </div>
        </div>
      </footer>

      {/* ── Aperçu de thème ── */}
      <AnimatePresence>
        {previewTheme && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 overflow-y-auto bg-encre/85 px-3 py-4 backdrop-blur-sm sm:p-6"
            onClick={() => setPreviewTheme(null)}
            role="dialog" aria-modal="true" aria-label={`Aperçu du thème ${themeById(previewTheme).name}`}
          >
            <div className="mx-auto max-w-3xl" onClick={(e) => e.stopPropagation()}>
              <div className="mb-3 flex items-start justify-between gap-3 text-papier">
                <p className="min-w-0 font-display text-[clamp(1.125rem,3.5vw,1.25rem)] font-bold leading-snug sm:text-[clamp(1.25rem,4vw,1.4rem)]">
                  {themeById(previewTheme).name}
                  <span className="mt-0.5 block font-display text-[clamp(0.875rem,2.75vw,0.9375rem)] font-normal italic text-papier/70 sm:ml-3 sm:mt-0 sm:inline">aperçu avec un exemple — le vôtre aura vos infos</span>
                </p>
                <button ref={closeRef} onClick={() => setPreviewTheme(null)} className="inline-flex min-h-[44px] shrink-0 items-center rounded-lg bg-white px-[clamp(0.75rem,2vw,0.875rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold text-encre hover:bg-papier" aria-label="Fermer l’aperçu">Fermer ✕</button>
              </div>
              <div className="overflow-hidden rounded-[20px] shadow-2xl sm:rounded-[24px]">
                <InvitationHero data={{ themeId: previewTheme, ...(SAMPLES[previewTheme] || {}), photos: {} }} mini={false} />
              </div>
              <div className="mt-4 flex flex-col gap-3 text-papier sm:flex-row sm:items-center sm:justify-between">
                <p className="text-center font-display italic text-papier/70 sm:text-left">{themeById(previewTheme).tagline}</p>
                <button onClick={() => { setPreviewTheme(null); goCreate(previewTheme); }} className="inline-flex min-h-[52px] w-full items-center justify-center rounded-xl bg-corail px-[clamp(1rem,3vw,1.375rem)] py-[clamp(0.625rem,2vw,0.75rem)] font-bold text-white hover:bg-corail-dark sm:w-auto">
                  Utiliser ce thème →
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
