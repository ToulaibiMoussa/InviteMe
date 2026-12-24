// ─────────────────────────────────────────────────────────────────────────────
// La page d'invitation vue par l'invité (et l'aperçu du créateur).
// C'est une vraie LANDING PAGE en plusieurs sections (bannière, infos
// pratiques, compte à rebours, message, galerie, partage, puis RSVP),
// et non plus une seule carte « enveloppe » posée sur un fond.
// Chaque thème garde son propre univers : image de fond, polices, palette,
// mouvement décoratif (canvas 3D léger) et disposition. Les invités ne
// peuvent rien modifier sur la page — seuls les champs du formulaire de
// création (titre, nom, message, date, heure, lieu, photos) sont affichés.
// ─────────────────────────────────────────────────────────────────────────────
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { planById, planOptions, themeById } from '../config/catalog.js';
import { formatDateFR } from '../lib/format.js';

// three.js (via ParticleField) est chargé à la demande : la page s'affiche
// d'abord, les particules décoratives arrivent ensuite sans bloquer le texte.
const ParticleField = lazy(() => import('../three/ParticleField.jsx'));
import { api } from '../lib/api.js';
import ErrorBoundary from '../lib/ErrorBoundary.jsx';
import { openingFor } from '../themes/registry.js';
import { Burst } from '../themes/OpeningShell.jsx';

const initials = (name) =>
  (name || '?').split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || '?';

// « 20h00 », « 19h30 », « 20:00 » → { h, m } ; null si illisible.
function parseTimeFR(timeStr) {
  if (!timeStr) return null;
  const m = String(timeStr).trim().match(/^(\d{1,2})\s*(?:h|:)\s*(\d{2})?/i);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2] || 0);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return { h, m: min };
}

