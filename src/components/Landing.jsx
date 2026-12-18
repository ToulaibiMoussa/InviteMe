// ─────────────────────────────────────────────────────────────────────────────
// Bloc 1 — Page publique (visiteur), une seule page défilante.
// Le texte de cette page existe aussi en HTML statique dans index.html
// (SEO sans JavaScript) ; React prend le relais dès le chargement et affiche
// la même chose, en interactif, avec la 3D et les animations.
//
// Direction artistique « premium éditoriale » (guide Anthropic, Claude
// Cookbook) : Fraunces en très grands corps avec italiques d'accent,
// filets dorés fins, beaucoup d'espace négatif, une dominante encre/papier,
// accents corail et or réservés aux moments clés — aucun dégradé violet,
// aucune carte générique « SaaS ».
//
// Note de fiabilité (apprise en recette réelle navigateur) : tout composant
// utilisé ici est importé en tête de fichier, et les prix passent par
// formatFCFA (catalog.js) qui formate AVANT de nettoyer les espaces.
// ─────────────────────────────────────────────────────────────────────────────
import { lazy, Suspense, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CATEGORIES, THEMES, PLANS, priceOf, formatFCFA, themeById } from '../config/catalog.js';
import { api } from '../lib/api.js';
import { InvitationHero } from './InvitationView.jsx';
import ErrorBoundary from '../lib/ErrorBoundary.jsx';
import { sessionSet } from '../lib/storage.js';

// three.js chargé à la demande (chunk séparé) : le texte reste lisible vite,
// même sur un téléphone d'entrée de gamme.
const OpeningCardCanvas = lazy(() => import('../three/OpeningCard.jsx'));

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

