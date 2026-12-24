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
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { themeById } from '../config/catalog.js';

// three.js (via ParticleField) est chargé à la demande : la page s'affiche
// d'abord, les particules décoratives arrivent ensuite sans bloquer le texte.
const ParticleField = lazy(() => import('../three/ParticleField.jsx'));
import { api } from '../lib/api.js';
import ErrorBoundary from '../lib/ErrorBoundary.jsx';

export function formatDateFR(dateStr, timeStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T12:00:00');
  if (Number.isNaN(d.getTime())) return dateStr;
  const label = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return timeStr ? `${label} · ${timeStr}` : label;
}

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

// ── Compte à rebours ─────────────────────────────────────────────────────────
function Countdown({ target, theme }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = target.getTime() - now.getTime();
  if (diff <= 0) return null;
  const units = [
    { v: Math.floor(diff / 86400000), l: 'Jours' },
    { v: Math.floor((diff % 86400000) / 3600000), l: 'Heures' },
    { v: Math.floor((diff % 3600000) / 60000), l: 'Minutes' },
    { v: Math.floor((diff % 60000) / 1000), l: 'Secondes' },
  ];
  const p = theme.palette;
  return (
    <section className="px-5 py-14 sm:py-16" style={{ backgroundColor: p.bg, color: p.ink, fontFamily: theme.fonts.body }}>
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.35em]" style={{ color: p.accent }}>Plus que</p>
        <h2 className="mt-2 text-[clamp(1.6rem,6vw,2.3rem)]" style={{ fontFamily: theme.fonts.display, fontWeight: 700 }}>avant le grand jour</h2>
        <div className="mt-8 grid grid-cols-4 gap-2.5 sm:gap-4">
          {units.map((u) => (
            <div key={u.l} className="rounded-2xl px-1 py-4 shadow-md sm:py-6" style={{ background: p.card, border: `1px solid ${p.accent}44` }}>
              <div className="text-2xl font-bold tabular-nums sm:text-4xl" style={{ fontFamily: theme.fonts.display, color: p.accent }}>
                {pad2(u.v)}
              </div>
              <div className="mt-1 text-[10px] font-bold uppercase tracking-widest opacity-80 sm:text-xs">{u.l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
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
      className="inline-flex min-h-[48px] items-center gap-2 rounded-full px-6 py-3 font-bold shadow-lg transition hover:brightness-110"
      style={{ background: theme.palette.card, color: theme.palette.ink, border: `2px solid ${theme.palette.accent}` }}>
      📅 Ajouter au calendrier
    </button>
  );
}

// ── Partage (lien + WhatsApp + Facebook) ──────────────────────────────────────
function ShareRow({ data, theme }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== 'undefined' ? window.location.href : '';
  const text = `Vous êtes invité·e : ${data.eventTitle || data.honoreeName || 'Invitation'} — ${formatDateFR(data.eventDate, data.eventTime)}${data.place ? ` · ${data.place}` : ''}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); } catch { /* presse-papiers indisponible : rien à signaler */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <a href={`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`} target="_blank" rel="noreferrer"
        className="inline-flex min-h-[48px] items-center rounded-full bg-[#128c4a] px-6 py-3 font-bold text-white shadow-lg transition hover:brightness-110">
        💬 WhatsApp
      </a>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer"
        className="inline-flex min-h-[48px] items-center rounded-full bg-[#1877F2] px-6 py-3 font-bold text-white shadow-lg transition hover:brightness-110">
        👍 Facebook
      </a>
      <button type="button" onClick={copy}
        className="inline-flex min-h-[48px] items-center rounded-full px-6 py-3 font-bold text-white shadow-lg transition hover:brightness-110"
        style={{ backgroundColor: theme.palette.accent }}>
        {copied ? '✅ Lien copié !' : '🔗 Copier le lien'}
      </button>
    </div>
  );
}

// ── Galerie + visionneuse plein écran ─────────────────────────────────────────
function GallerySection({ galerie, theme }) {
  const [open, setOpen] = useState(null);
  const p = theme.palette;
  return (
    <section className="px-5 py-14 sm:py-16" style={{ backgroundColor: p.bg, color: p.ink, fontFamily: theme.fonts.body }}>
      <div className="mx-auto max-w-4xl">
        <p className="text-center text-[11px] font-bold uppercase tracking-[0.35em]" style={{ color: p.accent }}>Souvenirs</p>
        <h2 className="mt-2 text-center text-[clamp(1.6rem,6vw,2.3rem)]" style={{ fontFamily: theme.fonts.display, fontWeight: 700 }}>La galerie</h2>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {galerie.map((src, i) => (
            <button key={i} type="button" onClick={() => setOpen(i)} aria-label={`Agrandir la photo ${i + 1}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl shadow-md transition hover:shadow-xl">
              <img src={src} alt={`Photo de la galerie ${i + 1}`} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" loading="lazy" />
            </button>
          ))}
        </div>
      </div>
      {open !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={() => setOpen(null)} role="dialog" aria-modal="true" aria-label="Photo agrandie">
          <button type="button" className="absolute right-4 top-4 text-3xl font-bold text-white" onClick={() => setOpen(null)} aria-label="Fermer">✕</button>
          <button type="button" className="absolute left-2 px-3 text-4xl text-white sm:left-4" aria-label="Photo précédente"
            onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + galerie.length) % galerie.length); }}>‹</button>
          <img src={galerie[open]} alt="Photo agrandie" className="max-h-[85vh] max-w-[90vw] rounded-xl shadow-2xl" />
          <button type="button" className="absolute right-2 px-3 text-4xl text-white sm:right-4" aria-label="Photo suivante"
            onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % galerie.length); }}>›</button>
        </div>
      )}
    </section>
  );
}