// Date cible du compte à rebours : l'heure de l'événement si elle est
// lisible, sinon la fin de la journée (on ne coupe jamais le compte à
// rebours en plein jour d'événement).
function countdownTarget(dateStr, timeStr) {
  if (!dateStr) return null;
  const t = parseTimeFR(timeStr);
  const d = new Date(t ? `${dateStr}T${String(t.h).padStart(2, '0')}:${String(t.m).padStart(2, '0')}:00` : `${dateStr}T23:59:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

const pad2 = (n) => String(n).padStart(2, '0');
const icsStamp = (d) => `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}T${pad2(d.getHours())}${pad2(d.getMinutes())}00`;

// ── Système de mise en page des thèmes ─────────────────────────────────────
// Chaque thème déclare un `layout` (festif / editorial / centre / decale) :
// il pilote non seulement l'alignement du héros mais aussi la présentation
// des sections (bandes de fond, cartes, message). Ajouter un layout = une
// entrée ici + la gestion dans les sections concernées.
const LAYOUTS = {
  festif:    { align: 'text-center',       band: 'soft',  cards: 'playful'  },
  editorial: { align: 'text-left',         band: 'none',  cards: 'flat'     },
  centre:    { align: 'text-center',       band: 'soft',  cards: 'framed'   },
  decale:    { align: 'text-left',         band: 'soft',  cards: 'offset'   },
};
const layoutOf = (theme) => LAYOUTS[theme.layout] || LAYOUTS.centre;

// Ajoute une opacité hexadécimale (ex. 'cc' = 80 %) à une couleur #rrggbb.
const withAlpha = (hex, alpha) => (/^#[0-9a-fA-F]{6}$/.test(hex || '') ? hex + alpha : hex);
// Bande de fond douce d'une section : teinte `soft` du thème, assombrie à 80 %.
const bandBg = (p) => withAlpha(p.soft, 'cc');

// Coquille commune des sections : fond (plein ou bande), couleur, police,
// paddings fluides et largeur max. Les sections suivantes s'empilent sur
// elle — c'est le point d'extension : une nouvelle section = un composant
// rendu dans InvitationHero, sans toucher aux autres.
// ── Tilt 3D : inclinaison suivant le pointeur (perspective + reflet) ─────
// Transform uniquement, mis à jour via refs + rAF (aucun re-rendu React).
// Pointeur fin uniquement (souris/trackpad) et jamais si l'utilisateur
// demande « réduire les animations ». Sur tactile, tout reste statique.
function Tilt({ max = 10, disabled = false, shape = 'circle', className = '', children }) {
  const wrapRef = useRef(null);
  const innerRef = useRef(null);
  const glareRef = useRef(null);
  const rafRef = useRef(0);
  const onMove = (e) => {
    if (disabled || !window.matchMedia('(pointer: fine)').matches) return;
    const el = wrapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      if (innerRef.current) innerRef.current.style.transform = `rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)`;
      if (glareRef.current) {
        glareRef.current.style.opacity = '0.18';
        glareRef.current.style.background = `radial-gradient(circle at ${(x * 100 + 50)}% ${(y * 100 + 50)}%, rgba(255,255,255,0.9), transparent 55%)`;
      }
    });
  };
  const onLeave = () => {
    cancelAnimationFrame(rafRef.current);
    if (innerRef.current) innerRef.current.style.transform = 'rotateX(0deg) rotateY(0deg)';
    if (glareRef.current) glareRef.current.style.opacity = '0';
  };
  return (
    <div ref={wrapRef} onPointerMove={onMove} onPointerLeave={onLeave} className={className} style={{ perspective: '900px' }}>
      <div ref={innerRef} className="relative h-full transition-transform duration-200 ease-out will-change-transform" style={{ transformStyle: 'preserve-3d' }}>
        {children}
        <div ref={glareRef} aria-hidden="true" className={`pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 ${shape === 'card' ? 'rounded-3xl' : 'rounded-full'}`} />
      </div>
    </div>
  );
}

function SectionShell({ theme, band = false, maxW = '56rem', id, className = '', children }) {
  const p = theme.palette;
  return (
    <section
      id={id}
      className={`px-[clamp(0.8125rem,1.95vw,1.25rem)] py-[clamp(2.275rem,5.47vw,3.5rem)] sm:py-[clamp(2.6rem,6.25vw,4rem)] ${className}`}
      style={{ backgroundColor: band ? bandBg(p) : p.bg, color: p.ink, fontFamily: theme.fonts.body }}
    >
      <div className={`mx-auto max-w-[clamp(18rem,92vw,${maxW})]`}>{children}</div>
    </section>
  );
}

// Canaux de partage, data-driven : ajouter un canal (SMS, Telegram, e-mail,
// réseau social…) = une entrée ici, aucune modification de ShareRow.
// `href` reçoit { url, text } et retourne l'URL à ouvrir ; `action: 'copy'`
// signale le bouton « copier le lien » géré en local.
const SHARE_CHANNELS = [
  { id: 'whatsapp', label: 'WhatsApp', icon: '💬', color: '#128c4a', href: ({ url, text }) => `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}` },
  { id: 'facebook', label: 'Facebook', icon: '👍', color: '#1877F2', href: ({ url, text }) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
  { id: 'telegram', label: 'Telegram', icon: '✈️', color: '#229ED9', href: ({ url, text }) => `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}` },
  { id: 'sms', label: 'SMS', icon: '📱', color: null, href: ({ url, text }) => `sms:?&body=${encodeURIComponent(text + ' ' + url)}` },
  { id: 'copy', label: 'Copier le lien', icon: '🔗', color: null, action: 'copy' },
];

// ── Compte à rebours ─────────────────────────────────────────────────────────
function Countdown({ target, theme }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = target.getTime() - now.getTime();
  if (diff <= 0) return null;
  const days = Math.floor(diff / 86400000);
  const heading = days === 0 ? "C'est aujourd'hui !" : days === 1 ? "C'est demain !" : 'avant le grand jour';
  const units = [
    { v: days, l: 'Jours' },
    { v: Math.floor((diff % 86400000) / 3600000), l: 'Heures' },
    { v: Math.floor((diff % 3600000) / 60000), l: 'Minutes' },
    { v: Math.floor((diff % 60000) / 1000), l: 'Secondes' },
  ];
  const p = theme.palette;
  const layout = layoutOf(theme);
  const cellStyle = layout.cards === 'flat'
    ? { borderTop: `2px solid ${p.accent}` }
    : layout.cards === 'framed'
      ? { background: p.card, border: `1px solid ${p.accent}44`, boxShadow: `0 0 0 4px ${withAlpha(p.accent, '14')}` }
      : { background: p.card, border: `1px solid ${p.accent}44` };
  return (
    <SectionShell theme={theme} maxW="48rem">
      <div className={`${layout.align === 'text-left' ? 'text-left' : 'text-center'}`}>
        <p className="text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold uppercase tracking-[0.35em]" style={{ color: p.accent }}>Plus que</p>
        <h2 className="mt-[clamp(0.325rem,0.78vw,0.5rem)] text-[clamp(1.6rem,6vw,2.3rem)]" style={{ fontFamily: theme.fonts.display, fontWeight: 700 }}>{heading}</h2>
        <div className="mt-[clamp(1.3rem,3.12vw,2rem)] grid grid-cols-4 gap-[clamp(0.4062rem,0.98vw,0.625rem)] sm:gap-[clamp(0.65rem,1.56vw,1rem)]">
          {units.map((u) => (
            <div key={u.l} className={`rounded-2xl px-[clamp(0.1625rem,0.39vw,0.25rem)] py-[clamp(0.65rem,1.56vw,1rem)] shadow-md sm:py-[clamp(0.975rem,2.34vw,1.5rem)] ${layout.cards === 'flat' ? 'shadow-none' : ''}`} style={cellStyle}>
              <div className="text-[clamp(0.975rem,2.34vw,1.5rem)] font-bold tabular-nums sm:text-[clamp(1.4625rem,3.52vw,2.25rem)]" style={{ fontFamily: theme.fonts.display, color: p.accent }}>
                {pad2(u.v)}
              </div>
              <div className="mt-[clamp(0.1625rem,0.39vw,0.25rem)] text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold uppercase tracking-widest opacity-80 sm:text-[clamp(0.75rem,2.5vw,0.8125rem)]">{u.l}</div>
            </div>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}

// ── Événement déjà passé : la page ne devient pas vide ──────────────────────
function PastEventBanner({ data, theme }) {
  const p = theme.palette;
  return (
    <SectionShell theme={theme} band maxW="42rem">
      <div className="text-center">
        <p className="text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold uppercase tracking-[0.35em]" style={{ color: p.accent }}>C'était</p>
        <h2 className="mt-[clamp(0.325rem,0.78vw,0.5rem)] text-[clamp(1.6rem,6vw,2.3rem)]" style={{ fontFamily: theme.fonts.display, fontWeight: 700 }}>
          {data.eventTitle || data.honoreeName}
        </h2>
        {data.eventDate && <p className="mt-[clamp(0.325rem,0.78vw,0.5rem)] font-bold capitalize" style={{ fontFamily: theme.fonts.display }}>{formatDateFR(data.eventDate, data.eventTime)}</p>}
        <p className="mt-[clamp(0.8125rem,1.95vw,1.25rem)] opacity-90">Merci d'avoir fait partie de cette belle journée. Si vous n'avez pas encore confirmé, vous pouvez encore le faire ci-dessous.</p>
      </div>
    </SectionShell>
  );
}

// ── Bouton « Ajouter au calendrier » (.ics) ───────────────────────────────────
function CalendarButton({ data, theme }) {
  if (!data.eventDate) return null;
  const t = parseTimeFR(data.eventTime);
  const start = new Date(t ? `${data.eventDate}T${pad2(t.h)}:${pad2(t.m)}:00` : `${data.eventDate}T12:00:00`);
  if (Number.isNaN(start.getTime())) return null;
  const end = new Date(start.getTime() + 3 * 3600000);
  const download = () => {
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//InviteMe//FR', 'BEGIN:VEVENT',
      `UID:${Date.now()}@inviteme`, `DTSTART:${icsStamp(start)}`, `DTEND:${icsStamp(end)}`,
      `SUMMARY:${data.eventTitle || data.honoreeName || 'Invitation'}`,
      ...(data.place ? [`LOCATION:${data.place}`] : []),
      ...(data.message ? [`DESCRIPTION:${data.message}`] : []),
      'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'invitation.ics';
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <button type="button" onClick={download}
      className="inline-flex min-h-[clamp(2.75rem,6vw,3rem)] items-center gap-[clamp(0.325rem,0.78vw,0.5rem)] rounded-lg px-[clamp(0.875rem,2.5vw,1.125rem)] py-[clamp(0.5rem,1.75vw,0.625rem)] font-bold shadow-lg transition hover:brightness-110"
      style={{ background: theme.palette.card, color: theme.palette.ink, border: `2px solid ${theme.palette.accent}` }}>
      📅 Ajouter au calendrier
    </button>
  );
}

// ── Partage : canaux data-driven (SHARE_CHANNELS) ───────────────────────────
function ShareRow({ data, theme }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== 'undefined' ? window.location.href : '';
  const text = `Vous êtes invité·e : ${data.eventTitle || data.honoreeName || 'Invitation'} — ${formatDateFR(data.eventDate, data.eventTime)}${data.place ? ` · ${data.place}` : ''}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); } catch { /* presse-papiers indisponible : rien à signaler */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const btn = 'inline-flex min-h-[clamp(2.75rem,6vw,3rem)] items-center rounded-lg px-[clamp(0.875rem,2.5vw,1.125rem)] py-[clamp(0.5rem,1.75vw,0.625rem)] font-bold text-white shadow-lg transition hover:brightness-110';
  return (
    <div className="flex flex-wrap items-center justify-center gap-[clamp(0.75rem,2.5vw,0.8125rem)]">
      {SHARE_CHANNELS.map((ch) => {
        if (ch.action === 'copy') {
          return (
            <button key={ch.id} type="button" onClick={copy} className={btn}
              style={{ backgroundColor: theme.palette.accent }}>
              {copied ? '✅ Lien copié !' : `${ch.icon} ${ch.label}`}
            </button>
          );
        }
        return (
          <a key={ch.id} href={ch.href({ url, text })} target="_blank" rel="noreferrer"
            className={btn} style={ch.color ? { backgroundColor: ch.color } : { backgroundColor: theme.palette.accent }}>
            {ch.icon} {ch.label}
          </a>
        );
      })}
    </div>
  );
}

