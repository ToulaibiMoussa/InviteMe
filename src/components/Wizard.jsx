// ─────────────────────────────────────────────────────────────────────────────
// Bloc 4 — Parcours de création en 5 étapes.
// 1 Tarif · 2 Catégorie + thème · 3 Formulaire (options verrouillées selon le
// tarif, en toute honnêteté) · 4 Aperçu gratuit · 5 Paiement SasPay.
// Le compte (e-mail + mot de passe) n'est créé qu'à l'étape 5, au paiement.
// ─────────────────────────────────────────────────────────────────────────────
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CATEGORIES, PLANS, THEMES, planById, priceOf, formatFCFA, LOCK_NOTES, themesOfCategory, themeById } from '../config/catalog.js';
import { api } from '../lib/api.js';
import { sessionGet, sessionSet, sessionRemove } from '../lib/storage.js';
import { compressImage, validateImageFile, blobToDataUrl, MAX_IMAGE_BYTES, MAX_DIMENSION } from '../lib/images.js';
import { InvitationHero } from './InvitationView.jsx';

const STEPS = ['Tarif', 'Thème', 'Vos informations', 'Aperçu gratuit', 'Paiement'];
const LS_KEY = 'inviteme_draft_v1';

function PhotoPicker({ label, hint, lockedNote, blob, previewUrl, onFile, disabled }) {
  const [error, setError] = useState('');
  async function handle(e) {
    const file = e.target.files?.[0];
    setError('');
    if (!file) return;
    const v = validateImageFile(file);
    if (v) { setError(v); return; }
    try {
      const compressed = await compressImage(file);
      onFile(compressed, await blobToDataUrl(compressed));
    } catch (err) {
      setError(err.message);
    }
    e.target.value = '';
  }
  return (
    <fieldset className="rounded-2xl border-2 border-ligne bg-creme p-[clamp(0.65rem,1.56vw,1rem)]" disabled={disabled}>
      <legend className="px-[clamp(0.325rem,0.78vw,0.5rem)] text-[clamp(0.5687rem,1.37vw,0.875rem)] font-bold">{label}</legend>
      {hint && <p className="mb-[clamp(0.4875rem,1.17vw,0.75rem)] text-[clamp(0.75rem,2.75vw,0.8125rem)] text-encre-soft">{hint}</p>}
      <div className="flex flex-wrap items-start gap-[clamp(0.65rem,1.56vw,1rem)]">
        <div className="h-[clamp(3.9rem,9.38vw,6rem)] w-[clamp(3.9rem,9.38vw,6rem)] shrink-0 overflow-hidden rounded-2xl bg-papier ring-1 ring-ligne">
          {previewUrl ? (
            <img src={previewUrl} alt="Aperçu de la photo choisie" className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full place-items-center px-[clamp(0.325rem,0.78vw,0.5rem)] text-center text-[clamp(0.4875rem,1.17vw,0.75rem)] font-bold text-encre-soft">Aucune photo</div>
          )}
        </div>
        <div className="min-w-[clamp(15rem,55vw,22rem)] flex-1">
          <input
            type="file" accept="image/jpeg,image/png,image/webp,image/avif"
            disabled={disabled}
            onChange={handle}
            className="block w-full text-sm file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-or file:px-[clamp(0.75rem,2vw,0.875rem)] file:py-[clamp(0.375rem,1.25vw,0.5rem)] file:font-bold file:text-encre hover:file:bg-sarcelle hover:file:text-white disabled:cursor-not-allowed disabled:opacity-50"
            aria-label={label}
          />
          <p className="mt-[clamp(0.2438rem,0.59vw,0.375rem)] text-[clamp(0.4875rem,1.17vw,0.75rem)] text-encre-soft">1 Mo maximum — le site compresse l’image pour garder la page légère sur téléphone.</p>
          {error && <p role="alert" className="mt-[clamp(0.2438rem,0.59vw,0.375rem)] text-[clamp(0.5687rem,1.37vw,0.875rem)] font-bold text-corail-dark">{error}</p>}
          {blob && <p className="mt-[clamp(0.2438rem,0.59vw,0.375rem)] text-[clamp(0.5687rem,1.37vw,0.875rem)] font-bold text-sarcelle">Photo prête ({Math.round(blob.size / 1024)} Ko après compression)</p>}
        </div>
      </div>
      {disabled && lockedNote && (
        <p className="note-verrou"><span aria-hidden="true">🔒</span><span>{lockedNote}</span></p>
      )}
    </fieldset>
  );
}

