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
import { useEffect, useState } from 'react';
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
          <img src="/themes/anniversaire-solaire.jpg" alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/10" aria-hidden="true" />
        </div>
        <div className="pointer-events-none absolute inset-3 rounded-[20px] border border-or/80 sm:inset-4" style={{ transform: 'translateZ(28px)' }} aria-hidden="true" />
        <div className="relative flex h-full flex-col items-center justify-center px-6 text-center text-white [transform-style:preserve-3d]">
          <p className="text-[11px] font-black uppercase tracking-[0.32em] text-or" style={{ transform: 'translateZ(45px)' }}>Vous êtes invité·e</p>
          <p className="mt-3 font-display text-[clamp(2rem,8vw,2.9rem)] font-black italic leading-[1.05] drop-shadow-lg" style={{ transform: 'translateZ(75px)' }}>Awa Diop</p>
          <p className="mt-2 font-display text-lg italic text-white/90" style={{ transform: 'translateZ(55px)' }}>Awa a 30 ans !</p>
          <div className="my-4 h-px w-16 bg-or" style={{ transform: 'translateZ(40px)' }} aria-hidden="true" />
          <p className="text-sm font-bold" style={{ transform: 'translateZ(45px)' }}>Samedi 26 décembre · 20h00</p>
          <p className="mt-1 text-sm text-white/85" style={{ transform: 'translateZ(45px)' }}>Dakar, Almadies — chez Awa</p>
          <span className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-corail px-6 text-sm font-black text-white shadow-xl" style={{ transform: 'translateZ(65px)' }}>Confirmer ma présence</span>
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
  const rule = `h-px w-8 shrink-0 sm:w-14 ${dark ? 'bg-or/60' : 'bg-encre/20'}`;
  return (
    <Reveal>
      <div className={`flex items-center justify-center gap-3 sm:gap-4 ${dark ? 'text-papier' : 'text-encre'}`}>
        <span className={rule} aria-hidden="true" />
        <span className={`font-display text-sm font-black italic ${dark ? 'text-or' : 'text-corail'}`}>{index}</span>
        <span className="whitespace-nowrap text-[11px] font-black uppercase tracking-[0.24em]">{title}</span>
        <span className={rule} aria-hidden="true" />
      </div>
    </Reveal>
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
  const link = 'whitespace-nowrap text-[13px] font-bold uppercase tracking-[0.14em] text-encre/70 transition hover:text-encre';
  // Mobile (<sm) : bouton connexion en simple lien texte + libellés courts,
  // pour que logo + actions tiennent dès 320 px de large. Le libellé complet
  // et la bordure pill apparaissent à partir de sm.
  const loginCls = 'inline-flex min-h-[44px] items-center whitespace-nowrap px-2 text-[13px] font-bold text-encre transition hover:text-corail sm:min-h-0 sm:rounded-full sm:border sm:border-encre/70 sm:px-4 sm:py-2 sm:text-sm sm:hover:bg-encre sm:hover:text-papier';
  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${scrolled ? 'bg-papier/90 shadow-[0_1px_0_rgba(35,32,28,0.08),0_16px_40px_rgba(35,32,28,0.08)] backdrop-blur-md' : 'bg-transparent'}`}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:h-[72px] sm:gap-3 sm:px-6 lg:px-8">
        <a href="/" className="flex shrink-0 items-center gap-2 whitespace-nowrap font-display text-lg font-black tracking-tight sm:gap-2.5 sm:text-[22px]">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-encre text-papier shadow-md sm:h-9 sm:w-9" aria-hidden="true">
            <span className="font-display text-xs font-black italic text-or sm:text-[13px]">i</span>
          </span>
          Invite<span className="-ml-1 italic text-corail sm:-ml-1.5">Me</span>
        </a>
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Navigation principale">
          <a className={link} href="#accueil">Accueil</a>
          <a className={link} href="#comment-ca-marche">Comment ça marche</a>
          <a className={link} href="#themes">Thèmes</a>
          <a className={link} href="#tarifs">Tarifs</a>
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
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
          <button onClick={onCreate} className="group inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-full bg-encre px-3.5 py-2 text-[13px] font-bold text-papier shadow-md transition hover:bg-corail sm:min-h-0 sm:px-5 sm:text-sm">
            <span className="sm:hidden">Créer</span>
            <span className="hidden sm:inline">Créer mon invitation</span>
            <span className="ml-1 inline-block transition-transform group-hover:translate-x-0.5" aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default function Landing({ go, loggedIn }) {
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

  return (
    <div className="overflow-x-clip bg-papier text-encre antialiased">
      <SiteHeader
        loggedIn={loggedIn}
        onLogin={() => go('/connexion')}
        onCreate={() => goCreate()}
        onDashboard={() => go('/app')}
      />

      {/* ── Hero centré (composition unique, échelle fluide) ── */}
      <section id="accueil" className="relative overflow-hidden pt-28 sm:pt-40">
        {/* Halos chauds centrés + mot « Fête » en filigrane derrière le titre */}
        <div className="pointer-events-none absolute left-1/2 top-[-10rem] h-[26rem] w-[min(92vw,36rem)] -translate-x-1/2 rounded-full opacity-70" style={{ background: 'radial-gradient(circle, rgba(201,162,39,0.30) 0%, rgba(201,162,39,0) 65%)' }} aria-hidden="true" />
        <div className="pointer-events-none absolute -left-24 top-72 h-80 w-80 rounded-full opacity-60" style={{ background: 'radial-gradient(circle, rgba(228,87,46,0.16) 0%, rgba(228,87,46,0) 65%)' }} aria-hidden="true" />
        <div className="texte-contour pointer-events-none absolute inset-x-0 top-16 select-none whitespace-nowrap text-center font-display text-[clamp(6.5rem,24vw,19rem)] font-black leading-none text-transparent sm:top-24" aria-hidden="true">Fête</div>

        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-or/60 bg-creme/80 px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-encre-soft sm:text-[11px] sm:tracking-[0.24em]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sarcelle animate-clignote" aria-hidden="true" />
            <span className="whitespace-nowrap">Anniversaire · Mariage · Noël</span>
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-5 font-display text-[clamp(2.5rem,10.5vw,4.75rem)] font-black leading-[1.04] tracking-tight sm:mt-6"
          >
            Une invitation qui <em className="font-light italic text-corail">s’ouvre</em> comme une fête.
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.18, ease: [0.22, 1, 0.36, 1] }} className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-encre-soft sm:mt-6 sm:text-lg">
            Choisissez un thème animé, écrivez votre message, voyez l’aperçu gratuit avec vos propres
            informations, payez une seule fois — puis partagez le lien. Vos invités confirment leur
            présence en un geste. <span className="font-bold text-encre">Sans abonnement, dès 1 000 FCFA.</span>
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.28, ease: [0.22, 1, 0.36, 1] }} className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:mt-9 sm:max-w-none sm:flex-row sm:items-center sm:justify-center">
            <button onClick={() => goCreate()} className="group inline-flex min-h-[54px] w-full items-center justify-center rounded-full bg-encre px-8 text-base font-bold text-papier shadow-[0_16px_36px_rgba(35,32,28,0.28)] transition hover:bg-corail sm:w-auto">
              Créer mon invitation <span className="ml-1 inline-block transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
            </button>
            <a href="#themes" className="inline-flex min-h-[54px] w-full items-center justify-center rounded-full border border-encre/25 bg-creme/70 px-8 text-base font-bold backdrop-blur transition hover:border-encre hover:bg-encre hover:text-papier sm:w-auto">
              Découvrir les thèmes
            </a>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.7 }} className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[13px] font-semibold text-encre-soft sm:mt-7">
            <span className="flex items-center gap-1.5"><span className="text-or" aria-hidden="true">✦</span> Aperçu gratuit, sans inscription</span>
            <span className="flex items-center gap-1.5"><span className="text-or" aria-hidden="true">✦</span> Mobile Money ou carte via SasPay</span>
            <span className="flex items-center gap-1.5"><span className="text-or" aria-hidden="true">✦</span> Confirmations en temps réel</span>
          </motion.div>
        </div>

        {/* Carte d'invitation 3D CSS, centrée sous le texte */}
        <div className="relative mx-auto mt-12 w-full max-w-[420px] px-4 sm:mt-16 sm:px-6">
          <HeroInvitationCard />
          <div className="absolute -top-3.5 right-6 rotate-2 rounded-full bg-sarcelle px-3 py-1.5 text-[11px] font-black text-white shadow-lg sm:-top-4 sm:right-8 sm:px-3.5 sm:text-xs" aria-hidden="true">
            Paiement confirmé ✓
          </div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.6 }} className="absolute -bottom-6 left-6 max-w-[80%] animate-flotte rounded-2xl border border-ligne bg-creme/95 px-3.5 py-2.5 shadow-xl backdrop-blur sm:left-8 sm:px-4 sm:py-3" aria-hidden="true">
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-encre-soft sm:text-[11px]">Awa ouvre son invitation</p>
            <p className="mt-0.5 font-display text-sm font-bold sm:text-[15px]">« 24 invités ont déjà confirmé »</p>
          </motion.div>
        </div>

        {/* Petite bannière défilante : deux copies identiques = boucle sans couture */}
        <div className="relative mt-16 overflow-hidden border-y border-or/40 bg-encre py-3 text-papier sm:mt-24 sm:py-3.5" aria-hidden="true">
          <div className="flex w-max animate-marquee whitespace-nowrap font-display text-[11px] font-bold uppercase tracking-[0.22em] sm:text-[13px] sm:tracking-[0.28em]">
            {[0, 1].map((k) => (
              <span key={k} className="flex shrink-0 items-center">
                {MARQUEE_ITEMS.map((t) => (
                  <span key={t} className="flex items-center">{t}<span className="mx-6 text-or sm:mx-8">✦</span></span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Comment ça marche : titre centré, séparateurs fins sur mobile ── */}
      <section id="comment-ca-marche" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:scroll-mt-24 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
        <SectionLabel index="01" title="Comment ça marche" />
        <Reveal delay={0.05}>
          <h2 className="mx-auto mt-5 max-w-2xl text-center font-display text-[clamp(2rem,7.5vw,3.4rem)] font-black leading-[1.08] sm:mt-6">
            Trois gestes, <em className="font-light italic text-corail">une belle fête</em> annoncée.
          </h2>
        </Reveal>
        <div className="mt-12 grid divide-y divide-encre/12 border-y border-encre/12 sm:mt-14 md:grid-cols-3 md:divide-x md:divide-y-0">
          {[
            { n: 'I', title: 'Choisissez votre fête et votre thème', text: 'Anniversaire, mariage ou Noël — puis l’un des trois univers de la catégorie. Touchez un thème pour voir un aperçu animé, exactement comme le verront vos invités.' },
            { n: 'II', title: 'Remplissez vos informations', text: 'Le nom de la personne fêtée, votre message, la date, l’heure, le lieu — et sa photo selon votre tarif. L’aperçu gratuit montre votre vraie invitation, sans créer de compte.' },
            { n: 'III', title: 'Payez et partagez', text: 'Mobile Money ou carte, via SasPay. Dès la confirmation, votre lien devient actif : envoyez-le à vos invités et suivez les présences en direct, dans votre tableau de bord.' },
          ].map((s, i) => (
            <Reveal key={s.n} delay={i * 0.12} className="h-full">
              <article className="group h-full px-1 py-8 text-center sm:py-10 md:px-7 md:text-left md:first:pl-0 md:last:pr-0">
                <p className="font-display text-4xl font-light italic text-or transition-colors group-hover:text-corail sm:text-5xl" aria-hidden="true">{s.n}</p>
                <h3 className="mt-4 font-display text-[1.35rem] font-bold leading-snug sm:text-[1.55rem]">{s.title}</h3>
                <p className="mx-auto mt-3 max-w-md leading-relaxed text-encre-soft md:mx-0">{s.text}</p>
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
              <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-papier/65">
                Chaque thème a son image de fond créée pour InviteMe, sa police, sa palette et son mouvement.
                Touchez un thème pour voir l’aperçu animé.
              </p>
            </div>
          </Reveal>

          {CATEGORIES.map((cat, catIdx) => (
            <div key={cat.id} className="mt-12 sm:mt-14">
              <Reveal>
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-white/12 pb-3.5">
                  <span className="font-display text-sm font-bold italic text-or">{String(catIdx + 1).padStart(2, '0')}</span>
                  <h3 className="font-display text-[1.45rem] font-bold leading-tight sm:text-3xl">{cat.name}</h3>
                  <span className="hidden font-display text-base italic text-papier/50 md:inline">{cat.tagline}</span>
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
                      <img src={t.image} alt={t.imageAlt} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-[900ms] ease-out group-hover:scale-[1.06]" />
                      <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" aria-hidden="true" />
                      <span className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                        <span className="block font-display text-xl font-bold leading-tight text-white sm:text-[1.65rem]" style={{ fontFamily: t.fonts.display }}>{t.name}</span>
                        <span className="mt-1 block max-w-[92%] text-[13px] leading-snug text-white/75 sm:text-sm">{t.tagline}</span>
                        {/* Visible au tactile ; révélée au survol seulement en pointeur fin (lg) */}
                        <span className="mt-3 inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-black text-encre shadow-lg transition duration-300 lg:translate-y-1 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-visible:translate-y-0 lg:group-focus-visible:opacity-100">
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
      <section id="tarifs" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:scroll-mt-24 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
        <SectionLabel index="03" title="Tarifs" />
        <Reveal delay={0.05}>
          <div className="mt-5 text-center sm:mt-6">
            <h2 className="mx-auto max-w-2xl font-display text-[clamp(2rem,7.5vw,3.4rem)] font-black leading-[1.08]">
              Un paiement par invitation, <em className="font-light italic text-corail">pas d’abonnement</em>.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-encre-soft">
              Votre invitation reste en ligne jusqu’à la fin de la fête, encore 7 jours, puis tout est
              supprimé automatiquement. Aucun frais caché, aucune reconduction.
            </p>
          </div>
        </Reveal>

        {/* gap-8 sur mobile : la pastille « Le plus choisi » ne touche jamais la carte précédente */}
        <div className="-mx-4 mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 pt-5 sans-scrollbar sm:mx-0 sm:mt-16 sm:px-0 lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:pb-0 lg:pt-0">
          {PLANS.map((plan, i) => (
            <Reveal key={plan.id} delay={i * 0.12} className="h-full w-[86%] shrink-0 snap-center sm:w-[70%] lg:w-auto">
              {plan.highlight ? (
                <article className="relative h-full rounded-[24px] bg-gradient-to-b from-or via-[#e8cf8a] to-or p-[1.5px] shadow-[0_36px_70px_rgba(35,32,28,0.30)] sm:rounded-[28px] lg:-translate-y-4">
                  <div className="flex h-full flex-col rounded-[23px] bg-encre p-6 text-papier sm:rounded-[27px] sm:p-8">
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-corail px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-white shadow-lg">Le plus choisi</span>
                    <h3 className="font-display text-xl font-bold sm:text-[1.4rem]">{plan.name}</h3>
                    <p className="mt-1 font-display italic text-papier/60">{plan.tagline}</p>
                    <p className="mt-6 flex flex-wrap items-baseline gap-x-2 sm:mt-7">
                      <span className="font-display text-[clamp(2.3rem,9vw,3rem)] font-black leading-none tracking-tight">{formatFCFA(priceOf(plan, prices))}</span>
                      <span className="text-sm font-bold text-or">/ invitation</span>
                    </p>
                    <div className="my-6 h-px bg-gradient-to-r from-transparent via-or/70 to-transparent sm:my-7" aria-hidden="true" />
                    <ul className="flex-1 space-y-3 text-[15px]">
                      {plan.included.map((f) => (
                        <li key={f} className="flex gap-3"><span className="grid h-5 w-5 shrink-0 translate-y-0.5 place-items-center rounded-full bg-or text-[11px] font-black text-encre" aria-hidden="true">✓</span><span>{f}</span></li>
                      ))}
                      {plan.excluded.map((f) => (
                        <li key={f} className="flex gap-3 text-papier/45"><span className="translate-y-0.5 px-1" aria-hidden="true">—</span><span>{f}</span></li>
                      ))}
                    </ul>
                    <button onClick={() => goCreate()} className="mt-8 inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-papier px-6 font-bold text-encre transition hover:bg-or hover:text-encre">
                      Choisir {plan.name} →
                    </button>
                  </div>
                </article>
              ) : (
                <article className="flex h-full flex-col rounded-[24px] border border-encre/12 bg-creme p-6 transition hover:border-or/60 hover:shadow-[0_24px_50px_rgba(35,32,28,0.10)] sm:rounded-[28px] sm:p-8">
                  <h3 className="font-display text-xl font-bold sm:text-[1.4rem]">{plan.name}</h3>
                  <p className="mt-1 font-display italic text-encre-soft">{plan.tagline}</p>
                  <p className="mt-6 flex flex-wrap items-baseline gap-x-2 sm:mt-7">
                    <span className="font-display text-[clamp(2.3rem,9vw,3rem)] font-black leading-none tracking-tight text-encre">{formatFCFA(priceOf(plan, prices))}</span>
                    <span className="text-sm font-bold text-encre-soft">/ invitation</span>
                  </p>
                  <div className="my-6 h-px bg-encre/10 sm:my-7" aria-hidden="true" />
                  <ul className="flex-1 space-y-3 text-[15px] text-encre/85">
                    {plan.included.map((f) => (
                      <li key={f} className="flex gap-3"><span className="grid h-5 w-5 shrink-0 translate-y-0.5 place-items-center rounded-full bg-sarcelle/15 text-[11px] font-black text-sarcelle" aria-hidden="true">✓</span><span>{f}</span></li>
                    ))}
                    {plan.excluded.map((f) => (
                      <li key={f} className="flex gap-3 text-encre-soft/70"><span className="translate-y-0.5 px-1" aria-hidden="true">—</span><span>{f}</span></li>
                    ))}
                  </ul>
                  <button onClick={() => goCreate()} className="mt-8 inline-flex min-h-[52px] w-full items-center justify-center rounded-full border border-encre/70 px-6 font-bold transition hover:bg-encre hover:text-papier">
                    Choisir {plan.name}
                  </button>
                </article>
              )}
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-10">
          <div className="flex flex-col items-center gap-2 text-center text-sm leading-relaxed text-encre-soft sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-8">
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
            <p className="relative font-display text-sm italic text-or">À vos invités de découvrir…</p>
            <h2 className="relative mx-auto mt-4 max-w-2xl font-display text-[clamp(1.9rem,7.5vw,3.2rem)] font-black leading-[1.1]">
              Votre fête mérite <em className="font-light italic text-or">une belle invitation</em>.
            </h2>
            <p className="relative mx-auto mt-5 max-w-xl leading-relaxed text-papier/70">
              L’aperçu est gratuit et sans inscription. Vous ne payez que si le résultat vous plaît.
            </p>
            <button onClick={() => goCreate()} className="group relative mt-9 inline-flex min-h-[54px] w-full items-center justify-center rounded-full bg-corail px-9 text-base font-black text-white shadow-[0_20px_45px_rgba(228,87,46,0.45)] transition hover:bg-corail-dark sm:w-auto">
              Créer mon invitation <span className="ml-1 inline-block transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
            </button>
          </div>
        </Reveal>
      </section>

      {/* ── Pied de page ── */}
      <footer id="confidentialite" className="relative scroll-mt-20 overflow-hidden border-t border-or/30 bg-encre text-papier sm:scroll-mt-24">
        <div className="texte-contour-inverse pointer-events-none absolute inset-x-0 -bottom-4 select-none whitespace-nowrap text-center font-display text-[clamp(4rem,16vw,13rem)] font-black leading-none text-transparent sm:-bottom-8" aria-hidden="true">InviteMe</div>
        <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:px-8">
          <div className="text-center lg:text-left">
            <p className="font-display text-3xl font-black">Invite<span className="italic text-corail">Me</span></p>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-papier/65 lg:mx-0">
              Des invitations en ligne pour anniversaires, mariages et Noël, payées par invitation.
              Lancé au Sénégal, ouvert au monde entier.
            </p>
            <nav className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-2.5 text-[13px] font-bold uppercase tracking-[0.12em] lg:justify-start" aria-label="Pied de page">
              <a href="#accueil" className="text-papier/70 transition hover:text-or">Accueil</a>
              <a href="#comment-ca-marche" className="text-papier/70 transition hover:text-or">Comment ça marche</a>
              <a href="#themes" className="text-papier/70 transition hover:text-or">Thèmes</a>
              <a href="#tarifs" className="text-papier/70 transition hover:text-or">Tarifs</a>
              <button onClick={() => go('/connexion')} className="text-papier/70 transition hover:text-or">Se connecter</button>
            </nav>
            {demoMode && <p className="mt-5 inline-block rounded-full bg-or px-3 py-1 text-xs font-black text-encre">Aperçu démo — données locales</p>}
          </div>
          <div className="text-center lg:text-left">
            <h3 className="font-display text-xl font-bold">Vos données, en toute clarté</h3>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-papier/65 lg:mx-0">
              InviteMe ne collecte que ce qui sert à votre invitation. Nous ne vendons jamais vos données,
              et nous ne demandons jamais le numéro de téléphone des invités. Après la fête (+ 7 jours maximum),
              tout est supprimé automatiquement.
            </p>
            <nav className="mt-6 flex flex-col items-center gap-2.5 lg:items-start" aria-label="Pages légales">
              <button onClick={() => go('/confidentialite')} className="text-sm font-bold text-or underline decoration-or/40 underline-offset-4 transition hover:text-papier">Politique de confidentialité</button>
              <button onClick={() => go('/mentions-legales')} className="text-sm font-bold text-or underline decoration-or/40 underline-offset-4 transition hover:text-papier">Mentions légales</button>
              <button onClick={() => go('/conditions')} className="text-sm font-bold text-or underline decoration-or/40 underline-offset-4 transition hover:text-papier">Conditions d’utilisation</button>
            </nav>
            <p className="mx-auto mt-5 max-w-md text-xs leading-relaxed text-papier/45 lg:mx-0">
              Textes complets en langage simple, conformes à la loi sénégalaise n° 2008-12 sur les données
              personnelles. Vérification juridique complète en cours avant le lancement public.
            </p>
          </div>
        </div>
        <div className="relative border-t border-white/10 px-4 py-5 text-center text-xs leading-relaxed text-papier/45">
          © {new Date().getFullYear()} InviteMe — inviteme.cc · Paiement sécurisé par SasPay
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
                <p className="min-w-0 font-display text-lg font-bold leading-snug sm:text-xl">
                  {themeById(previewTheme).name}
                  <span className="mt-0.5 block font-display text-sm font-normal italic text-papier/70 sm:ml-3 sm:mt-0 sm:inline">aperçu avec un exemple — le vôtre aura vos infos</span>
                </p>
                <button onClick={() => setPreviewTheme(null)} className="inline-flex min-h-[44px] shrink-0 items-center rounded-full bg-white px-4 text-sm font-bold text-encre hover:bg-papier" aria-label="Fermer l’aperçu">Fermer ✕</button>
              </div>
              <div className="overflow-hidden rounded-[20px] shadow-2xl sm:rounded-[24px]">
                <InvitationHero data={{ themeId: previewTheme, ...(SAMPLES[previewTheme] || {}), photos: {} }} mini={false} />
              </div>
              <div className="mt-4 flex flex-col gap-3 text-papier sm:flex-row sm:items-center sm:justify-between">
                <p className="text-center font-display italic text-papier/70 sm:text-left">{themeById(previewTheme).tagline}</p>
                <button onClick={() => { setPreviewTheme(null); goCreate(previewTheme); }} className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-corail px-6 font-bold text-white hover:bg-corail-dark sm:w-auto">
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