// ── Galerie + visionneuse plein écran ─────────────────────────────────────────
function GallerySection({ galerie, theme }) {
  const [open, setOpen] = useState(null);
  const p = theme.palette;
  // Fermeture au clavier (Échap) + navigation Flèches (WCAG 2.1.1 / 2.1.2).
  useEffect(() => {
    if (open === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowLeft') setOpen((o) => (o - 1 + galerie.length) % galerie.length);
      if (e.key === 'ArrowRight') setOpen((o) => (o + 1) % galerie.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, galerie.length]);
  return (
    <SectionShell theme={theme} maxW="56rem">
        <p className="text-center text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold uppercase tracking-[0.35em]" style={{ color: p.accent }}>Souvenirs</p>
        <h2 className="mt-[clamp(0.325rem,0.78vw,0.5rem)] text-center text-[clamp(1.6rem,6vw,2.3rem)]" style={{ fontFamily: theme.fonts.display, fontWeight: 700 }}>La galerie</h2>
        <div className="mt-[clamp(1.3rem,3.12vw,2rem)] grid grid-cols-2 gap-[clamp(0.75rem,2.5vw,0.8125rem)] sm:grid-cols-3 sm:gap-[clamp(0.65rem,1.56vw,1rem)]">
          {galerie.map((src, i) => (
            <button key={i} type="button" onClick={() => setOpen(i)} aria-label={`Agrandir la photo ${i + 1}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl shadow-md transition hover:shadow-xl">
              <img src={src} alt={`Photo de la galerie ${i + 1}`} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      {open !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-[clamp(0.65rem,1.56vw,1rem)]" onClick={() => setOpen(null)} role="dialog" aria-modal="true" aria-label="Photo agrandie">
          <button type="button" className="absolute right-[clamp(0.65rem,1.56vw,1rem)] top-[clamp(0.65rem,1.56vw,1rem)] rounded-lg bg-white/10 px-[clamp(0.75rem,2.5vw,0.8125rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] text-[clamp(1.2188rem,2.93vw,1.875rem)] font-bold text-white hover:bg-white/20" onClick={() => setOpen(null)} aria-label="Fermer">✕</button>
          <button type="button" className="absolute left-[clamp(0.325rem,0.78vw,0.5rem)] rounded-lg bg-white/10 px-[clamp(0.75rem,2.5vw,0.8125rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] hover:bg-white/20 text-[clamp(1.4625rem,3.52vw,2.25rem)] text-white sm:left-[clamp(0.65rem,1.56vw,1rem)]" aria-label="Photo précédente"
            onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + galerie.length) % galerie.length); }}>‹</button>
          <img src={galerie[open]} alt="Photo agrandie" className="max-h-[85vh] max-w-[90vw] rounded-xl shadow-2xl" />
          <button type="button" className="absolute right-[clamp(0.325rem,0.78vw,0.5rem)] rounded-lg bg-white/10 px-[clamp(0.75rem,2.5vw,0.8125rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] hover:bg-white/20 text-[clamp(1.4625rem,3.52vw,2.25rem)] text-white sm:right-[clamp(0.65rem,1.56vw,1rem)]" aria-label="Photo suivante"
            onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % galerie.length); }}>›</button>
        </div>
      )}
    </SectionShell>
  );
}

const inView = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.7, ease: 'easeOut' },
};
// Sans les props d'animation, le contenu apparaît immédiatement.
const inViewStatic = {};

/** Landing page de l'invitation : bannière, infos, compte à rebours,
 *  message, galerie et partage. Le RSVP reste dans RsvpSection. */
export function InvitationHero({ data, renforcé = false, mini = false, planId = null }) {
  const theme = themeById(data.themeId);
  const p = theme.palette;
  const isDark = ['#0d1526', '#101d33', '#2a0f12', '#123a4d'].includes(p.bg);
  const layout = theme.layout;
  // Options du forfait : pilotent photo, parallaxe, particules et galerie.
  const opts = planOptions(planById(planId));
  const photoUrl = data.photos?.main || data.photoUrl || null;
  const galerie = data.photos?.galerie || data.galerieUrls || [];
  const showPhoto = !!(photoUrl && opts.has('photo'));
  const target = useMemo(() => countdownTarget(data.eventDate, data.eventTime), [data.eventDate, data.eventTime]);
  // « Réduire les animations » : les sections apparaissent sans translation.
  const reduceMotion = useReducedMotion();
  const dateLabel = formatDateFR(data.eventDate, data.eventTime);

  // Barre d'action mobile : apparaît après le héros, disparaît quand le
  // RSVP entre dans l'écran (le bouton y mène déjà). Jamais dans le mini.
  // Parallaxe 3D : le fond descend plus lentement que le contenu (profondeur).
  // transform seul, rAF, désactivé si mini ou « réduire les animations ».
  const heroBgRef = useRef(null);
  useEffect(() => {
    if (mini || reduceMotion || !opts.has('parallaxe')) return undefined;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = heroBgRef.current;
        if (!el) return;
        const y = Math.min(window.scrollY * 0.25, 60);
        el.style.transform = `translate3d(0, ${y}px, 0) scale(1.15)`;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, [mini, reduceMotion]);

  const [showBar, setShowBar] = useState(false);
  const isPast = target ? target.getTime() < Date.now() : false;
  const copyLink = async () => { try { await navigator.clipboard.writeText(window.location.href); } catch { /* presse-papiers indisponible */ } };
  useEffect(() => {
    if (mini) return undefined;
    const onScroll = () => setShowBar(window.scrollY > window.innerHeight * 0.7);
    const rsvp = document.getElementById('inviteme-rsvp');
    let observer;
    if (rsvp && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setShowBar(false); }, { threshold: 0.1 });
      observer.observe(rsvp);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); observer?.disconnect(); };
  }, [mini]);

  const monogram = (sizeCls, fontSizeCls) => (
    <div className={`${sizeCls} flex items-center justify-center rounded-full shadow-lg ${fontSizeCls}`}
      style={{ background: `linear-gradient(145deg, ${p.soft}, ${p.accent}33)`, color: p.ink, border: `4px solid ${p.accent}`, fontFamily: theme.fonts.display }}
      aria-hidden="true">
      {initials(data.honoreeName || data.eventTitle)}
    </div>
  );

  // ── Aperçu compact (créateur, étape thème) : bannière seule, sans
  // sections — le rendu complet apparaît à l'étape « Aperçu gratuit ». ──
  if (mini) {
    return (
      <section className="relative overflow-hidden px-[clamp(0.8125rem,1.95vw,1.25rem)] py-[clamp(1.3rem,3.12vw,2rem)]" style={{ backgroundColor: p.bg, color: p.ink, fontFamily: theme.fonts.body }}>
        <img src={theme.image} alt={theme.imageAlt} width="1280" height="720" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0" style={{ background: isDark ? `linear-gradient(180deg, ${p.bg}55, ${p.bg}cc 55%, ${p.bg}f2)` : `linear-gradient(180deg, ${p.bg}66, ${p.bg}d9 60%, ${p.bg}f5)` }} />
        <div className="relative text-center">
          <p className="text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold uppercase tracking-[0.35em]" style={{ color: p.accent }}>Vous êtes invité·e</p>
          {photoUrl ? (
            <img src={photoUrl} alt={`Photo de ${data.honoreeName || 'la personne fêtée'}`} className="mx-auto mt-[clamp(0.65rem,1.56vw,1rem)] h-[clamp(3.9rem,9.38vw,6rem)] w-[clamp(3.9rem,9.38vw,6rem)] rounded-full object-cover shadow-lg" style={{ border: `4px solid ${p.accent}` }} />
          ) : monogram('mx-auto mt-[clamp(0.65rem,1.56vw,1rem)] h-[clamp(3.9rem,9.38vw,6rem)] w-[clamp(3.9rem,9.38vw,6rem)]', 'text-[clamp(1.2188rem,2.93vw,1.875rem)]')}
          <h1 className="mt-[clamp(0.65rem,1.56vw,1rem)] text-[clamp(1.2188rem,2.93vw,1.875rem)] leading-tight" style={{ fontFamily: theme.fonts.display, fontWeight: 700 }}>
            {data.eventTitle || data.honoreeName}
          </h1>
          {dateLabel && <p className="mt-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold capitalize" style={{ fontFamily: theme.fonts.display }}>{dateLabel}</p>}
          {data.place && <p className="mt-[clamp(0.1625rem,0.39vw,0.25rem)]">📍 {data.place}</p>}
        </div>
      </section>
    );
  }

  const alignCls = layout === 'editorial' ? 'text-left' : layout === 'decale' ? 'text-left sm:ml-auto sm:w-[72%]' : 'text-center';

  const layoutInfo = layoutOf(theme);
  const infoCardStyle = layoutInfo.cards === 'flat'
    ? { borderTop: `2px solid ${p.accent}` }
    : layoutInfo.cards === 'framed'
      ? { background: p.card, border: `1px solid ${p.accent}55`, boxShadow: `0 0 0 4px ${withAlpha(p.accent, '14')}` }
      : { background: p.card, border: `1px solid ${p.accent}44` };
  const InfoCard = ({ icon, title, offset = false, children }) => (
    <motion.div {...(reduceMotion ? inViewStatic : inView)}>
      <Tilt disabled={reduceMotion} max={7} shape="card" className={`h-full ${offset ? 'sm:translate-y-[clamp(1rem,3vw,1.5rem)]' : ''}`}>
        <div className="h-full rounded-3xl p-[clamp(0.975rem,2.34vw,1.5rem)] shadow-md transition-shadow hover:shadow-xl" style={infoCardStyle}>
          <div className="text-[clamp(1.2188rem,2.93vw,1.875rem)]">{icon}</div>
          <h3 className="mt-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold" style={{ fontFamily: theme.fonts.display }}>{title}</h3>
          <div className="mt-[clamp(0.1625rem,0.39vw,0.25rem)]">{children}</div>
        </div>
      </Tilt>
    </motion.div>
  );

  return (
    <article style={{ backgroundColor: p.bg, color: p.ink, fontFamily: theme.fonts.body }}>
      {/* ── 1 · Bannière ── */}
      <header className="relative flex min-h-[clamp(32rem,88svh,54rem)] items-center overflow-hidden px-[clamp(0.8125rem,1.95vw,1.25rem)] py-[clamp(3.25rem,7.81vw,5rem)] sm:py-[clamp(3.9rem,9.38vw,6rem)]">
        <img ref={heroBgRef} src={theme.image} alt={theme.imageAlt} width="1280" height="720" loading="eager" fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ transform: 'scale(1.15)', willChange: 'transform' }} />
        <div className="absolute inset-0" style={{ background: isDark ? `linear-gradient(180deg, ${p.bg}55, ${p.bg}cc 55%, ${p.bg}f2)` : `linear-gradient(180deg, ${p.bg}66, ${p.bg}d9 60%, ${p.bg}f5)` }} />
        {opts.has('particules') && (
          <ErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <ParticleField motion={theme.motion} renforcé={renforcé} />
            </Suspense>
          </ErrorBoundary>
        )}
        <div className={`relative mx-auto w-full max-w-[clamp(18rem,92vw,48rem)] ${alignCls}`}>
          <motion.p {...(reduceMotion ? inViewStatic : inView)} className="text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold uppercase tracking-[0.35em]" style={{ color: p.accent }}>
            Vous êtes invité·e — {theme.name}
          </motion.p>
          {showPhoto ? (
            <Tilt disabled={reduceMotion || !opts.has('parallaxe')} max={10} className={`${layout === 'editorial' || layout === 'decale' ? 'mt-[clamp(0.975rem,2.34vw,1.5rem)] inline-block' : 'mx-auto mt-[clamp(0.975rem,2.34vw,1.5rem)]'}`}>
              <motion.img {...(reduceMotion ? inViewStatic : inView)} src={photoUrl} alt={`Photo de ${data.honoreeName || 'la personne fêtée'}`}
                className="h-[clamp(5.85rem,14.06vw,9rem)] w-[clamp(5.85rem,14.06vw,9rem)] rounded-full object-cover shadow-2xl sm:h-[clamp(7.15rem,17.19vw,11rem)] sm:w-[clamp(7.15rem,17.19vw,11rem)]"
                style={{ border: `4px solid ${p.accent}` }} />
            </Tilt>
          ) : (
            <Tilt disabled={reduceMotion || !opts.has('parallaxe')} max={10} className={layout === 'editorial' || layout === 'decale' ? 'mt-[clamp(0.975rem,2.34vw,1.5rem)] inline-block' : 'mx-auto mt-[clamp(0.975rem,2.34vw,1.5rem)]'}>
              <motion.div {...(reduceMotion ? inViewStatic : inView)}>
                {monogram('h-[clamp(5.85rem,14.06vw,9rem)] w-[clamp(5.85rem,14.06vw,9rem)] sm:h-[clamp(7.15rem,17.19vw,11rem)] sm:w-[clamp(7.15rem,17.19vw,11rem)]', 'text-[clamp(1.95rem,4.69vw,3rem)]')}
              </motion.div>
            </Tilt>
          )}
          <motion.h1 {...(reduceMotion ? inViewStatic : inView)} className="mt-[clamp(0.975rem,2.34vw,1.5rem)] text-[clamp(2.2rem,8.5vw,4rem)] leading-[1.05]" style={{ fontFamily: theme.fonts.display, fontWeight: 700 }}>
            {data.eventTitle || data.honoreeName}
          </motion.h1>
          {data.eventTitle && data.honoreeName && (
            <motion.p {...(reduceMotion ? inViewStatic : inView)} className="mt-[clamp(0.325rem,0.78vw,0.5rem)] text-[clamp(1.05rem,3.5vw,1.35rem)] italic" style={{ fontFamily: theme.fonts.display, color: p.accent }}>
              pour {data.honoreeName}
            </motion.p>
          )}
          {dateLabel && (
            <motion.p {...(reduceMotion ? inViewStatic : inView)} className="mt-[clamp(0.8125rem,1.95vw,1.25rem)] text-[clamp(1.125rem,4vw,1.25rem)] font-bold capitalize" style={{ fontFamily: theme.fonts.display }}>
              {dateLabel}
            </motion.p>
          )}
          {data.place && <motion.p {...(reduceMotion ? inViewStatic : inView)} className="mt-[clamp(0.2438rem,0.59vw,0.375rem)] opacity-90">📍 {data.place}</motion.p>}
          <motion.div {...(reduceMotion ? inViewStatic : inView)} className={`mt-[clamp(1.4625rem,3.52vw,2.25rem)] flex flex-wrap gap-[clamp(0.75rem,2.5vw,0.8125rem)] ${layout === 'editorial' || layout === 'decale' ? 'justify-start' : 'justify-center'}`}>
            <a href="#inviteme-rsvp" className="inline-flex min-h-[clamp(3rem,6vw,3.25rem)] items-center rounded-xl px-[clamp(1rem,3vw,1.375rem)] py-[clamp(0.625rem,2vw,0.75rem)] font-bold text-white shadow-xl transition hover:scale-105 hover:brightness-110" style={{ backgroundColor: p.accent }}>
              Confirmer ma présence
            </a>
            <CalendarButton data={data} theme={theme} />
          </motion.div>
        </div>
        <a href="#inviteme-infos" className="absolute bottom-[clamp(0.8125rem,1.95vw,1.25rem)] left-1/2 inline-flex min-h-[clamp(2.75rem,6vw,2.75rem)] -translate-x-1/2 items-center rounded-lg px-[clamp(0.75rem,2.5vw,0.875rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] text-[clamp(0.75rem,2.5vw,0.875rem)] font-bold opacity-80 transition hover:opacity-100" aria-label="Découvrir la page">
          Découvrir ↓
        </a>
      </header>

      {/* ── 2 · Infos pratiques ── */}
      <SectionShell theme={theme} band={layoutInfo.band === 'soft'} maxW="56rem" id="inviteme-infos"
        className="scroll-mt-[clamp(0.975rem,2.34vw,1.5rem)]">
        <p className={`text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold uppercase tracking-[0.35em] ${layoutInfo.align}`} style={{ color: p.accent }}>Tout ce qu'il faut savoir</p>
        <h2 className={`mt-[clamp(0.325rem,0.78vw,0.5rem)] text-[clamp(1.6rem,6vw,2.3rem)] ${layoutInfo.align}`} style={{ fontFamily: theme.fonts.display, fontWeight: 700 }}>Infos pratiques</h2>
        <div className={`mt-[clamp(1.3rem,3.12vw,2rem)] grid gap-[clamp(0.65rem,1.56vw,1rem)] sm:grid-cols-3 ${layoutInfo.align}`}>
          {data.eventDate && (
            <InfoCard icon="🗓️" title="Date">
              <p className="capitalize">{new Date(data.eventDate + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </InfoCard>
          )}
          <InfoCard icon="🕐" title="Heure" offset={layoutInfo.cards === 'offset'}>
            <p>{data.eventTime || 'Heure à confirmer'}</p>
          </InfoCard>
          {data.place && (
            <InfoCard icon="📍" title="Lieu">
              <p>{data.place}</p>
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.place)}`} target="_blank" rel="noreferrer"
                className="mt-[clamp(0.75rem,2.5vw,0.8125rem)] inline-flex min-h-[clamp(2.5rem,6vw,2.75rem)] items-center px-[clamp(0.25rem,1vw,0.25rem)] font-bold underline underline-offset-4 transition hover:brightness-110" style={{ color: p.accent }}>
                Ouvrir dans Maps →
              </a>
            </InfoCard>
          )}
        </div>
      </SectionShell>

      {/* ── 3 · Compte à rebours ── */}
      {isPast ? <PastEventBanner data={data} theme={theme} /> : target && <Countdown target={target} theme={theme} />}

      {/* ── 4 · Message de l'organisateur ── */}
      {data.message && (
        <SectionShell theme={theme} band={layoutInfo.band === 'soft'} maxW={layoutInfo.align === 'text-left' ? '56rem' : '42rem'}>
          <div className={layoutInfo.align === 'text-left' && layout === 'decale' ? 'sm:ml-auto sm:w-[72%]' : ''}>
            <p className={`text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold uppercase tracking-[0.35em] ${layoutInfo.align}`} style={{ color: p.accent }}>Un mot de l'organisateur</p>
            {layoutInfo.cards === 'framed' && <p className={`mt-[clamp(0.65rem,1.56vw,1rem)] text-[clamp(1.2188rem,2.93vw,1.875rem)] ${layoutInfo.align}`} style={{ color: p.accent }} aria-hidden="true">✦</p>}
            <motion.blockquote {...(reduceMotion ? inViewStatic : inView)}
              className={`mt-[clamp(0.8125rem,1.95vw,1.25rem)] text-[clamp(1rem,3.5vw,1.25rem)] leading-relaxed ${layoutInfo.align} ${layoutInfo.cards === 'playful' ? 'rounded-3xl p-[clamp(1rem,3vw,1.5rem)] shadow-md' : ''}`}
              style={{ fontFamily: theme.fonts.display, fontStyle: 'italic', ...(layoutInfo.cards === 'playful' ? { background: p.card, border: `1px solid ${p.accent}44` } : {}) }}>
              {layoutInfo.align === 'text-left' ? (
                <>{'« '}{data.message}{' »'}</>
              ) : (
                <>«&nbsp;{data.message}&nbsp;»</>
              )}
            </motion.blockquote>
            {layoutInfo.cards === 'framed' && <p className={`mt-[clamp(0.65rem,1.56vw,1rem)] text-[clamp(1.2188rem,2.93vw,1.875rem)] ${layoutInfo.align}`} style={{ color: p.accent }} aria-hidden="true">✦</p>}
          </div>
        </SectionShell>
      )}

      {/* ── 5 · Galerie (tarif Complet uniquement : la donnée n'existe pas sinon) ── */}
      {galerie.length > 0 && opts.has('galerie') && <GallerySection galerie={galerie} theme={theme} />}

      {/* ── 6 · Partage ── */}
      <SectionShell theme={theme} band={layoutInfo.band === 'soft'} maxW="48rem"
        className="pb-[clamp(2.6rem,6.25vw,4rem)] pt-[clamp(0.325rem,0.78vw,0.5rem)] sm:pb-[clamp(3.25rem,7.81vw,5rem)]">
        <div className="text-center">
          <h2 className="text-[clamp(1.4rem,5vw,1.9rem)]" style={{ fontFamily: theme.fonts.display, fontWeight: 700 }}>Partagez l'invitation</h2>
          <p className="mt-[clamp(0.325rem,0.78vw,0.5rem)] opacity-80">Transmettez ce lien à vos proches en un clic.</p>
          <div className="mt-[clamp(1.1375rem,2.73vw,1.75rem)]">
            <ShareRow data={data} theme={theme} />
          </div>
        </div>
      </SectionShell>

      {/* ── Barre d'action mobile (héros dépassé, RSVP hors écran) ── */}
      {!mini && showBar && (
        <div className="fixed inset-x-[clamp(0.8125rem,1.95vw,1.25rem)] bottom-[clamp(0.8125rem,1.95vw,1.25rem)] z-40 flex items-center gap-[clamp(0.5rem,1.5vw,0.75rem)] rounded-2xl border p-[clamp(0.5rem,1.5vw,0.75rem)] shadow-2xl backdrop-blur-md md:hidden"
          style={{ backgroundColor: withAlpha(p.card, 'ee'), borderColor: `${p.accent}44`, paddingBottom: 'max(clamp(0.5rem,1.5vw,0.75rem), env(safe-area-inset-bottom))' }}>
          <a href="#inviteme-rsvp" className="flex flex-1 items-center justify-center rounded-xl px-[clamp(1rem,3vw,1.375rem)] py-[clamp(0.625rem,2vw,0.75rem)] font-bold text-white shadow-lg transition hover:brightness-110" style={{ backgroundColor: p.accent }}>
            Confirmer ma présence
          </a>
          <button type="button" onClick={copyLink} aria-label="Copier le lien de l'invitation"
            className="inline-flex min-h-[clamp(2.75rem,6vw,3rem)] items-center justify-center rounded-xl px-[clamp(0.75rem,2.5vw,0.875rem)] font-bold shadow-lg transition hover:brightness-110"
            style={{ backgroundColor: p.accent, color: '#fff' }}>🔗</button>
        </div>
      )}
    </article>
  );
}

// Célébration finale (tarif Complet) : pluie de confettis après confirmation.
function Celebration({ theme }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 2600);
    return () => clearTimeout(t);
  }, []);
  if (!visible) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-50" aria-hidden="true">
      <Burst theme={theme} count={48} />
    </div>
  );
}