const inView = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.7, ease: 'easeOut' },
};

/** Landing page de l'invitation : bannière, infos, compte à rebours,
 *  message, galerie et partage. Le RSVP reste dans RsvpSection. */
export function InvitationHero({ data, renforcé = false, mini = false }) {
  const theme = themeById(data.themeId);
  const p = theme.palette;
  const isDark = ['#0d1526', '#101d33', '#2a0f12', '#123a4d'].includes(p.bg);
  const layout = theme.layout;
  const photoUrl = data.photos?.main || data.photoUrl || null;
  const galerie = data.photos?.galerie || data.galerieUrls || [];
  const target = useMemo(() => countdownTarget(data.eventDate, data.eventTime), [data.eventDate, data.eventTime]);
  const dateLabel = formatDateFR(data.eventDate, data.eventTime);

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
      <section className="relative overflow-hidden px-5 py-8" style={{ backgroundColor: p.bg, color: p.ink, fontFamily: theme.fonts.body }}>
        <img src={theme.image} alt={theme.imageAlt} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0" style={{ background: isDark ? `linear-gradient(180deg, ${p.bg}55, ${p.bg}cc 55%, ${p.bg}f2)` : `linear-gradient(180deg, ${p.bg}33, ${p.bg}b8 60%, ${p.bg}f5)` }} />
        <div className="relative text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.35em]" style={{ color: p.accent }}>Vous êtes invité·e</p>
          {photoUrl ? (
            <img src={photoUrl} alt={`Photo de ${data.honoreeName || 'la personne fêtée'}`} className="mx-auto mt-4 h-24 w-24 rounded-full object-cover shadow-lg" style={{ border: `4px solid ${p.accent}` }} />
          ) : monogram('mx-auto mt-4 h-24 w-24', 'text-3xl')}
          <h1 className="mt-4 text-3xl leading-tight" style={{ fontFamily: theme.fonts.display, fontWeight: 700 }}>
            {data.eventTitle || data.honoreeName}
          </h1>
          {dateLabel && <p className="mt-3 font-bold capitalize" style={{ fontFamily: theme.fonts.display }}>{dateLabel}</p>}
          {data.place && <p className="mt-1">📍 {data.place}</p>}
        </div>
      </section>
    );
  }

  const alignCls = layout === 'editorial' ? 'text-left' : layout === 'decale' ? 'text-left sm:ml-auto sm:w-[72%]' : 'text-center';

  return (
    <article style={{ backgroundColor: p.bg, color: p.ink, fontFamily: theme.fonts.body }}>
      {/* ── 1 · Bannière ── */}
      <header className="relative flex min-h-[88vh] items-center overflow-hidden px-5 py-20 sm:py-24">
        <img src={theme.image} alt={theme.imageAlt} className="absolute inset-0 h-full w-full object-cover" loading="eager" />
        <div className="absolute inset-0" style={{ background: isDark ? `linear-gradient(180deg, ${p.bg}55, ${p.bg}cc 55%, ${p.bg}f2)` : `linear-gradient(180deg, ${p.bg}33, ${p.bg}b8 60%, ${p.bg}f5)` }} />
        <ErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <ParticleField motion={theme.motion} renforcé={renforcé} />
          </Suspense>
        </ErrorBoundary>
        <div className={`relative mx-auto w-full max-w-3xl ${alignCls}`}>
          <motion.p {...inView} className="text-[11px] font-bold uppercase tracking-[0.35em]" style={{ color: p.accent }}>
            Vous êtes invité·e — {theme.name}
          </motion.p>
          {photoUrl ? (
            <motion.img {...inView} src={photoUrl} alt={`Photo de ${data.honoreeName || 'la personne fêtée'}`}
              className={`${layout === 'editorial' || layout === 'decale' ? 'mt-6' : 'mx-auto mt-6'} h-36 w-36 rounded-full object-cover shadow-2xl sm:h-44 sm:w-44`}
              style={{ border: `4px solid ${p.accent}` }} />
          ) : (
            <motion.div {...inView} className={layout === 'editorial' || layout === 'decale' ? 'mt-6' : 'mx-auto mt-6'}>
              {monogram('h-36 w-36 sm:h-44 sm:w-44', 'text-5xl')}
            </motion.div>
          )}
          <motion.h1 {...inView} className="mt-6 text-[clamp(2.2rem,8.5vw,4rem)] leading-[1.05]" style={{ fontFamily: theme.fonts.display, fontWeight: 700 }}>
            {data.eventTitle || data.honoreeName}
          </motion.h1>
          {data.eventTitle && data.honoreeName && (
            <motion.p {...inView} className="mt-2 text-[clamp(1.05rem,3.5vw,1.35rem)] italic" style={{ fontFamily: theme.fonts.display, color: p.accent }}>
              pour {data.honoreeName}
            </motion.p>
          )}
          {dateLabel && (
            <motion.p {...inView} className="mt-5 font-bold capitalize" style={{ fontFamily: theme.fonts.display, fontSize: '1.25rem' }}>
              {dateLabel}
            </motion.p>
          )}
          {data.place && <motion.p {...inView} className="mt-1.5 opacity-90">📍 {data.place}</motion.p>}
          <motion.div {...inView} className={`mt-9 flex flex-wrap gap-3 ${layout === 'editorial' || layout === 'decale' ? 'justify-start' : 'justify-center'}`}>
            <a href="#inviteme-rsvp" className="inline-flex min-h-[52px] items-center rounded-full px-8 py-3.5 font-bold text-white shadow-xl transition hover:scale-105 hover:brightness-110" style={{ backgroundColor: p.accent }}>
              Confirmer ma présence
            </a>
            <CalendarButton data={data} theme={theme} />
          </motion.div>
        </div>
        <a href="#inviteme-infos" className="absolute bottom-5 left-1/2 -translate-x-1/2 text-sm font-bold opacity-80 transition hover:opacity-100" aria-label="Découvrir la page">
          Découvrir ↓
        </a>
      </header>

      {/* ── 2 · Infos pratiques ── */}
      <section id="inviteme-infos" className="scroll-mt-6 px-5 py-14 sm:py-16">
        <div className="mx-auto max-w-4xl">
          <p className="text-center text-[11px] font-bold uppercase tracking-[0.35em]" style={{ color: p.accent }}>Tout ce qu'il faut savoir</p>
          <h2 className="mt-2 text-center text-[clamp(1.6rem,6vw,2.3rem)]" style={{ fontFamily: theme.fonts.display, fontWeight: 700 }}>Infos pratiques</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {data.eventDate && (
              <motion.div {...inView} className="rounded-3xl p-6 shadow-md" style={{ background: p.card, border: `1px solid ${p.accent}44` }}>
                <div className="text-3xl">🗓️</div>
                <h3 className="mt-3 font-bold" style={{ fontFamily: theme.fonts.display }}>Date</h3>
                <p className="mt-1 capitalize">{new Date(data.eventDate + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </motion.div>
            )}
            <motion.div {...inView} className="rounded-3xl p-6 shadow-md" style={{ background: p.card, border: `1px solid ${p.accent}44` }}>
              <div className="text-3xl">🕐</div>
              <h3 className="mt-3 font-bold" style={{ fontFamily: theme.fonts.display }}>Heure</h3>
              <p className="mt-1">{data.eventTime || 'Heure à confirmer'}</p>
            </motion.div>
            {data.place && (
              <motion.div {...inView} className="rounded-3xl p-6 shadow-md" style={{ background: p.card, border: `1px solid ${p.accent}44` }}>
                <div className="text-3xl">📍</div>
                <h3 className="mt-3 font-bold" style={{ fontFamily: theme.fonts.display }}>Lieu</h3>
                <p className="mt-1">{data.place}</p>
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.place)}`} target="_blank" rel="noreferrer"
                  className="mt-3 inline-block font-bold underline underline-offset-4 transition hover:brightness-110" style={{ color: p.accent }}>
                  Ouvrir dans Maps →
                </a>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* ── 3 · Compte à rebours ── */}
      {target && <Countdown target={target} theme={theme} />}

      {/* ── 4 · Message de l'organisateur ── */}
      {data.message && (
        <section className="px-5 py-14 sm:py-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.35em]" style={{ color: p.accent }}>Un mot de l'organisateur</p>
            <motion.blockquote {...inView} className="mt-5 text-lg leading-relaxed sm:text-xl" style={{ fontFamily: theme.fonts.display, fontStyle: 'italic' }}>
              «&nbsp;{data.message}&nbsp;»
            </motion.blockquote>
          </div>
        </section>
      )}

      {/* ── 5 · Galerie (tarif Complet uniquement : la donnée n'existe pas sinon) ── */}
      {galerie.length > 0 && <GallerySection galerie={galerie} theme={theme} />}

      {/* ── 6 · Partage ── */}
      <section className="px-5 pb-16 pt-2 sm:pb-20">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-[clamp(1.4rem,5vw,1.9rem)]" style={{ fontFamily: theme.fonts.display, fontWeight: 700 }}>Partagez l'invitation</h2>
          <p className="mt-2 opacity-80">Transmettez ce lien à vos proches en un clic.</p>
          <div className="mt-7">
            <ShareRow data={data} theme={theme} />
          </div>
        </div>
      </section>
    </article>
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
      className="relative scroll-mt-6 px-5 pb-20 pt-4"
      style={{ backgroundColor: p.bg, color: p.ink, fontFamily: theme.fonts.body }}
    >
      <div className="mx-auto max-w-xl rounded-[26px] p-7 shadow-2xl sm:p-9" style={{ background: p.card, border: `1px solid ${p.accent}55` }}>
        <h2 className="text-center text-[clamp(1.5rem,6vw,2rem)]" style={{ fontFamily: theme.fonts.display, fontWeight: 700 }}>
          Serez-vous des nôtres ?
        </h2>
        <p className="mt-3 text-center leading-relaxed">
          « Bonjour ! Je serai très heureux·se de vous compter parmi nous.
          Dites-moi simplement qui vient — et si vous le souhaitez, laissez un petit message.
          Le reste se discute sur WhatsApp. À très vite ! »
        </p>

        {sent ? (
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="mt-6 rounded-2xl bg-sarcelle px-5 py-4 text-center font-bold text-white">
            Merci ! Votre présence est confirmée. L’organisateur la voit dès maintenant dans son tableau de bord.
          </motion.div>
        ) : (
          <form onSubmit={handleSimple} className="mt-6 space-y-4">
            <div>
              <label htmlFor="rsvp-name" className="mb-1 block text-sm font-bold">Votre nom complet</label>
              <input
                id="rsvp-name"
                className="w-full rounded-xl border-2 px-4 py-3 text-base"
                style={{ borderColor: `${p.accent}66`, background: 'transparent', color: p.ink }}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex. Mariama Ndiaye"
                autoComplete="name"
                required
              />
            </div>
            <div>
              <label htmlFor="rsvp-guests" className="mb-1 block text-sm font-bold">
                Nombre de personnes (vous compris·e)
              </label>
              <input
                id="rsvp-guests"
                type="number" min="1" max="30"
                className="w-full rounded-xl border-2 px-4 py-3 text-base"
                style={{ borderColor: `${p.accent}66`, background: 'transparent', color: p.ink }}
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                required
              />
              <p className="mt-1 text-sm opacity-80">Par exemple 2, si vous venez avec une autre personne.</p>
            </div>
            <div>
              <label htmlFor="rsvp-msg" className="mb-1 block text-sm font-bold">Un petit message pour l’organisateur ? (facultatif)</label>
              <textarea
                id="rsvp-msg"
                rows={3}
                maxLength={500}
                className="w-full rounded-xl border-2 px-4 py-3 text-base"
                style={{ borderColor: `${p.accent}66`, background: 'transparent', color: p.ink }}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Votre message restera sur WhatsApp si vous choisissez ce bouton ci-dessous."
              />
            </div>

            <label className="flex cursor-pointer items-start gap-3 text-sm leading-snug">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-[#177e70]"
                required
              />
              <span>
                J’accepte que mon nom, le nombre de personnes et mon message éventuel soient visibles
                par l’organisateur jusqu’à la fin de l’événement (puis supprimés 7 jours après au plus tard).
              </span>
            </label>

            {turnstileSiteKey && <div id="turnstile-rsvp" className="min-h-[65px]" />}
            {error && <p role="alert" className="rounded-xl bg-red-700 px-4 py-3 text-sm font-bold text-white">{error}</p>}

            <div className="grid gap-3 pt-1">
              <button
                type="submit"
                disabled={busy}
                className="rounded-full px-6 py-3.5 font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
                style={{ backgroundColor: p.accent }}
              >
                {busy ? 'Enregistrement…' : 'Confirmer ma présence'}
              </button>
              {waDigits && (
                <button
                  type="button"
                  onClick={handleWhatsApp}
                  disabled={busy}
                  className="rounded-full bg-[#128c4a] px-6 py-3.5 font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
                >
                  Confirmer et écrire sur WhatsApp
                </button>
              )}
              <p className="text-center text-[13px] opacity-75">
                Confirmer n’est jamais obligatoire : vous pouvez simplement profiter de la page.
                Aucun numéro de téléphone ne vous sera demandé ici.
              </p>
            </div>
          </form>
        )}
      </div>
      <p className="mt-8 text-center text-sm opacity-70">
        Invitation créée avec <strong>InviteMe</strong> — inviteme.cc
      </p>
    </section>
  );
}

export function GuestInvitationPage({ slug, turnstileSiteKey }) {
  const [state, setState] = useState({ loading: true });
  const [inv, setInv] = useState(null);

  useMemo(() => {
    let alive = true;
    api.getPublicInvitation(slug)
      .then((data) => { if (alive) { setInv(data); setState({ loading: false }); } })
      .catch(() => { if (alive) setState({ loading: false, error: true }); });
    return () => { alive = false; };
  }, [slug]);

  if (state.loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-papier px-5 text-center">
        <p className="font-display text-xl">Ouverture de votre invitation…</p>
      </main>
    );
  }
  if (state.error || !inv) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-papier px-5">
        <div className="max-w-md text-center">
          <p className="font-display text-5xl">✉</p>
          <h1 className="mt-4 font-display text-[clamp(1.6rem,6vw,2.2rem)] font-bold leading-tight">Cette invitation n’est pas disponible</h1>
          <p className="mt-3 text-encre-soft">
            Le lien est peut-être expiré, ou l’invitation n’a pas encore été publiée.
            Vérifiez le lien reçu, ou demandez à l’organisateur de vous le renvoyer.
          </p>
          <a href="/" className="mt-6 inline-block rounded-full bg-corail px-6 py-3 font-bold text-white hover:bg-corail-dark">
            Créer ma propre invitation
          </a>
        </div>
      </main>
    );
  }

  const renforcé = inv.plan === 'complet';
  return (
    <main>
      <InvitationHero data={inv} renforcé={renforcé} />
      <RsvpSection invitation={inv} turnstileSiteKey={turnstileSiteKey} />
    </main>
  );
}
