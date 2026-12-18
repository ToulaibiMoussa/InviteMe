// ─────────────────────────────────────────────────────────────────────────────
// La page d'invitation vue par l'invité (et l'aperçu du créateur).
// Chaque thème a son propre univers : image de fond, polices, palette,
// mouvement décoratif (canvas 3D léger) et disposition — jamais la même
// mise en page recolorée. Les invités ne peuvent rien modifier sur la page.
// ─────────────────────────────────────────────────────────────────────────────
import { lazy, Suspense, useMemo, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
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

/** Rendu "page d'invitation" (sans le formulaire, réutilisable en aperçu). */
export function InvitationHero({ data, renforcé = false, mini = false }) {
  const theme = themeById(data.themeId);
  const p = theme.palette;
  const isDark = ['#0d1526', '#101d33', '#2a0f12', '#123a4d'].includes(p.bg);
  const layout = theme.layout;

  const photoUrl = data.photos?.main || data.photoUrl || null;
  const galerie = data.photos?.galerie || data.galerieUrls || [];

  // ── Carte 3D qui s'incline sous le pointeur (souris uniquement) ──
  // La carte réagit comme un objet tenu en main ; photo/titre sont des
  // couches en translateZ pour la vraie profondeur. Désactivée en aperçu
  // mini, au tactile (pas de pointeur fin) et si l'utilisateur a demandé
  // de réduire les animations — les valeurs restent alors à 0.
  const reduceMotion = useReducedMotion();
  const tiltEnabled = !mini && !reduceMotion;
  const rotateXMV = useMotionValue(0);
  const rotateYMV = useMotionValue(0);
  const rotateX = useSpring(rotateXMV, { stiffness: 160, damping: 20, mass: 0.6 });
  const rotateY = useSpring(rotateYMV, { stiffness: 160, damping: 20, mass: 0.6 });
  const onTilt = (e) => {
    if (!tiltEnabled || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    rotateYMV.set(((e.clientX - r.left) / r.width - 0.5) * 9);
    rotateXMV.set(-((e.clientY - r.top) / r.height - 0.5) * 7);
  };
  const onTiltEnd = () => { rotateXMV.set(0); rotateYMV.set(0); };

  const reveal = {
    initial: { opacity: 0, y: mini ? 8 : 24 },
    animate: { opacity: 1, y: 0 },
  };

  return (
    <section
      className="relative overflow-hidden"
      style={{
        backgroundColor: p.bg,
        color: p.ink,
        fontFamily: theme.fonts.body,
      }}
    >
      {/* Image de fond du thème (jamais un simple aplat) */}
      <img
        src={theme.image}
        alt={theme.imageAlt}
        className="absolute inset-0 h-full w-full object-cover"
        loading={mini ? 'lazy' : 'eager'}
      />
      <div
        className="absolute inset-0"
        style={{
          background: isDark
            ? `linear-gradient(180deg, ${p.bg}55, ${p.bg}cc 55%, ${p.bg}f2)`
            : `linear-gradient(180deg, ${p.bg}33, ${p.bg}b8 60%, ${p.bg}f5)`,
        }}
      />
      <ErrorBoundary fallback={null}>
        <Suspense fallback={null}>
          <ParticleField motion={theme.motion} renforcé={renforcé} />
        </Suspense>
      </ErrorBoundary>

      <div
        onPointerMove={onTilt}
        onPointerLeave={onTiltEnd}
        className={`relative mx-auto ${mini ? 'px-5 py-8' : 'px-5 py-16 sm:py-24'} ${layout === 'decale' ? 'max-w-3xl' : 'max-w-3xl'}${mini ? '' : ' [perspective:1100px]'}`}
      >
        {!mini && (
          <div
            aria-hidden="true"
            className="absolute inset-x-3 bottom-1 top-14 rounded-[26px] border-2 opacity-70 sm:inset-x-7 sm:top-16"
            style={{ borderColor: `${p.accent}77`, background: `${p.accent}12`, transform: 'rotate(-3deg)' }}
          />
        )}
        <motion.div
          {...reveal}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className={
            layout === 'editorial'
              ? 'text-left'
              : layout === 'decale'
                ? 'ml-auto w-full sm:w-[72%] text-left'
                : 'text-center'
          }
          style={{
            background: p.card,
            borderRadius: mini ? 18 : 26,
            padding: mini ? '1.6rem 1.4rem' : '2.8rem 2.2rem',
            boxShadow: '0 24px 60px rgba(0,0,0,0.22)',
            border: `1px solid ${p.accent}55`,
            backdropFilter: 'blur(3px)',
            position: 'relative',
            zIndex: 10,
            rotateX,
            rotateY,
            transformStyle: 'preserve-3d',
          }}
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ borderRadius: mini ? 18 : 26, background: 'linear-gradient(115deg, transparent 32%, rgba(255,255,255,0.13) 47%, transparent 62%)', transform: 'translateZ(2px)' }} />
          <div style={{ transform: 'translateZ(22px)' }}>
            <motion.p
              {...reveal}
              transition={{ delay: 0.1, duration: 0.6 }}
              className="text-[11px] font-bold uppercase tracking-[0.35em]"
              style={{ color: p.accent }}
            >
              Vous êtes invité·e
            </motion.p>
          </div>

          <div style={{ transform: 'translateZ(55px)' }}>
          {photoUrl ? (
            <motion.img
              {...reveal}
              transition={{ delay: 0.2, duration: 0.6 }}
              src={photoUrl}
              alt={`Photo de ${data.honoreeName || 'la personne fêtée'}`}
              className={`${mini ? 'mt-4 h-24 w-24' : 'mt-6 h-36 w-36 sm:h-44 sm:w-44'} mx-auto rounded-full object-cover shadow-lg`}
              style={{ border: `4px solid ${p.accent}` }}
            />
          ) : (
            <motion.div
              {...reveal}
              transition={{ delay: 0.2, duration: 0.6 }}
              className={`${mini ? 'mt-4 h-24 w-24 text-3xl' : 'mt-6 h-36 w-36 sm:h-44 sm:w-44 text-5xl'} mx-auto flex items-center justify-center rounded-full font-bold shadow-lg`}
              style={{
                background: `linear-gradient(145deg, ${p.soft}, ${p.accent}33)`,
                color: p.ink,
                border: `4px solid ${p.accent}`,
                fontFamily: theme.fonts.display,
              }}
              aria-hidden="true"
            >
              {initials(data.honoreeName || data.eventTitle)}
            </motion.div>
          )}
          </div>

          <div style={{ transform: 'translateZ(38px)' }}>
            <motion.h1
              {...reveal}
              transition={{ delay: 0.3, duration: 0.7 }}
              className={`${mini ? 'mt-4 text-3xl' : 'mt-6 text-[clamp(2.1rem,8.5vw,3.75rem)]'} leading-[1.05]`}
              style={{ fontFamily: theme.fonts.display, fontWeight: 700 }}
            >
              {data.eventTitle || data.honoreeName}
            </motion.h1>
          </div>

          {data.eventTitle && data.honoreeName && (
            <motion.p
              {...reveal}
              transition={{ delay: 0.38, duration: 0.6 }}
              className="mt-2 text-[clamp(1.05rem,3.5vw,1.35rem)] italic"
              style={{ fontFamily: theme.fonts.display, color: p.accent }}
            >
              pour {data.honoreeName}
            </motion.p>
          )}

          {data.message && (
            <motion.p
              {...reveal}
              transition={{ delay: 0.45, duration: 0.6 }}
              className={`${mini ? 'text-base' : 'text-lg'} mx-auto mt-5 max-w-xl leading-relaxed whitespace-pre-line`}
            >
              {data.message}
            </motion.p>
          )}

          <motion.div
            {...reveal}
            transition={{ delay: 0.55, duration: 0.6 }}
            className={`mt-7 space-y-1.5 ${layout === 'editorial' || layout === 'decale' ? 'text-left' : 'text-center'}`}
          >
            {formatDateFR(data.eventDate, data.eventTime) && (
              <p className="font-bold capitalize" style={{ fontFamily: theme.fonts.display, fontSize: mini ? '1.05rem' : '1.25rem' }}>
                {formatDateFR(data.eventDate, data.eventTime)}
              </p>
            )}
            {data.place && <p className="opacity-90">📍 {data.place}</p>}
          </motion.div>

          {galerie.length > 0 && (
            <motion.div
              {...reveal}
              transition={{ delay: 0.65, duration: 0.6 }}
              className="mt-8 grid grid-cols-3 gap-3"
            >
              {galerie.slice(0, 3).map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt={`Photo supplémentaire ${i + 1}`}
                  className="aspect-square w-full rounded-2xl object-cover shadow"
                  style={{ border: `2px solid ${p.accent}66` }}
                  loading="lazy"
                />
              ))}
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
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
      className="relative px-5 pb-20 pt-4"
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