/** Pied de page invitée : message de l'organisateur + confirmation RSVP. */
export function RsvpSection({ invitation, turnstileSiteKey, onDone }) {
  const theme = themeById(invitation.themeId);
  const p = theme.palette;
  const [name, setName] = useState('');
  const [guests, setGuests] = useState(1);
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');

  const waDigits = useMemo(
    () => (invitation.whatsapp || '').replace(/[^\d]/g, ''),
    [invitation.whatsapp],
  );

  async function ensureTurnstile() {
    if (!turnstileSiteKey) return '';
    // Chargement du widget Cloudflare Turnstile (vérification serveur obligatoire,
    // voir Worker) — https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/
    if (!window.__turnstileReady) {
      await new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        s.async = true;
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
      });
      window.__turnstileReady = true;
    }
    return new Promise((resolve) => {
      const host = document.getElementById('turnstile-rsvp');
      if (!host) return resolve('');
      host.innerHTML = '';
      window.turnstile.render(host, {
        sitekey: turnstileSiteKey,
        callback: (tok) => { window.__lastTurnstile = tok; resolve(tok); },
        'expired-callback': () => resolve(''),
        'error-callback': () => resolve(''),
      });
      // Délai de sécurité : si le widget n'aboutit pas, on laisse l'API décider
      // (la limite par IP côté serveur protège déjà contre les abus).
      setTimeout(() => resolve(window.__lastTurnstile || ''), 6000);
    });
  }

  async function record() {
    const token = turnstileSiteKey ? await ensureTurnstile() : '';
    setTurnstileToken(token);
    await api.rsvp(invitation.slug, {
      guestName: name.trim(),
      guestsCount: Number(guests) || 1,
      message: message.trim() || undefined,
      consent: true,
      turnstileToken: token || undefined,
    });
  }

  async function handleSimple(e) {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      if (!valid()) return;
      await record();
      setSent(true);
      onDone?.();
    } catch (err) {
      setError(err.message || 'Impossible d’enregistrer votre confirmation pour le moment.');
    } finally { setBusy(false); }
  }

  async function handleWhatsApp() {
    setError('');
    if (!valid()) return;
    setBusy(true);
    try {
      // Dans les deux cas, le nombre de personnes s'ajoute au total du tableau de bord.
      await record();
      setSent(true);
      onDone?.();
      const text = encodeURIComponent(
        `Bonjour ! Je confirme ma présence (${Number(guests) || 1} personne(s) au total, avec : ${name.trim()}).` +
        (message.trim() ? ` ${message.trim()}` : ''),
      );
      // Le lien wa.me ne contient que le numéro de l'organisateur : l'invité
      // écrit depuis SON propre WhatsApp, son numéro n'est jamais saisi ni stocké ici.
      window.open(`https://wa.me/${waDigits}?text=${text}`, '_blank', 'noopener');
    } catch (err) {
      setError(err.message || 'Impossible d’enregistrer votre confirmation pour le moment.');
    } finally { setBusy(false); }
  }

  function valid() {
    if (name.trim().length < 2) { setError('Merci d’indiquer votre nom complet.'); return false; }
    const n = Number(guests);
    if (!Number.isInteger(n) || n < 1 || n > 30) { setError('Le nombre de personnes doit être compris entre 1 et 30.'); return false; }
    if (!consent) { setError('Merci de cocher la case de confirmation pour continuer.'); return false; }
    return true;
  }

  return (
    <section
      id="inviteme-rsvp"
      className="relative scroll-mt-[clamp(0.975rem,2.34vw,1.5rem)] px-[clamp(0.8125rem,1.95vw,1.25rem)] pb-[clamp(3.25rem,7.81vw,5rem)] pt-[clamp(0.65rem,1.56vw,1rem)]"
      style={{ backgroundColor: p.bg, color: p.ink, fontFamily: theme.fonts.body }}
    >
      <div className="mx-auto max-w-[clamp(18rem,92vw,36rem)] rounded-[clamp(1.25rem,4vw,1.625rem)] p-[clamp(1.1375rem,2.73vw,1.75rem)] shadow-2xl sm:p-[clamp(1.4625rem,3.52vw,2.25rem)]" style={{ background: p.card, border: `1px solid ${p.accent}55` }}>
        <h2 className="text-center text-[clamp(1.5rem,6vw,2rem)]" style={{ fontFamily: theme.fonts.display, fontWeight: 700 }}>
          Serez-vous des nôtres ?
        </h2>
        <p className="mt-[clamp(0.75rem,2.5vw,0.8125rem)] text-center leading-relaxed">
          « Bonjour ! Je serai très heureux·se de vous compter parmi nous.
          Dites-moi simplement qui vient — et si vous le souhaitez, laissez un petit message.
          Le reste se discute sur WhatsApp. À très vite ! »
        </p>

        {sent ? (
          <>
            {invitation.plan === 'complet' && <Celebration theme={theme} />}
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="mt-[clamp(0.975rem,2.34vw,1.5rem)] rounded-2xl bg-sarcelle px-[clamp(0.8125rem,1.95vw,1.25rem)] py-[clamp(0.65rem,1.56vw,1rem)] text-center font-bold text-white">
            Merci ! Votre présence est confirmée. L’organisateur la voit dès maintenant dans son tableau de bord.
            </motion.div>
          </>
        ) : (
          <form onSubmit={handleSimple} className="mt-[clamp(0.975rem,2.34vw,1.5rem)] space-y-[clamp(0.65rem,1.56vw,1rem)]">
            <div>
              <label htmlFor="rsvp-name" className="mb-[clamp(0.1625rem,0.39vw,0.25rem)] block text-[clamp(0.75rem,2.5vw,0.875rem)] font-bold">Votre nom complet</label>
              <input
                id="rsvp-name"
                className="w-full rounded-xl border-2 px-[clamp(0.65rem,1.56vw,1rem)] py-[clamp(0.75rem,2.5vw,0.8125rem)] text-[clamp(0.75rem,2.5vw,1rem)]"
                style={{ borderColor: `${p.accent}66`, background: 'transparent', color: p.ink }}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex. Mariama Ndiaye"
                autoComplete="name"
                required
              />
            </div>
            <div>
              <label htmlFor="rsvp-guests" className="mb-[clamp(0.1625rem,0.39vw,0.25rem)] block text-[clamp(0.75rem,2.5vw,0.875rem)] font-bold">
                Nombre de personnes (vous compris·e)
              </label>
              <input
                id="rsvp-guests"
                type="number" min="1" max="30" inputMode="numeric"
                className="w-full rounded-xl border-2 px-[clamp(0.65rem,1.56vw,1rem)] py-[clamp(0.75rem,2.5vw,0.8125rem)] text-[clamp(0.75rem,2.5vw,1rem)]"
                style={{ borderColor: `${p.accent}66`, background: 'transparent', color: p.ink }}
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                required
              />
              <p className="mt-[clamp(0.1625rem,0.39vw,0.25rem)] text-[clamp(0.75rem,2.5vw,0.875rem)] opacity-80">Par exemple 2, si vous venez avec une autre personne.</p>
            </div>
            <div>
              <label htmlFor="rsvp-msg" className="mb-[clamp(0.1625rem,0.39vw,0.25rem)] block text-[clamp(0.75rem,2.5vw,0.875rem)] font-bold">Un petit message pour l’organisateur ? (facultatif)</label>
              <textarea
                id="rsvp-msg"
                rows={3}
                maxLength={500}
                className="w-full rounded-xl border-2 px-[clamp(0.65rem,1.56vw,1rem)] py-[clamp(0.75rem,2.5vw,0.8125rem)] text-[clamp(0.75rem,2.5vw,1rem)]"
                style={{ borderColor: `${p.accent}66`, background: 'transparent', color: p.ink }}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Votre message restera sur WhatsApp si vous choisissez ce bouton ci-dessous."
              />
            </div>

            <label className="flex cursor-pointer items-start gap-[clamp(0.75rem,2.5vw,0.8125rem)] text-[clamp(0.75rem,2.5vw,0.875rem)] leading-snug">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-[clamp(0.1625rem,0.39vw,0.25rem)] h-6 w-6 shrink-0 accent-[#177e70]"
                required
              />
              <span>
                J’accepte que mon nom, le nombre de personnes et mon message éventuel soient visibles
                par l’organisateur jusqu’à la fin de l’événement (puis supprimés 7 jours après au plus tard).
              </span>
            </label>

            {turnstileSiteKey && <div id="turnstile-rsvp" className="min-h-[clamp(3.75rem,10vw,4.0625rem)]" />}
            {error && <p role="alert" className="rounded-xl bg-red-700 px-[clamp(0.65rem,1.56vw,1rem)] py-[clamp(0.75rem,2.5vw,0.8125rem)] text-[clamp(0.75rem,2.5vw,0.875rem)] font-bold text-white">{error}</p>}

            <div className="grid gap-[clamp(0.75rem,2.5vw,0.8125rem)] pt-[clamp(0.1625rem,0.39vw,0.25rem)]">
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl px-[clamp(1rem,3vw,1.375rem)] py-[clamp(0.625rem,2vw,0.75rem)] font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
                style={{ backgroundColor: p.accent }}
              >
                {busy ? 'Enregistrement…' : 'Confirmer ma présence'}
              </button>
              {waDigits && (
                <button
                  type="button"
                  onClick={handleWhatsApp}
                  disabled={busy}
                  className="rounded-xl bg-[#128c4a] px-[clamp(1rem,3vw,1.375rem)] py-[clamp(0.625rem,2vw,0.75rem)] font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
                >
                  Confirmer et écrire sur WhatsApp
                </button>
              )}
              <p className="text-center text-[clamp(0.75rem,3vw,0.8125rem)] opacity-75">
                Confirmer n’est jamais obligatoire : vous pouvez simplement profiter de la page.
                Aucun numéro de téléphone ne vous sera demandé ici.
              </p>
            </div>
          </form>
        )}
      </div>
      <p className="mt-[clamp(1.3rem,3.12vw,2rem)] text-center text-[clamp(0.75rem,2.5vw,0.875rem)] opacity-70">
        Invitation créée avec <strong>InviteMe</strong> — inviteme.cc
      </p>
    </section>
  );
}