// Petit label éditorial numéroté (style « sommaire de magazine »)
function SectionLabel({ index, title, dark = false }) {
  return (
    <Reveal>
      <div className={`flex items-center gap-4 ${dark ? 'text-papier' : 'text-encre'}`}>
        <span className={`font-display text-sm font-black italic ${dark ? 'text-or' : 'text-corail'}`}>{index}</span>
        <span className="text-[11px] font-black uppercase tracking-[0.32em]">{title}</span>
        <span className={`h-px flex-1 ${dark ? 'bg-white/20' : 'bg-encre/15'}`} aria-hidden="true" />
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
  const link = 'text-[13px] font-bold uppercase tracking-[0.14em] text-encre/70 transition hover:text-encre';
  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${scrolled ? 'bg-papier/90 shadow-[0_1px_0_rgba(35,32,28,0.08),0_16px_40px_rgba(35,32,28,0.08)] backdrop-blur-md' : 'bg-transparent'}`}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <a href="/" className="flex items-center gap-2.5 font-display text-[22px] font-black tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-encre text-papier shadow-md" aria-hidden="true">
            <span className="font-display text-[13px] font-black italic text-or">i</span>
          </span>
          Invite<span className="italic text-corail">Me</span>
        </a>
        <nav className="hidden items-center gap-7 md:flex" aria-label="Navigation principale">
          <a className={link} href="#accueil">Accueil</a>
          <a className={link} href="#comment-ca-marche">Comment ça marche</a>
          <a className={link} href="#themes">Thèmes</a>
          <a className={link} href="#tarifs">Tarifs</a>
        </nav>
        <div className="flex items-center gap-2">
          {loggedIn ? (
            <button onClick={onDashboard} className="rounded-full border border-encre/70 px-4 py-2 text-sm font-bold transition hover:bg-encre hover:text-papier">
              Mon tableau de bord
            </button>
          ) : (
            <button onClick={onLogin} className="rounded-full border border-encre/70 px-4 py-2 text-sm font-bold transition hover:bg-encre hover:text-papier">
              Se connecter
            </button>
          )}
          <button onClick={onCreate} className="group rounded-full bg-encre px-4 py-2 text-sm font-bold text-papier shadow-md transition hover:bg-corail sm:px-5">
            Créer mon invitation <span className="inline-block transition-transform group-hover:translate-x-0.5" aria-hidden="true">→</span>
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
    <div className="bg-papier text-encre antialiased">
      <SiteHeader
        loggedIn={loggedIn}
        onLogin={() => go('/connexion')}
        onCreate={() => goCreate()}
        onDashboard={() => go('/app')}
      />

      {/* ── Hero ── */}
      <section id="accueil" className="relative overflow-hidden pt-32 sm:pt-40">
        {/* Halo doré chaud + mot en filigrane (profondeur, jamais d'à-plat) */}
        <div className="pointer-events-none absolute -top-40 right-[-15%] h-[34rem] w-[34rem] rounded-full opacity-70" style={{ background: 'radial-gradient(circle, rgba(201,162,39,0.28) 0%, rgba(201,162,39,0) 65%)' }} aria-hidden="true" />
        <div className="pointer-events-none absolute -left-32 top-64 h-96 w-96 rounded-full opacity-60" style={{ background: 'radial-gradient(circle, rgba(228,87,46,0.16) 0%, rgba(228,87,46,0) 65%)' }} aria-hidden="true" />
        <div className="texte-contour pointer-events-none absolute -bottom-10 left-0 select-none font-display text-[22vw] font-black leading-none text-transparent" aria-hidden="true">Fête</div>

        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
          <div>
            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="inline-flex items-center gap-2.5 rounded-full border border-or/60 bg-creme/80 px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.24em] text-encre-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-sarcelle animate-clignote" aria-hidden="true" />
              Anniversaire · Mariage · Noël
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 font-display text-[2.95rem] font-black leading-[1.02] tracking-tight sm:text-6xl lg:text-[4.4rem]"
            >
              Une invitation qui <em className="font-light italic text-corail">s’ouvre</em> comme une fête.
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.18, ease: [0.22, 1, 0.36, 1] }} className="mt-6 max-w-xl text-[1.06rem] leading-relaxed text-encre-soft">
              Choisissez un thème animé, écrivez votre message, voyez l’aperçu gratuit avec vos propres
              informations, payez une seule fois — puis partagez le lien. Vos invités confirment leur
              présence en un geste. <span className="font-bold text-encre">Sans abonnement, dès 1 000 FCFA.</span>
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.28, ease: [0.22, 1, 0.36, 1] }} className="mt-9 flex flex-wrap items-center gap-3">
              <button onClick={() => goCreate()} className="group rounded-full bg-encre px-7 py-3.5 text-[15px] font-bold text-papier shadow-[0_16px_36px_rgba(35,32,28,0.28)] transition hover:bg-corail">
                Créer mon invitation <span className="inline-block transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
              </button>
              <a href="#themes" className="rounded-full border border-encre/25 bg-creme/70 px-7 py-3.5 text-[15px] font-bold backdrop-blur transition hover:border-encre hover:bg-encre hover:text-papier">
                Découvrir les thèmes
              </a>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.7 }} className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] font-semibold text-encre-soft">
              <span className="flex items-center gap-1.5"><span className="text-or" aria-hidden="true">✦</span> Aperçu gratuit, sans inscription</span>
              <span className="flex items-center gap-1.5"><span className="text-or" aria-hidden="true">✦</span> Mobile Money ou carte via SasPay</span>
              <span className="flex items-center gap-1.5"><span className="text-or" aria-hidden="true">✦</span> Confirmations en temps réel</span>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30, rotate: 1.5 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ duration: 0.95, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-[560px]"
          >
            {/* Cadre doré fin + ombre portée profonde */}
            <div className="rounded-[30px] bg-gradient-to-br from-or via-[#e8cf8a] to-or p-[1.5px] shadow-[0_40px_90px_rgba(35,32,28,0.30)]">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[29px] bg-gradient-to-br from-[#ffe9c4] via-creme to-[#ffd9c9]">
                <ErrorBoundary fallback={<div className="grid h-full place-items-center px-6 text-center font-display text-xl italic">✉ Une invitation qui s’ouvre comme une fête</div>}>
                  <Suspense fallback={<div className="grid h-full place-items-center font-display text-xl italic">L’invitation se prépare…</div>}>
                    <OpeningCardCanvas className="h-full w-full" />
                  </Suspense>
                </ErrorBoundary>
              </div>
            </div>
            <div className="absolute -right-3 -top-4 rotate-2 rounded-full bg-sarcelle px-3.5 py-1.5 text-xs font-black text-white shadow-lg sm:-right-5" aria-hidden="true">
              Paiement confirmé ✓
            </div>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.6 }} className="absolute -bottom-5 left-5 animate-flotte rounded-2xl border border-ligne bg-creme/95 px-4 py-3 shadow-xl backdrop-blur">
              <p className="text-[11px] font-black uppercase tracking-[0.16em] text-encre-soft">Awa ouvre son invitation</p>
              <p className="mt-0.5 font-display text-[15px] font-bold">« 24 invités ont déjà confirmé »</p>
            </motion.div>
          </motion.div>
        </div>

        <div className="relative overflow-hidden border-y border-or/40 bg-encre py-3 text-papier" aria-hidden="true">
          <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-[13px] font-bold uppercase tracking-[0.28em]">
            {Array.from({ length: 2 }).map((_, k) => (
              <span key={k} className="flex gap-10">
                {['Sans abonnement', 'Aperçu gratuit', 'Paiement unique', 'Confirmations en temps réel', 'Suppression automatique après la fête'].map((t) => (
                  <span key={t} className="flex items-center gap-10">{t}<span className="text-or">✦</span></span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Comment ça marche : éditorial numéroté, filets fins ── */}
      <section id="comment-ca-marche" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
        <SectionLabel index="01" title="Comment ça marche" />
        <Reveal delay={0.05}>
          <h2 className="mt-6 max-w-2xl font-display text-4xl font-black leading-[1.08] sm:text-5xl">
            Trois gestes, <em className="font-light italic text-corail">une belle fête</em> annoncée.
          </h2>
        </Reveal>
        <div className="mt-14 grid border-t border-encre/12 md:grid-cols-3 md:divide-x md:divide-encre/12">
          {[
            { n: 'I', title: 'Choisissez votre fête et votre thème', text: 'Anniversaire, mariage ou Noël — puis l’un des trois univers de la catégorie. Cliquez sur un thème pour voir un aperçu animé, exactement comme le verront vos invités.' },
            { n: 'II', title: 'Remplissez vos informations', text: 'Le nom de la personne fêtée, votre message, la date, l’heure, le lieu — et sa photo selon votre tarif. L’aperçu gratuit montre votre vraie invitation, sans créer de compte.' },
            { n: 'III', title: 'Payez et partagez', text: 'Mobile Money ou carte, via SasPay. Dès la confirmation, votre lien devient actif : envoyez-le à vos invités et suivez les présences en direct, dans votre tableau de bord.' },
          ].map((s, i) => (
            <Reveal key={s.n} delay={i * 0.12} className="h-full">
              <article className="group h-full px-1 py-9 md:px-8 md:first:pl-1 md:last:pr-1">
                <p className="font-display text-5xl font-light italic text-or transition-colors group-hover:text-corail" aria-hidden="true">{s.n}</p>
                <h3 className="mt-5 font-display text-[1.55rem] font-bold leading-snug">{s.title}</h3>
                <p className="mt-3 leading-relaxed text-encre-soft">{s.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Thèmes : nuit profonde, cartes plein cadre ── */}
      <section id="themes" className="relative scroll-mt-24 overflow-hidden bg-encre py-20 text-papier sm:py-28">
        <div className="pointer-events-none absolute left-1/2 top-0 h-96 w-[60rem] -translate-x-1/2 rounded-full opacity-25" style={{ background: 'radial-gradient(ellipse, rgba(201,162,39,0.35) 0%, rgba(201,162,39,0) 65%)' }} aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <SectionLabel index="02" title="Les thèmes" dark />
          <Reveal delay={0.05}>
            <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
              <h2 className="max-w-xl font-display text-4xl font-black leading-[1.08] sm:text-5xl">
                Neuf univers, <em className="font-light italic text-or">zéro copier-coller</em>.
              </h2>
              <p className="max-w-sm text-[15px] leading-relaxed text-papier/65">
                Chaque thème a son image de fond créée pour InviteMe, sa police, sa palette et son mouvement.
                Touchez un thème pour voir l’aperçu animé.
              </p>
            </div>
          </Reveal>

          {CATEGORIES.map((cat, catIdx) => (
            <div key={cat.id} className="mt-14">
              <Reveal>
                <div className="flex items-baseline gap-4 border-b border-white/12 pb-4">
                  <span className="font-display text-sm font-bold italic text-or">{String(catIdx + 1).padStart(2, '0')}</span>
                  <h3 className="font-display text-2xl font-bold sm:text-3xl">{cat.name}</h3>
                  <span className="hidden font-display text-base italic text-papier/50 sm:inline">{cat.tagline}</span>
                  <span className="ml-auto text-or" aria-hidden="true">{cat.glyph}</span>
                </div>
              </Reveal>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {THEMES.filter((t) => t.category === cat.id).map((t, i) => (
                  <Reveal key={t.id} delay={i * 0.1}>
                    <button
                      onClick={() => setPreviewTheme(t.id)}
                      className="group relative block aspect-[4/5] w-full overflow-hidden rounded-[24px] text-left shadow-[0_24px_50px_rgba(0,0,0,0.45)] ring-1 ring-white/15 transition focus:outline-none focus:ring-2 focus:ring-or sm:aspect-[3/4]"
                      aria-label={`Voir l’aperçu du thème ${t.name}`}
                    >
                      <img src={t.image} alt={t.imageAlt} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-[900ms] ease-out group-hover:scale-[1.06]" />
                      <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" aria-hidden="true" />
                      <span className="absolute inset-x-0 bottom-0 p-5">
                        <span className="block font-display text-[1.65rem] font-bold leading-tight text-white" style={{ fontFamily: t.fonts.display }}>{t.name}</span>
                        <span className="mt-1 block max-w-[90%] text-sm leading-snug text-white/75">{t.tagline}</span>
                        <span className="mt-3 inline-flex translate-y-1 items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-black text-encre opacity-0 shadow-lg transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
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
      <section id="tarifs" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
        <SectionLabel index="03" title="Tarifs" />
        <Reveal delay={0.05}>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
            <h2 className="max-w-2xl font-display text-4xl font-black leading-[1.08] sm:text-5xl">
              Un paiement par invitation, <em className="font-light italic text-corail">pas d’abonnement</em>.
            </h2>
            <p className="max-w-sm text-[15px] leading-relaxed text-encre-soft">
              Votre invitation reste en ligne jusqu’à la fin de la fête, encore 7 jours, puis tout est
              supprimé automatiquement. Aucun frais caché, aucune reconduction.
            </p>
          </div>
        </Reveal>

        <div className="mt-14 grid items-stretch gap-5 lg:grid-cols-3">
          {PLANS.map((plan, i) => (
            <Reveal key={plan.id} delay={i * 0.12} className="h-full">
              {plan.highlight ? (
                <article className="relative h-full rounded-[28px] bg-gradient-to-b from-or via-[#e8cf8a] to-or p-[1.5px] shadow-[0_36px_70px_rgba(35,32,28,0.30)] lg:-translate-y-4">
                  <div className="flex h-full flex-col rounded-[27px] bg-encre p-8 text-papier">
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-corail px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-white shadow-lg">Le plus choisi</span>
                    <h3 className="font-display text-[1.4rem] font-bold">{plan.name}</h3>
                    <p className="mt-1 font-display italic text-papier/60">{plan.tagline}</p>
                    <p className="mt-7 flex items-baseline gap-2">
                      <span className="font-display text-5xl font-black tracking-tight">{formatFCFA(priceOf(plan, prices))}</span>
                      <span className="text-sm font-bold text-or">/ invitation</span>
                    </p>
                    <div className="my-7 h-px bg-gradient-to-r from-transparent via-or/70 to-transparent" aria-hidden="true" />
                    <ul className="flex-1 space-y-3 text-[15px]">
                      {plan.included.map((f) => (
                        <li key={f} className="flex gap-3"><span className="grid h-5 w-5 shrink-0 translate-y-0.5 place-items-center rounded-full bg-or text-[11px] font-black text-encre" aria-hidden="true">✓</span><span>{f}</span></li>
                      ))}
                      {plan.excluded.map((f) => (
                        <li key={f} className="flex gap-3 text-papier/45"><span className="translate-y-0.5 px-1" aria-hidden="true">—</span><span>{f}</span></li>
                      ))}
                    </ul>
                    <button onClick={() => goCreate()} className="mt-8 w-full rounded-full bg-papier px-6 py-3.5 font-bold text-encre transition hover:bg-or hover:text-encre">
                      Choisir {plan.name} →
                    </button>
                  </div>
                </article>
              ) : (
                <article className="flex h-full flex-col rounded-[28px] border border-encre/12 bg-creme p-8 transition hover:border-or/60 hover:shadow-[0_24px_50px_rgba(35,32,28,0.10)]">
                  <h3 className="font-display text-[1.4rem] font-bold">{plan.name}</h3>
                  <p className="mt-1 font-display italic text-encre-soft">{plan.tagline}</p>
                  <p className="mt-7 flex items-baseline gap-2">
                    <span className="font-display text-5xl font-black tracking-tight text-encre">{formatFCFA(priceOf(plan, prices))}</span>
                    <span className="text-sm font-bold text-encre-soft">/ invitation</span>
                  </p>
                  <div className="my-7 h-px bg-encre/10" aria-hidden="true" />
                  <ul className="flex-1 space-y-3 text-[15px] text-encre/85">
                    {plan.included.map((f) => (
                      <li key={f} className="flex gap-3"><span className="grid h-5 w-5 shrink-0 translate-y-0.5 place-items-center rounded-full bg-sarcelle/15 text-[11px] font-black text-sarcelle" aria-hidden="true">✓</span><span>{f}</span></li>
                    ))}
                    {plan.excluded.map((f) => (
                      <li key={f} className="flex gap-3 text-encre-soft/70"><span className="translate-y-0.5 px-1" aria-hidden="true">—</span><span>{f}</span></li>
                    ))}
                  </ul>
                  <button onClick={() => goCreate()} className="mt-8 w-full rounded-full border border-encre/70 px-6 py-3.5 font-bold transition hover:bg-encre hover:text-papier">
                    Choisir {plan.name}
                  </button>
                </article>
              )}
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-10">
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-center text-sm text-encre-soft">
            <span>Paiement par <strong className="text-encre">Mobile Money</strong> ou <strong className="text-encre">carte bancaire</strong>, via SasPay</span>
            <span aria-hidden="true" className="text-or">✦</span>
            <span>La musique arrive bientôt dans le tarif Complet — nous réglons les droits d’auteur.</span>
          </div>
        </Reveal>
      </section>

      {/* ── Appel final ── */}
      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-[32px] bg-encre px-6 py-16 text-center text-papier shadow-[0_40px_90px_rgba(35,32,28,0.35)] sm:px-12 sm:py-20">
            <div className="pointer-events-none absolute inset-0 opacity-[0.13]" style={{ backgroundImage: 'radial-gradient(rgba(201,162,39,0.9) 1.2px, transparent 1.2px)', backgroundSize: '26px 26px' }} aria-hidden="true" />
            <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full opacity-30" style={{ background: 'radial-gradient(ellipse, rgba(201,162,39,0.5) 0%, rgba(201,162,39,0) 65%)' }} aria-hidden="true" />
            <p className="relative font-display text-sm italic text-or">À vos invités de découvrir…</p>
            <h2 className="relative mx-auto mt-4 max-w-2xl font-display text-4xl font-black leading-[1.1] sm:text-5xl">
              Votre fête mérite <em className="font-light italic text-or">une belle invitation</em>.
            </h2>
            <p className="relative mx-auto mt-5 max-w-xl leading-relaxed text-papier/70">
              L’aperçu est gratuit et sans inscription. Vous ne payez que si le résultat vous plaît.
            </p>
            <button onClick={() => goCreate()} className="group relative mt-9 rounded-full bg-corail px-9 py-4 text-base font-black text-white shadow-[0_20px_45px_rgba(228,87,46,0.45)] transition hover:bg-corail-dark">
              Créer mon invitation <span className="inline-block transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
            </button>
          </div>
        </Reveal>
      </section>

      {/* ── Pied de page ── */}
      <footer id="confidentialite" className="relative scroll-mt-24 overflow-hidden border-t border-or/30 bg-encre text-papier">
        <div className="texte-contour-inverse pointer-events-none absolute -bottom-16 right-0 select-none font-display text-[18vw] font-black leading-none text-transparent" aria-hidden="true">InviteMe</div>
        <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="font-display text-3xl font-black">Invite<span className="italic text-corail">Me</span></p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-papier/65">
              Des invitations en ligne pour anniversaires, mariages et Noël, payées par invitation.
              Lancé au Sénégal, ouvert au monde entier.
            </p>
            <nav className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5 text-[13px] font-bold uppercase tracking-[0.12em]" aria-label="Pied de page">
              <a href="#accueil" className="text-papier/70 transition hover:text-or">Accueil</a>
              <a href="#comment-ca-marche" className="text-papier/70 transition hover:text-or">Comment ça marche</a>
              <a href="#themes" className="text-papier/70 transition hover:text-or">Thèmes</a>
              <a href="#tarifs" className="text-papier/70 transition hover:text-or">Tarifs</a>
              <button onClick={() => go('/connexion')} className="text-papier/70 transition hover:text-or">Se connecter</button>
            </nav>
            {demoMode && <p className="mt-5 inline-block rounded-full bg-or px-3 py-1 text-xs font-black text-encre">Aperçu démo — données locales</p>}
          </div>
          <div>
            <h3 className="font-display text-xl font-bold">Politique de données personnelles</h3>
            <p className="mt-4 text-sm leading-relaxed text-papier/65">
              InviteMe ne collecte que ce qui sert à votre invitation. Pour l’organisateur : un e-mail et un mot de passe
              (stockés chiffrés, jamais en clair), le contenu de l’invitation, la photo éventuelle et le numéro WhatsApp
              indiqué pour recevoir les confirmations. Pour les invités : leur nom, le nombre de personnes et leur message
              éventuel — <strong className="text-papier">jamais leur numéro de téléphone</strong>.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-papier/65">
              Une invitation vit jusqu’à la fin de l’événement, plus 7 jours au maximum. Passé ce délai, la page, les photos
              et les noms des invités sont supprimés automatiquement ; seules des statistiques anonymes (nombres d’invitations
              par catégorie et par tarif) sont conservées. Vous pouvez supprimer votre invitation à tout moment depuis votre
              tableau de bord.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-papier/65">
              Conformément à la loi sénégalaise n° 2008-12 du 25 janvier 2008 sur la protection des données à caractère
              personnel, vous disposez d’un droit d’accès, de rectification et de suppression de vos données.
              La vérification juridique complète de ce texte est en cours avant le lancement public.
            </p>
          </div>
        </div>
        <div className="relative border-t border-white/10 py-5 text-center text-xs text-papier/45">
          © {new Date().getFullYear()} InviteMe — inviteme.cc · Paiement sécurisé par SasPay
        </div>
      </footer>

      {/* ── Aperçu de thème ── */}
      <AnimatePresence>
        {previewTheme && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 overflow-y-auto bg-encre/85 p-3 backdrop-blur-sm sm:p-6"
            onClick={() => setPreviewTheme(null)}
            role="dialog" aria-modal="true" aria-label={`Aperçu du thème ${themeById(previewTheme).name}`}
          >
            <div className="mx-auto max-w-3xl" onClick={(e) => e.stopPropagation()}>
              <div className="mb-3 flex items-center justify-between text-papier">
                <p className="font-display text-xl font-bold">
                  {themeById(previewTheme).name}
                  <span className="ml-3 hidden font-display text-sm font-normal italic text-papier/70 sm:inline">aperçu avec un exemple — le vôtre aura vos infos</span>
                </p>
                <button onClick={() => setPreviewTheme(null)} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-encre hover:bg-papier" aria-label="Fermer l’aperçu">Fermer ✕</button>
              </div>
              <div className="overflow-hidden rounded-[24px] shadow-2xl">
                <InvitationHero data={{ themeId: previewTheme, ...(SAMPLES[previewTheme] || {}), photos: {} }} mini={false} />
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-papier">
                <p className="font-display italic text-papier/70">{themeById(previewTheme).tagline}</p>
                <button onClick={() => { setPreviewTheme(null); goCreate(previewTheme); }} className="rounded-full bg-corail px-6 py-3 font-bold text-white hover:bg-corail-dark">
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