export default function Wizard({ go, presetTheme }) {
  const [step, setStep] = useState(1);
  const [prices, setPrices] = useState(null);
  const [demoMode, setDemoMode] = useState(false);
  const [planId, setPlanId] = useState('photo');
  const [categoryId, setCategoryId] = useState(() => {
    const t = THEMES.find((x) => x.id === presetTheme);
    return t ? t.category : 'anniversaire';
  });
  const [themeId, setThemeId] = useState(presetTheme || 'anniversaire-solaire');
  const [form, setForm] = useState({
    honoreeName: '', eventTitle: '', message: '', eventDate: '', eventTime: '', place: '', whatsapp: '',
  });
  const [mainBlob, setMainBlob] = useState(null);
  const [mainPreview, setMainPreview] = useState(null);
  const [galerieBlobs, setGalerieBlobs] = useState([null, null, null]);
  const [galeriePreviews, setGaleriePreviews] = useState([null, null, null]);
  const [draft, setDraft] = useState(null); // {slug, token, ...}
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [previewSeconds, setPreviewSeconds] = useState(30);
  const [payEmail, setPayEmail] = useState('');
  const [payPassword, setPayPassword] = useState('');
  const [payName, setPayName] = useState('');
  const [me, setMe] = useState(null);
  const [paidSlug, setPaidSlug] = useState(null);
  const [payPolling, setPayPolling] = useState(false);
  const createdRef = useRef(false);

  const plan = planById(planId);
  const theme = themeById(themeId);
  const features = plan.features;

  useEffect(() => {
    // Le préréglage « Utiliser ce thème » ne sert qu'une fois.
    sessionRemove('inviteme_preset_theme');
    api.getConfig().then((c) => { setPrices(c.prices); setDemoMode(!!c.demo); }).catch(() => {});
    api.me().then((r) => setMe(r.user)).catch(() => {});
    try {
      const saved = JSON.parse(sessionGet(LS_KEY) || 'null');
      if (saved) setDraft(saved);
    } catch { /* brouillon neuf */ }
  }, []);

  // Retour de SasPay : ?paiement=<slug> — on vérifie le statut réel côté serveur
  // (jamais le simple retour du navigateur), puis le webhook confirme.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const retour = params.get('paiement');
    if (!retour) return;
    let token = '';
    try { token = (JSON.parse(sessionGet(LS_KEY) || '{}').token) || ''; } catch { /* ignore */ }
    setPayPolling(true);
    let tries = 0;
    const iv = setInterval(async () => {
      tries++;
      try {
        const r = await api.paymentStatus(retour, token);
        if (r.status === 'paid') {
          clearInterval(iv);
          setPayPolling(false);
          setPaidSlug(retour);
          setDraft((d) => (d ? { ...d, paymentStatus: 'paid' } : d));
        } else if (tries > 12) {
          clearInterval(iv); setPayPolling(false);
        }
      } catch { /* on réessaie */ }
    }, 3000);
    return () => clearInterval(iv);
  }, []);

  // Compte à rebours indicatif de l'aperçu (30 s, sans pression : le brouillon
  // reste conservé pendant le paiement).
  useEffect(() => {
    if (step !== 4) return;
    setPreviewSeconds(30);
    const iv = setInterval(() => setPreviewSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(iv);
  }, [step]);

  const previewData = useMemo(() => ({
    ...form,
    themeId,
    plan: planId,
    photos: {
      main: draft?.photos?.main || mainPreview || null,
      galerie: (draft?.photos?.galerie?.length ? draft.photos.galerie : galeriePreviews.filter(Boolean)),
    },
  }), [form, themeId, planId, mainPreview, galeriePreviews, draft]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const payloadBase = () => ({
    plan: planId, category: categoryId, themeId,
    honoreeName: form.honoreeName.trim(), eventTitle: form.eventTitle.trim(),
    message: form.message.trim(), eventDate: form.eventDate, eventTime: form.eventTime,
    place: form.place.trim(), whatsapp: form.whatsapp.trim(),
  });

  const ensureDraft = useCallback(async () => {
    setError(''); setBusy(true);
    try {
      let d = draft;
      const base = payloadBase();
      if (!d) {
        d = await api.createDraft(base);
        createdRef.current = true;
      } else {
        d = await api.updateDraft(d.slug, d.token, base);
      }
      // Envoi des photos compressées (≤ 1 Mo, revérifié côté serveur)
      if (features.photo >= 1 && mainBlob) await api.uploadPhoto(d.slug, d.token, 'main', mainBlob);
      for (let i = 0; i < galerieBlobs.length; i++) {
        if (features.galerie > i && galerieBlobs[i]) {
          await api.uploadPhoto(d.slug, d.token, `galerie-${i}`, galerieBlobs[i]);
        }
      }
      const fresh = await api.getDraft(d.slug, d.token);
      setDraft({ slug: fresh.slug, token: d.token, photos: fresh.photos, paymentStatus: fresh.paymentStatus });
      sessionSet(LS_KEY, JSON.stringify({ slug: fresh.slug, token: d.token }));
      return fresh;
    } catch (err) {
      setError(err.message || 'Impossible d’enregistrer votre brouillon.');
      throw err;
    } finally { setBusy(false); }
  }, [draft, form, planId, categoryId, themeId, features, mainBlob, galerieBlobs]);

  async function toPreview() {
    if (form.honoreeName.trim().length < 2 && form.eventTitle.trim().length < 2) {
      setError('Indiquez au moins le nom de la personne fêtée ou le titre de l’événement.');
      return;
    }
    if (!form.eventDate) { setError('Choisissez la date de la fête.'); return; }
    const wa = form.whatsapp.replace(/[^\d+]/g, '');
    if (wa.replace(/\D/g, '').length < 8) {
      setError('Indiquez votre numéro WhatsApp d’organisateur : il servira à recevoir les confirmations de vos invités (via le lien wa.me).');
      return;
    }
    try { await ensureDraft(); setStep(4); window.scrollTo({ top: 0 }); }
    catch { /* erreur affichée */ }
  }

  async function pay() {
    setError('');
    if (!draft) return;
    if (!me && (!payEmail.includes('@') || payPassword.length < 8)) {
      setError('Pour créer votre compte au moment du paiement, indiquez un e-mail valide et un mot de passe d’au moins 8 caractères.');
      return;
    }
    setBusy(true);
    try {
      const res = await api.checkout(draft.slug, draft.token, {
        email: me ? me.email : payEmail.trim(),
        password: me ? undefined : payPassword,
        name: payName.trim() || undefined,
      });
      if (res.mock) {
        setPaidSlug(draft.slug);
        setDraft((d) => ({ ...d, paymentStatus: 'paid' }));
        sessionRemove(LS_KEY);
      } else if (res.redirectUrl) {
        window.location.href = res.redirectUrl; // page de paiement hébergée SasPay
      } else {
        setError('La page de paiement n’a pas pu être ouverte. Réessayez dans un instant.');
      }
    } catch (err) {
      setError(err.message || 'Le paiement n’a pas pu démarrer.');
    } finally { setBusy(false); }
  }

  const header = (
    /* En-tête du créateur : le pt-[clamp(3.9rem,9.38vw,6rem)] d'origine laissait un vide d'une
       pleine main au-dessus du « Retour » — ramené à clamp(2rem, 6vw, 3.5rem)
       (la page n'a pas d'en-tête fixe, donc ce retrait suffit). */
    <div className="mx-auto w-[clamp(70%,92vw,56rem)] px-[clamp(1rem,4vw,1.5rem)] pt-[clamp(2rem,6vw,3.5rem)]">
      <button onClick={() => go('/')} className="text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold text-encre-soft hover:text-corail">← Retour à l’accueil</button>
      <h1 className="mt-[clamp(0.75rem,2.5vw,1rem)] font-display text-[clamp(2rem,7vw,3rem)] font-black leading-tight">Créer mon invitation</h1>
      <ol className="mt-[clamp(1.25rem,4vw,1.75rem)] flex flex-wrap gap-[clamp(0.5rem,1.5vw,0.5rem)]" aria-label="Étapes de création">
        {STEPS.map((label, i) => {
          const n = i + 1;
          const state = n < step ? 'done' : n === step ? 'current' : 'todo';
          return (
            <li key={label} className={`flex items-center gap-[clamp(0.375rem,1.5vw,0.5rem)] rounded-full px-[clamp(0.75rem,2.5vw,0.875rem)] py-[clamp(0.5rem,1.5vw,0.5rem)] text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold ${state === 'current' ? 'bg-encre text-papier shadow' : state === 'done' ? 'bg-sarcelle text-white' : 'border-2 border-ligne bg-creme text-encre-soft'}`}>
              <span aria-hidden="true">{state === 'done' ? '✓' : n}</span> {label}
            </li>
          );
        })}
      </ol>
      {demoMode && <p className="mt-[clamp(0.75rem,2.5vw,1rem)] inline-block rounded-full bg-or px-[clamp(0.75rem,2.5vw,0.75rem)] py-[clamp(0.375rem,1.5vw,0.5rem)] text-[clamp(0.6875rem,2.25vw,0.75rem)] font-black">Mode démo : le paiement est simulé localement, aucun argent ne circule.</p>}
    </div>
  );

  if (paidSlug) {
    return (
      <main className="texture-papier min-h-screen bg-papier pb-[clamp(3.9rem,9.38vw,6rem)]">
        {header}
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mx-auto mt-[clamp(1.625rem,3.91vw,2.5rem)] max-w-[clamp(18rem,92vw,36rem)] rounded-[26px] border-2 border-ligne bg-creme p-[clamp(1.3rem,3.12vw,2rem)] text-center shadow-xl">
          <p className="text-[clamp(1.95rem,4.69vw,3rem)]" aria-hidden="true">🎉</p>
          <h2 className="mt-[clamp(0.65rem,1.56vw,1rem)] font-display text-[clamp(1.6rem,6vw,2.1rem)] font-black">Votre invitation est en ligne !</h2>
          <p className="mt-[clamp(0.4875rem,1.17vw,0.75rem)] text-encre-soft">
            Le paiement est confirmé. Voici le lien à partager avec vos invités — gardez aussi un œil sur
            votre tableau de bord pour voir leurs confirmations arriver.
          </p>
          <div className="mt-[clamp(0.975rem,2.34vw,1.5rem)] flex flex-col gap-[clamp(0.325rem,0.78vw,0.5rem)] sm:flex-row">
            <input readOnly value={`${window.location.origin}/i/${paidSlug}`} className="champ flex-1 text-[clamp(0.5687rem,1.37vw,0.875rem)]" aria-label="Lien de votre invitation" />
            <button
              className="rounded-xl bg-sarcelle px-[clamp(0.875rem,2.5vw,1.125rem)] py-[clamp(0.5rem,1.75vw,0.625rem)] font-bold text-white hover:brightness-110"
              onClick={() => { navigator.clipboard?.writeText(`${window.location.origin}/i/${paidSlug}`); }}
            >
              Copier le lien
            </button>
          </div>
          <div className="mt-[clamp(0.8125rem,1.95vw,1.25rem)] flex flex-wrap justify-center gap-[clamp(0.4875rem,1.17vw,0.75rem)]">
            <a href={`/i/${paidSlug}`} className="rounded-xl border-2 border-encre px-[clamp(0.875rem,2.5vw,1.125rem)] py-[clamp(0.5rem,1.75vw,0.625rem)] font-bold hover:bg-encre hover:text-papier">Voir la page invitée</a>
            <button onClick={() => go('/app')} className="rounded-xl bg-corail px-[clamp(0.875rem,2.5vw,1.125rem)] py-[clamp(0.5rem,1.75vw,0.625rem)] font-bold text-white hover:bg-corail-dark">Aller au tableau de bord</button>
          </div>
        </motion.section>
      </main>
    );
  }

  return (
    <main className="texture-papier min-h-screen bg-papier pb-[clamp(3.9rem,9.38vw,6rem)]">
      {header}

      <div className="mx-auto mt-[clamp(1.5rem,4vw,2rem)] w-[clamp(70%,92vw,56rem)] px-[clamp(1rem,4vw,1.5rem)]">
        <AnimatePresence mode="wait">
          {/* ── Étape 1 : tarif ── */}
          {step === 1 && (
            <motion.section key="s1" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3 }}>
              <h2 className="font-display text-[clamp(1.55rem,5.5vw,2rem)] font-bold">Étape 1 — Choisissez votre tarif</h2>
              <p className="mt-[clamp(0.325rem,0.78vw,0.5rem)] text-encre-soft">Paiement unique par invitation, sans abonnement. Vous pourrez changer de tarif à l’étape suivante si besoin — pour l’instant, choisissez ce que vous voulez débloquer.</p>
              <div className="mt-[clamp(0.975rem,2.34vw,1.5rem)] grid gap-[clamp(0.65rem,1.56vw,1rem)] md:grid-cols-3">
                {PLANS.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setPlanId(p.id)}
                    aria-pressed={planId === p.id}
                    className={`flex h-full min-h-[clamp(19rem,48vh,22rem)] flex-col rounded-[22px] p-[clamp(0.975rem,2.34vw,1.5rem)] text-left transition ${planId === p.id ? 'bg-encre text-papier shadow-xl ring-4 ring-or' : 'border-2 border-ligne bg-creme hover:border-or'}`}
                  >
                    <span className="flex items-center justify-between">
                      <span className="font-display text-[clamp(0.8125rem,1.95vw,1.25rem)] font-bold">{p.name}</span>
                      <span aria-hidden="true" className={`grid h-[clamp(0.975rem,2.34vw,1.5rem)] w-[clamp(0.975rem,2.34vw,1.5rem)] place-items-center rounded-full border-2 ${planId === p.id ? 'border-or bg-or text-encre' : 'border-ligne text-transparent'}`}>✓</span>
                    </span>
                    <span className="mt-[clamp(0.1625rem,0.39vw,0.25rem)] block text-[clamp(0.5687rem,1.37vw,0.875rem)] opacity-75">{p.tagline}</span>
                    <span className="mt-[clamp(0.65rem,1.56vw,1rem)] block font-display text-[clamp(1.6rem,6vw,2.1rem)] font-black">{formatFCFA(priceOf(p, prices))}</span>
                    <span className="mt-[clamp(0.65rem,1.56vw,1rem)] block space-y-[clamp(0.2438rem,0.59vw,0.375rem)] text-[clamp(0.5687rem,1.37vw,0.875rem)]">
                      {p.included.map((f) => <span key={f} className="flex gap-[clamp(0.325rem,0.78vw,0.5rem)]"><span className="text-sarcelle">✓</span>{f}</span>)}
                    </span>
                  </button>
                ))}
              </div>
              <NavButtons onNext={() => setStep(2)} nextLabel={`Continuer avec ${plan.name} — ${formatFCFA(priceOf(plan, prices))}`} />
            </motion.section>
          )}

          {/* ── Étape 2 : catégorie + thème ── */}
          {step === 2 && (
            <motion.section key="s2" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3 }}>
              <h2 className="font-display text-[clamp(1.55rem,5.5vw,2rem)] font-bold">Étape 2 — Votre fête, votre univers</h2>
              <p className="mt-[clamp(0.325rem,0.78vw,0.5rem)] text-encre-soft">Trois thèmes par catégorie au lancement. Survolez ou touchez un thème pour le prévisualiser en douceur.</p>

              <div className="mt-[clamp(0.975rem,2.34vw,1.5rem)] flex flex-wrap gap-[clamp(0.325rem,0.78vw,0.5rem)]" role="tablist" aria-label="Catégories de fête">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id} role="tab" aria-selected={categoryId === c.id}
                    onClick={() => { setCategoryId(c.id); const first = themesOfCategory(c.id)[0]; if (first) setThemeId(first.id); }}
                    className={`rounded-lg px-[clamp(0.75rem,2vw,0.875rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] font-bold transition ${categoryId === c.id ? 'bg-corail text-white shadow' : 'border-2 border-ligne bg-creme hover:border-or'}`}
                  >
                    <span aria-hidden="true" className="mr-[clamp(0.2438rem,0.59vw,0.375rem)]">{c.glyph}</span>{c.name}
                  </button>
                ))}
              </div>

              <div className="mt-[clamp(0.8125rem,1.95vw,1.25rem)] grid gap-[clamp(0.65rem,1.56vw,1rem)] sm:grid-cols-3">
                {themesOfCategory(categoryId).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setThemeId(t.id)}
                    aria-pressed={themeId === t.id}
                    className={`overflow-hidden rounded-[20px] text-left transition ${themeId === t.id ? 'ring-4 ring-or shadow-xl' : 'ring-1 ring-ligne hover:ring-or'}`}
                  >
                    <span className="relative block aspect-[16/10]">
                      <img src={t.image} alt={t.imageAlt} loading="lazy" className="h-full w-full object-cover" />
                      {themeId === t.id && <span className="absolute right-[clamp(0.4875rem,1.17vw,0.75rem)] top-[clamp(0.4875rem,1.17vw,0.75rem)] rounded-full bg-or px-[clamp(0.4875rem,1.17vw,0.75rem)] py-[clamp(0.1625rem,0.39vw,0.25rem)] text-[clamp(0.4875rem,1.17vw,0.75rem)] font-black text-encre">Choisie ✓</span>}
                    </span>
                    <span className="block bg-creme p-[clamp(0.65rem,1.56vw,1rem)]">
                      <span className="block font-display text-[clamp(0.7313rem,1.76vw,1.125rem)] font-bold" style={{ fontFamily: t.fonts.display }}>{t.name}</span>
                      <span className="mt-[clamp(0.0813rem,0.2vw,0.125rem)] block text-[clamp(0.5687rem,1.37vw,0.875rem)] text-encre-soft">{t.tagline}</span>
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-[clamp(0.975rem,2.34vw,1.5rem)] overflow-hidden rounded-[22px] shadow-xl ring-1 ring-ligne">
                <p className="bg-encre px-[clamp(0.65rem,1.56vw,1rem)] py-[clamp(0.325rem,0.78vw,0.5rem)] text-[clamp(0.5687rem,1.37vw,0.875rem)] font-bold text-papier">Aperçu animé — <span style={{ fontFamily: theme.fonts.display }}>{theme.name}</span> (avec un exemple de texte)</p>
                <InvitationHero
                  mini
                  data={{ themeId, honoreeName: 'Awa Diop', eventTitle: 'Awa a 30 ans !', message: form.message || 'Un exemple de message… le vôtre apparaîtra à l’étape 4.', eventDate: form.eventDate || '2026-12-26', eventTime: form.eventTime || '20h00', place: form.place || 'Dakar', photos: { main: features.photo >= 1 ? mainPreview : null, galerie: [] } }}
                />
              </div>
              <NavButtons onBack={() => setStep(1)} onNext={() => setStep(3)} nextLabel="Continuer vers le formulaire" />
            </motion.section>
          )}

          {/* ── Étape 3 : formulaire ── */}
          {step === 3 && (
            <motion.section key="s3" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3 }}>
              <h2 className="font-display text-[clamp(1.55rem,5.5vw,2rem)] font-bold">Étape 3 — Vos informations</h2>
              <p className="mt-[clamp(0.325rem,0.78vw,0.5rem)] text-encre-soft">
                Tarif choisi : <strong className="text-encre">{plan.name} ({formatFCFA(priceOf(plan, prices))})</strong>.
                Les champs verrouillés correspondent aux options des tarifs supérieurs — vous pouvez changer de tarif à tout moment en revenant à l’étape 1.
              </p>

              {error && <p role="alert" className="mt-[clamp(0.65rem,1.56vw,1rem)] rounded-xl bg-corail px-[clamp(0.65rem,1.56vw,1rem)] py-[clamp(0.4875rem,1.17vw,0.75rem)] font-bold text-white">{error}</p>}

              <form className="mt-[clamp(0.975rem,2.34vw,1.5rem)] space-y-[clamp(0.8125rem,1.95vw,1.25rem)]" onSubmit={(e) => { e.preventDefault(); toPreview(); }}>
                <div className="grid gap-[clamp(0.8125rem,1.95vw,1.25rem)] sm:grid-cols-2">
                  <div>
                    <label className="etiquette" htmlFor="f-title">Titre de l’événement (facultatif)</label>
                    <input id="f-title" className="champ" value={form.eventTitle} onChange={set('eventTitle')} placeholder="Ex. Les 30 ans d’Awa, Notre mariage…" />
                  </div>
                  <div>
                    <label className="etiquette" htmlFor="f-name">Nom de la personne fêtée (ou des futurs mariés) *</label>
                    <input id="f-name" className="champ" value={form.honoreeName} onChange={set('honoreeName')} placeholder="Ex. Awa Diop" required />
                  </div>
                </div>

                <div>
                  <label className="etiquette" htmlFor="f-msg">Votre message personnalisé</label>
                  <textarea id="f-msg" rows={4} maxLength={600} className="champ" value={form.message} onChange={set('message')} placeholder="Écrivez comme vous parleriez à vos invités : quelques lignes chaleureuses valent mieux qu’un long discours." />
                  <p className="mt-[clamp(0.1625rem,0.39vw,0.25rem)] text-right text-[clamp(0.4875rem,1.17vw,0.75rem)] text-encre-soft">{form.message.length}/600</p>
                </div>

                <div className="grid gap-[clamp(0.8125rem,1.95vw,1.25rem)] sm:grid-cols-3">
                  <div>
                    <label className="etiquette" htmlFor="f-date">Date de la fête *</label>
                    <input id="f-date" type="date" className="champ" value={form.eventDate} onChange={set('eventDate')} required />
                  </div>
                  <div>
                    <label className="etiquette" htmlFor="f-time">Heure</label>
                    <input id="f-time" type="text" className="champ" value={form.eventTime} onChange={set('eventTime')} placeholder="Ex. 20h00" />
                  </div>
                  <div>
                    <label className="etiquette" htmlFor="f-place">Lieu</label>
                    <input id="f-place" className="champ" value={form.place} onChange={set('place')} placeholder="Ex. Dakar, Almadies" />
                  </div>
                </div>

                <div>
                  <label className="etiquette" htmlFor="f-wa">Votre numéro WhatsApp (organisateur) *</label>
                  <input id="f-wa" type="tel" inputMode="tel" className="champ" value={form.whatsapp} onChange={set('whatsapp')} placeholder="Ex. +221 77 000 00 00" required />
                  <p className="note-verrou">
                    <span aria-hidden="true">ℹ</span>
                    <span>Ce numéro servira à recevoir les confirmations de vos invités via le bouton WhatsApp de la page.
                    Il ne sera jamais visible publiquement tel quel : il sert uniquement à construire le lien wa.me.
                    Aucun numéro d’invité n’est demandé ni conservé.</span>
                  </p>
                </div>

                <PhotoPicker
                  label="Photo de la personne fêtée"
                  hint={features.photo >= 1 ? 'Votre photo s’affichera en médaillon sur la page. Sans photo, un monogramme élégant la remplace.' : 'Avec le tarif Base, la page affiche un monogramme élégant à la place de la photo.'}
                  disabled={features.photo < 1}
                  lockedNote={LOCK_NOTES.photo(prices)}
                  blob={mainBlob}
                  previewUrl={mainPreview}
                  onFile={(b, url) => { setMainBlob(b); setMainPreview(url); }}
                />

                <fieldset className="rounded-2xl border-2 border-ligne bg-creme p-[clamp(0.65rem,1.56vw,1rem)]" disabled={features.galerie < 1}>
                  <legend className="px-[clamp(0.325rem,0.78vw,0.5rem)] text-[clamp(0.5687rem,1.37vw,0.875rem)] font-bold">Galerie de photos supplémentaires (tarif Complet)</legend>
                  <div className="grid gap-[clamp(0.65rem,1.56vw,1rem)] sm:grid-cols-3">
                    {[0, 1, 2].map((i) => (
                      <PhotoPicker
                        key={i}
                        label={`Photo ${i + 1}`}
                        disabled={features.galerie <= i}
                        lockedNote={features.galerie <= i ? LOCK_NOTES.galerie(prices) : null}
                        blob={galerieBlobs[i]}
                        previewUrl={galeriePreviews[i]}
                        onFile={(b, url) => {
                          setGalerieBlobs((arr) => arr.map((x, j) => (j === i ? b : x)));
                          setGaleriePreviews((arr) => arr.map((x, j) => (j === i ? url : x)));
                        }}
                      />
                    ))}
                  </div>
                </fieldset>

                <fieldset className="rounded-2xl border-2 border-dashed border-ligne bg-papier p-[clamp(0.65rem,1.56vw,1rem)]" disabled>
                  <legend className="px-[clamp(0.325rem,0.78vw,0.5rem)] text-[clamp(0.5687rem,1.37vw,0.875rem)] font-bold">Musique de fond</legend>
                  <p className="text-[clamp(0.5687rem,1.37vw,0.875rem)] text-encre-soft">
                    Pas encore disponible : nous réglons les droits d’auteur. L’option est déjà prévue dans le tarif Complet —
                    elle s’activera toute seule le moment venu.
                  </p>
                  <p className="note-verrou"><span aria-hidden="true">🔒</span><span>{LOCK_NOTES.musique()}</span></p>
                </fieldset>

                <p className="text-[clamp(0.4875rem,1.17vw,0.75rem)] text-encre-soft">
                  Limites techniques appliquées partout : 1 Mo par image, compressées automatiquement (max {MAX_DIMENSION} px, WebP) — soit {Math.round(MAX_IMAGE_BYTES / 1024)} Ko maximum par photo stockée.
                </p>

                <NavButtons onBack={() => setStep(2)} nextLabel="Voir mon aperçu gratuit" busy={busy} />
              </form>
            </motion.section>
          )}

          {/* ── Étape 4 : aperçu gratuit ── */}
          {step === 4 && (
            <motion.section key="s4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
              <h2 className="font-display text-[clamp(1.55rem,5.5vw,2rem)] font-bold">Étape 4 — Votre vraie invitation</h2>
              <div className="mt-[clamp(0.65rem,1.56vw,1rem)] rounded-2xl bg-encre px-[clamp(0.8125rem,1.95vw,1.25rem)] py-[clamp(0.65rem,1.56vw,1rem)] text-papier">
                {previewSeconds > 0 ? (
                  <p>
                    <strong>Aperçu gratuit.</strong> À titre indicatif, cette invitation disparaîtra dans{' '}
                    <strong className="text-or">{previewSeconds} secondes</strong> — payez pour la partager.
                    Rassurez-vous : votre brouillon est conservé, rien n’est perdu pendant le paiement.
                  </p>
                ) : (
                  <p>
                    <strong className="text-or">Aperçu terminé.</strong> C’est exactement ce que verront vos invités.
                    Payez pour publier et recevoir votre lien à partager.
                  </p>
                )}
              </div>
              {error && <p role="alert" className="mt-[clamp(0.65rem,1.56vw,1rem)] rounded-xl bg-corail px-[clamp(0.65rem,1.56vw,1rem)] py-[clamp(0.4875rem,1.17vw,0.75rem)] font-bold text-white">{error}</p>}
              <div className={`relative mt-[clamp(0.8125rem,1.95vw,1.25rem)] overflow-hidden rounded-[24px] shadow-2xl ring-1 ring-ligne transition ${previewSeconds === 0 ? 'blur-[2px] saturate-[0.85]' : ''}`}>
                <InvitationHero data={previewData} renforcé={plan.id === 'complet'} />
              </div>
              <NavButtons
                onBack={() => setStep(3)}
                onNext={async () => { try { await ensureDraft(); setStep(5); window.scrollTo({ top: 0 }); } catch { /* erreur affichée en étape 4 */ } }}
                nextLabel={`Payer ${formatFCFA(priceOf(plan, prices))} et publier`}
                busy={busy}
              />
              <p className="mt-[clamp(0.4875rem,1.17vw,0.75rem)] text-center text-[clamp(0.5687rem,1.37vw,0.875rem)] text-encre-soft">Besoin d’un ajustement ? Revenez à l’étape précédente — vos informations et vos photos sont conservées.</p>
            </motion.section>
          )}

          {/* ── Étape 5 : paiement ── */}
          {step === 5 && (
            <motion.section key="s5" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              <h2 className="font-display text-[clamp(1.55rem,5.5vw,2rem)] font-bold">Étape 5 — Paiement</h2>
              {payPolling && (
                <p className="mt-[clamp(0.65rem,1.56vw,1rem)] rounded-2xl bg-sarcelle px-[clamp(0.8125rem,1.95vw,1.25rem)] py-[clamp(0.65rem,1.56vw,1rem)] font-bold text-white">
                  Nous vérifions votre paiement auprès de SasPay… Ne fermez pas cette page.
                </p>
              )}
              <div className="mt-[clamp(0.975rem,2.34vw,1.5rem)] grid gap-[clamp(0.975rem,2.34vw,1.5rem)] lg:grid-cols-[1.15fr_1fr]">
                <div className="rounded-[22px] border-2 border-ligne bg-creme p-[clamp(0.975rem,2.34vw,1.5rem)]">
                  <h3 className="font-display text-[clamp(0.8125rem,1.95vw,1.25rem)] font-bold">
                    {me ? 'Votre compte' : 'Votre compte est créé maintenant'}
                  </h3>
                  {me ? (
                    <p className="mt-[clamp(0.4875rem,1.17vw,0.75rem)] text-encre-soft">
                      Vous êtes connecté·e en tant que <strong className="text-encre">{me.email}</strong>.
                      Le paiement sera rattaché à ce compte.
                    </p>
                  ) : (
                    <form className="mt-[clamp(0.65rem,1.56vw,1rem)] space-y-[clamp(0.65rem,1.56vw,1rem)]" onSubmit={(e) => { e.preventDefault(); pay(); }}>
                      <div>
                        <label className="etiquette" htmlFor="pay-name">Votre nom (organisateur)</label>
                        <input id="pay-name" className="champ" value={payName} onChange={(e) => setPayName(e.target.value)} placeholder="Ex. Awa Diop" autoComplete="name" />
                      </div>
                      <div>
                        <label className="etiquette" htmlFor="pay-email">Adresse e-mail *</label>
                        <input id="pay-email" type="email" className="champ" value={payEmail} onChange={(e) => setPayEmail(e.target.value)} placeholder="vous@exemple.com" autoComplete="email" required />
                      </div>
                      <div>
                        <label className="etiquette" htmlFor="pay-pass">Mot de passe * (8 caractères minimum)</label>
                        <input id="pay-pass" type="password" className="champ" value={payPassword} onChange={(e) => setPayPassword(e.target.value)} autoComplete="new-password" required />
                        <p className="note-verrou"><span aria-hidden="true">ℹ</span><span>Votre mot de passe est stocké chiffré (PBKDF2), jamais en clair.</span></p>
                      </div>
                      {error && <p role="alert" className="rounded-xl bg-corail px-[clamp(0.65rem,1.56vw,1rem)] py-[clamp(0.4875rem,1.17vw,0.75rem)] text-[clamp(0.5687rem,1.37vw,0.875rem)] font-bold text-white">{error}</p>}
                      <button type="submit" disabled={busy || payPolling} className="w-full rounded-xl bg-corail px-[clamp(0.875rem,2.5vw,1.125rem)] py-[clamp(0.5rem,1.75vw,0.625rem)] font-bold text-white shadow-lg transition hover:bg-corail-dark disabled:opacity-60">
                        {busy ? 'Ouverture du paiement sécurisé…' : `Payer ${formatFCFA(priceOf(plan, prices))} via SasPay`}
                      </button>
                    </form>
                  )}
                  {me && (
                    <>
                      {error && <p role="alert" className="mt-[clamp(0.65rem,1.56vw,1rem)] rounded-xl bg-corail px-[clamp(0.65rem,1.56vw,1rem)] py-[clamp(0.4875rem,1.17vw,0.75rem)] text-[clamp(0.5687rem,1.37vw,0.875rem)] font-bold text-white">{error}</p>}
                      <button onClick={pay} disabled={busy || payPolling} className="mt-[clamp(0.8125rem,1.95vw,1.25rem)] w-full rounded-xl bg-corail px-[clamp(0.875rem,2.5vw,1.125rem)] py-[clamp(0.5rem,1.75vw,0.625rem)] font-bold text-white shadow-lg transition hover:bg-corail-dark disabled:opacity-60">
                        {busy ? 'Ouverture du paiement sécurisé…' : `Payer ${formatFCFA(priceOf(plan, prices))} via SasPay`}
                      </button>
                    </>
                  )}
                  <p className="mt-[clamp(0.65rem,1.56vw,1rem)] text-center text-[clamp(0.4875rem,1.17vw,0.75rem)] leading-relaxed text-encre-soft">
                    Paiement par Mobile Money ou carte bancaire sur la page sécurisée SasPay.
                    Votre invitation n’est publiée qu’après confirmation du paiement par SasPay —
                    jamais sur la seule foi du retour du navigateur.
                  </p>
                </div>

                <aside className="space-y-[clamp(0.65rem,1.56vw,1rem)]">
                  <div className="rounded-[22px] border-2 border-ligne bg-creme p-[clamp(0.975rem,2.34vw,1.5rem)]">
                    <h3 className="font-display text-[clamp(0.7313rem,1.76vw,1.125rem)] font-bold">Récapitulatif</h3>
                    <dl className="mt-[clamp(0.4875rem,1.17vw,0.75rem)] space-y-[clamp(0.325rem,0.78vw,0.5rem)] text-[clamp(0.5687rem,1.37vw,0.875rem)]">
                      <div className="flex justify-between"><dt className="text-encre-soft">Tarif</dt><dd className="font-bold">{plan.name}</dd></div>
                      <div className="flex justify-between"><dt className="text-encre-soft">Thème</dt><dd className="font-bold">{theme.name}</dd></div>
                      <div className="flex justify-between"><dt className="text-encre-soft">Fête</dt><dd className="font-bold">{form.eventTitle || form.honoreeName}</dd></div>
                      <div className="flex justify-between"><dt className="text-encre-soft">Date</dt><dd className="font-bold">{form.eventDate} {form.eventTime}</dd></div>
                      <div className="flex justify-between border-t border-ligne pt-[clamp(0.325rem,0.78vw,0.5rem)] text-[clamp(0.65rem,1.56vw,1rem)]"><dt className="font-bold">Total (paiement unique)</dt><dd className="font-black">{formatFCFA(priceOf(plan, prices))}</dd></div>
                    </dl>
                  </div>
                  <div className="rounded-[22px] bg-encre p-[clamp(0.975rem,2.34vw,1.5rem)] text-papier">
                    <h3 className="font-display text-[clamp(0.7313rem,1.76vw,1.125rem)] font-bold">Après le paiement</h3>
                    <ul className="mt-[clamp(0.4875rem,1.17vw,0.75rem)] list-disc space-y-[clamp(0.2438rem,0.59vw,0.375rem)] pl-[clamp(0.8125rem,1.95vw,1.25rem)] text-[clamp(0.5687rem,1.37vw,0.875rem)] text-papier/80">
                      <li>Votre lien d’invitation devient immédiatement actif.</li>
                      <li>Partagez-le à vos invités (WhatsApp, SMS, réseaux…).</li>
                      <li>Suivez les confirmations dans votre tableau de bord.</li>
                      <li>La page s’éteint 7 jours après la fête, puis tout est supprimé.</li>
                    </ul>
                  </div>
                </aside>
              </div>
              <NavButtons onBack={() => setStep(4)} hideNext />
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

function NavButtons({ onBack, onNext, nextLabel, busy = false, hideNext = false }) {
  return (
    <div className="mt-[clamp(1.3rem,3.12vw,2rem)] flex flex-wrap items-center justify-between gap-[clamp(0.4875rem,1.17vw,0.75rem)]">
      {onBack ? (
        <button onClick={onBack} className="rounded-xl border-2 border-encre px-[clamp(0.875rem,2.5vw,1.125rem)] py-[clamp(0.5rem,1.75vw,0.625rem)] font-bold transition hover:bg-encre hover:text-papier">← Retour</button>
      ) : <span />}
      {!hideNext && (
        <button onClick={onNext} disabled={busy} className="rounded-xl bg-corail px-[clamp(1rem,3vw,1.375rem)] py-[clamp(0.625rem,2vw,0.75rem)] font-bold text-white shadow-lg transition hover:bg-corail-dark disabled:opacity-60">
          {busy ? 'Un instant…' : nextLabel}
        </button>
      )}
    </div>
  );
}