export function GuestInvitationPage({ slug, turnstileSiteKey, go }) {
  const [state, setState] = useState({ loading: true });
  const [inv, setInv] = useState(null);
  const [opened, setOpened] = useState(false);

  // Chargement dans useEffect (et non useMemo : effet de bord, cleanup
  // d'annulation propre, pas de double appel en StrictMode).
  useEffect(() => {
    let alive = true;
    setState({ loading: true });
    api.getPublicInvitation(slug)
      .then((data) => { if (alive) { setInv(data); setState({ loading: false }); } })
      .catch(() => { if (alive) setState({ loading: false, error: true }); });
    return () => { alive = false; };
  }, [slug]);

  const retry = () => {
    setState({ loading: true });
    api.getPublicInvitation(slug)
      .then((data) => { setInv(data); setState({ loading: false }); })
      .catch(() => setState({ loading: false, error: true }));
  };

  if (state.loading) {
    return (
      <main className="flex min-h-[clamp(28rem,60svh,44rem)] items-center justify-center bg-papier px-[clamp(0.8125rem,1.95vw,1.25rem)] text-center">
        <p className="font-display text-[clamp(0.8125rem,1.95vw,1.25rem)]">Ouverture de votre invitation…</p>
      </main>
    );
  }
  if (state.error || !inv) {
    return (
      <main className="flex min-h-[clamp(30rem,70svh,48rem)] items-center justify-center bg-papier px-[clamp(0.8125rem,1.95vw,1.25rem)]">
        <div className="max-w-[clamp(18rem,92vw,28rem)] text-center">
          <p className="font-display text-[clamp(1.95rem,4.69vw,3rem)]">✉</p>
          <h1 className="mt-[clamp(0.65rem,1.56vw,1rem)] font-display text-[clamp(1.6rem,6vw,2.2rem)] font-bold leading-tight">Cette invitation n’est pas disponible</h1>
          <p className="mt-[clamp(0.75rem,2.5vw,0.8125rem)] text-encre-soft">
            Le lien est peut-être expiré, ou l’invitation n’a pas encore été publiée.
            Vérifiez le lien reçu, ou demandez à l’organisateur de vous le renvoyer.
          </p>
          <button onClick={retry} className="mt-[clamp(0.975rem,2.34vw,1.5rem)] inline-flex min-h-[clamp(3rem,7vw,3.25rem)] items-center rounded-xl bg-corail px-[clamp(1rem,3vw,1.375rem)] py-[clamp(0.625rem,2vw,0.75rem)] font-bold text-white hover:bg-corail-dark">
            Réessayer
          </button>
          <button onClick={() => go('/')} className="mt-[clamp(0.75rem,2.5vw,1rem)] ml-[clamp(0.75rem,2.5vw,1rem)] inline-block rounded-xl border-2 border-encre px-[clamp(1rem,3vw,1.375rem)] py-[clamp(0.625rem,2vw,0.75rem)] font-bold hover:bg-encre hover:text-papier">
            Créer ma propre invitation
          </button>
        </div>
      </main>
    );
  }

  const renforcé = inv.plan === 'complet';
  const Opening = openingFor(inv.themeId);
  const showContent = opened || !Opening;
  return (
    <main>
      {!showContent && (
        <Suspense fallback={null}>
          <Opening data={inv} theme={themeById(inv.themeId)} onOpen={() => setOpened(true)} />
        </Suspense>
      )}
      {showContent && (
        <>
          <InvitationHero data={inv} renforcé={renforcé} planId={inv.plan} />
          <RsvpSection invitation={inv} turnstileSiteKey={turnstileSiteKey} />
        </>
      )}
    </main>
  );
}
