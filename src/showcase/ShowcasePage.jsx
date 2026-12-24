// ─────────────────────────────────────────────────────────────────────────────
// VITRINE /demo — page d'invitation concept, 100 % isolée du site.
// Scène 3D réelle (three.js via React Three Fiber), icônes SVG uniquement,
// zéro emoji. Ne modifie aucune page existante : un seul fichier + une
// route dans App.jsx. Démonstration locale, aucun envoi de données.
// ─────────────────────────────────────────────────────────────────────────────
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { motion, useReducedMotion } from 'framer-motion';

// ── Icônes SVG (aucun emoji) ────────────────────────────────────────────────
const I = {
  calendar: (<><rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><circle cx="12" cy="15" r="2.2" fill="currentColor"/></>),
  clock: (<><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="M12 7v5l3.5 2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></>),
  pin: (<><path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11Z" fill="none" stroke="currentColor" strokeWidth="1.8"/><circle cx="12" cy="10" r="2.6" fill="currentColor"/></>),
  heart: (<path d="M12 20.5S3.5 14.6 3.5 9.2A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.5 2.6c0 5.4-8.5 11.3-8.5 11.3Z" fill="currentColor"/>),
  gift: (<><rect x="3" y="9" width="18" height="11" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="M12 9v11M3 13h18" stroke="currentColor" strokeWidth="1.8"/><path d="M12 9c-3.5 0-5-1.5-4.6-3.2C7.8 3.8 10.6 3.6 12 6c1.4-2.4 4.2-2.2 4.6-.4.4 1.7-1.1 3.4-4.6 3.4Z" fill="none" stroke="currentColor" strokeWidth="1.8"/></>),
  check: (<path d="M4.5 12.5 9.5 17.5 19.5 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>),
  arrow: (<path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>),
  sparkle: (<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" fill="currentColor"/>),
  share: (<><circle cx="6" cy="12" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.8"/><circle cx="18" cy="5.5" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.8"/><circle cx="18" cy="18.5" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="M8.4 10.8 15.6 6.6M8.4 13.2l7.2 4.2" stroke="currentColor" strokeWidth="1.8"/></>),
  users: (<><circle cx="9" cy="8.5" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="M2.5 20c0-3.3 2.9-5.5 6.5-5.5s6.5 2.2 6.5 5.5M16.5 5.2a3.5 3.5 0 0 1 0 6.6M18.5 14.8c2.3.6 3.5 2.3 3.5 4.7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></>),
};
const Icon = ({ name, size = 22, className = '' }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true" focusable="false">{I[name]}</svg>
);

// ── Scène 3D : anneau doré, nœud et sphères flottantes, caméra au pointeur ──
function SceneObjects({ reduced }) {
  const group = useRef(null);
  const knot = useRef(null);
  const usePointer = !reduced && typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;
  useFrame(({ clock, pointer }) => {
    if (reduced) return;
    const t = clock.elapsedTime;
    if (group.current) {
      const targetX = usePointer ? pointer.y * 0.35 : Math.sin(t * 0.25) * 0.12;
      const targetY = usePointer ? -pointer.x * 0.45 : Math.cos(t * 0.2) * 0.12;
      group.current.rotation.x += (targetX - group.current.rotation.x) * 0.045;
      group.current.rotation.y += (targetY - group.current.rotation.y) * 0.045;
    }
    if (knot.current) {
      knot.current.rotation.x = t * 0.22;
      knot.current.rotation.y = t * 0.3;
      knot.current.position.y = Math.sin(t * 0.8) * 0.18;
    }
  });
  return (
    <group ref={group}>
      <mesh ref={knot} position={[0, 0, -1]}>
        <torusKnotGeometry args={[1.05, 0.26, 120, 16]} />
        <meshStandardMaterial color="#d9a441" metalness={0.85} roughness={0.28} />
      </mesh>
      {[[2.4, 1.1, -2.2, 0.34], [-2.6, -0.9, -1.6, 0.28], [1.9, -1.5, -3, 0.22], [-2.1, 1.6, -3.2, 0.2]].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[r, 24, 24]} />
          <meshStandardMaterial color={i % 2 ? '#e4572e' : '#f2e3b8'} metalness={0.4} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 0, -3.4]} rotation={[0.4, 0, 0]}>
        <torusGeometry args={[2.3, 0.015, 8, 120]} />
        <meshBasicMaterial color="#d9a441" transparent opacity={0.55} />
      </mesh>
      <ambientLight intensity={0.85} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} color="#ffe9b8" />
      <pointLight position={[-5, -2, 3]} intensity={1.1} color="#e4572e" />
    </group>
  );
}

function HeroCanvas({ reduced }) {
  const wrapRef = useRef(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.02 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={wrapRef} className="absolute inset-0" aria-hidden="true">
      <Canvas dpr={typeof window !== 'undefined' && window.innerWidth < 768 ? [1, 1.5] : [1, 2]} frameloop={reduced || !visible ? 'demand' : 'always'}
        gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }} camera={{ position: [0, 0, 6], fov: 48 }}>
        <SceneObjects reduced={reduced} />
      </Canvas>
    </div>
  );
}

// ── Ouverture : cadeau SVG ──────────────────────────────────────────────────
function Opening({ onOpen }) {
  const reduceMotion = useReducedMotion();
  const [opened, setOpened] = useState(false);
  const open = () => {
    if (opened) return;
    if (reduceMotion) { onOpen(); return; }
    setOpened(true);
    setTimeout(onOpen, 700);
  };
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center"
      style={{ background: 'radial-gradient(circle at 50% 30%, #2a1f3d, #14101f 65%)', color: '#f7ecd2' }}
      onClick={open} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } }}
      role="button" tabIndex={0} aria-label="Ouvrir l'invitation de Léa et Mehdi">
      <div className="relative transition-transform duration-700" style={{ transform: opened ? 'scale(1.12) translateY(-14px)' : 'scale(1)' }}>
        <svg viewBox="0 0 120 110" width="150" height="138" aria-hidden="true"
          style={{ transition: 'transform 0.7s cubic-bezier(0.7,0,0.2,1)', transform: opened ? 'translateY(-64px) rotate(-18deg)' : 'none' }}>
          <rect x="22" y="6" width="76" height="22" rx="5" fill="#d9a441" />
          <rect x="56" y="6" width="8" height="22" fill="#e4572e" />
          <rect x="14" y="28" width="92" height="72" rx="6" fill="#b08a2e" />
          <rect x="56" y="28" width="8" height="72" fill="#e4572e" />
          <path d="M60 6c-8-10-22-8-20 0 1.5 6 14 6 20 0 6 6 18.5 6 20 0 2-8-12-10-20 0Z" fill="none" stroke="#d9a441" strokeWidth="4" />
        </svg>
      </div>
      <p className="mt-8 text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold uppercase tracking-[0.4em] text-[#d9a441]">Vous êtes invité·e</p>
      <h1 className="mt-3 font-display text-[clamp(2.2rem,9vw,4rem)] font-black leading-[1.05]">Léa &amp; Mehdi</h1>
      <p className="mt-3 text-[clamp(1rem,3.5vw,1.2rem)] font-bold capitalize">Samedi 24 mai 2027 · 18h00</p>
      <p className="mt-6 inline-flex min-h-[clamp(2.75rem,6vw,2.75rem)] items-center gap-2 rounded-full bg-[#e4572e] px-[clamp(1rem,3vw,1.375rem)] py-[clamp(0.5rem,1.75vw,0.625rem)] font-bold text-white shadow-xl">
        <Icon name="gift" size={20} /> Touchez pour ouvrir
      </p>
    </div>
  );
}

// ── Compte à rebours ────────────────────────────────────────────────────────
function Countdown() {
  const target = new Date('2027-05-24T18:00:00');
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  const diff = Math.max(0, target.getTime() - now.getTime());
  const units = [
    [Math.floor(diff / 86400000), 'Jours'],
    [Math.floor((diff % 86400000) / 3600000), 'Heures'],
    [Math.floor((diff % 3600000) / 60000), 'Minutes'],
    [Math.floor((diff % 60000) / 1000), 'Secondes'],
  ];
  return (
    <div className="grid grid-cols-4 gap-[clamp(0.5rem,2vw,0.75rem)]">
      {units.map(([v, l]) => (
        <div key={l} className="rounded-2xl border border-[#d9a441]/30 bg-[#1d1830]/80 px-2 py-[clamp(0.75rem,2.5vw,1.25rem)] text-center shadow-lg">
          <div className="font-display text-[clamp(1.4rem,6vw,2.2rem)] font-black tabular-nums text-[#d9a441]">{String(v).padStart(2, '0')}</div>
          <div className="mt-1 text-[clamp(0.625rem,2vw,0.75rem)] font-bold uppercase tracking-widest text-white/70">{l}</div>
        </div>
      ))}
    </div>
  );
}

const GALLERY = [
  { src: '/themes/mariage-blanc-or.jpg', alt: 'Arche de fleurs blanches et dorées' },
  { src: '/themes/mariage-romantique.jpg', alt: 'Jardin de pivoines roses' },
  { src: '/themes/anniversaire-nuit-doree.jpg', alt: 'Ciel étoilé et reflets dorés' },
  { src: '/themes/noel-rouge-or.jpg', alt: 'Table de fête rouge et or' },
  { src: '/themes/anniversaire-solaire.jpg', alt: 'Confettis et lumières de fête' },
  { src: '/themes/mariage-moderne.jpg', alt: 'Lignes géométriques sur fond ivoire' },
];

export default function ShowcasePage({ go }) {
  const reduceMotion = useReducedMotion();
  const [opened, setOpened] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [form, setForm] = useState({ name: '', guests: 1, message: '', consent: false });
  const [sent, setSent] = useState(false);
  const inView = reduceMotion ? {} : { initial: { opacity: 0, y: 26 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-80px' }, transition: { duration: 0.7, ease: 'easeOut' } };
  const section = 'mx-auto max-w-[clamp(18rem,92vw,64rem)] px-[clamp(1rem,4vw,2rem)] py-[clamp(2.5rem,8vw,4.5rem)]';

  return (
    <main className="min-h-screen overflow-x-clip bg-[#14101f] text-[#f7ecd2]" style={{ fontFamily: "'Bricolage Grotesque', 'Segoe UI', sans-serif" }}>
      {!opened && <Opening onOpen={() => setOpened(true)} />}

      {/* Héro 3D */}
      <header className="relative flex min-h-[clamp(32rem,92svh,56rem)] items-center overflow-hidden px-[clamp(1rem,4vw,2rem)] py-[clamp(3rem,8vw,5rem)]">
        <HeroCanvas reduced={reduceMotion} />
        <div className="absolute inset-0 bg-gradient-to-b from-[#14101f]/70 via-transparent to-[#14101f]" aria-hidden="true" />
        <div className="relative z-10 mx-auto w-full max-w-[clamp(18rem,92vw,48rem)] text-center">
          <motion.p {...inView} className="text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold uppercase tracking-[0.4em] text-[#d9a441]">Vous êtes invité·e</motion.p>
          <motion.h1 {...inView} className="mt-4 font-display text-[clamp(2.6rem,10vw,4.8rem)] font-black leading-[1.02]">Léa <span className="italic text-[#d9a441]">&amp;</span> Mehdi</motion.h1>
          <motion.p {...inView} className="mt-4 font-display text-[clamp(1.1rem,4vw,1.4rem)] font-bold capitalize">Samedi 24 mai 2027 · 18h00</motion.p>
          <motion.p {...inView} className="mt-2 flex items-center justify-center gap-2 text-[clamp(0.875rem,2.75vw,1rem)] text-white/85"><Icon name="pin" size={18} /> Jardin des Lumières — Dakar, Almadies</motion.p>
          <motion.div {...inView} className="mt-[clamp(1.5rem,5vw,2.25rem)] flex flex-wrap justify-center gap-[clamp(0.75rem,2.5vw,1rem)]">
            <a href="#rsvp" className="inline-flex min-h-[clamp(3rem,6vw,3.25rem)] items-center gap-2 rounded-full bg-[#e4572e] px-[clamp(1.25rem,4vw,1.75rem)] py-[clamp(0.625rem,2vw,0.75rem)] font-bold text-white shadow-xl transition hover:brightness-110">
              <Icon name="heart" size={20} /> Confirmer ma présence
            </a>
            <a href="#infos" className="inline-flex min-h-[clamp(3rem,6vw,3.25rem)] items-center gap-2 rounded-full border border-[#d9a441]/60 bg-white/10 px-[clamp(1.25rem,4vw,1.75rem)] py-[clamp(0.625rem,2vw,0.75rem)] font-bold backdrop-blur transition hover:border-[#d9a441]">
              <Icon name="calendar" size={20} /> Infos pratiques
            </a>
          </motion.div>
          <motion.div {...inView} className="mt-[clamp(1.5rem,5vw,2.25rem)]"><Countdown /></motion.div>
        </div>
        <a href="#infos" className="absolute bottom-[clamp(0.75rem,2.5vw,1rem)] left-1/2 z-10 inline-flex min-h-[clamp(2.75rem,6vw,2.75rem)] -translate-x-1/2 items-center gap-2 rounded-full px-4 text-[clamp(0.75rem,2.5vw,0.875rem)] font-bold text-white/80 hover:text-white" aria-label="Découvrir la page">
          Découvrir <Icon name="arrow" size={16} className="rotate-90" />
        </a>
      </header>

      {/* Infos pratiques — icônes SVG */}
      <section id="infos" className={section}>
        <motion.h2 {...inView} className="text-center font-display text-[clamp(1.8rem,7vw,2.6rem)] font-black">Infos pratiques</motion.h2>
        <div className="mt-[clamp(1.5rem,5vw,2.25rem)] grid gap-[clamp(0.75rem,2.5vw,1.25rem)] sm:grid-cols-3">
          {[
            ['calendar', 'Date', 'Samedi 24 mai 2027', 'Cérémonie à 18h00, suivie de la soirée'],
            ['clock', 'Heure', '18h00 — 02h00', 'Vin d’honneur, dîner, puis danse'],
            ['pin', 'Lieu', 'Jardin des Lumières', 'Dakar, Almadies — parking sur place'],
          ].map(([icon, title, main, sub], i) => (
            <motion.article key={title} {...inView} transition={{ ...inView.transition, delay: i * 0.1 }}
              className="rounded-3xl border border-[#d9a441]/25 bg-[#1d1830]/70 p-[clamp(1.25rem,4vw,1.75rem)] shadow-xl transition hover:-translate-y-1">
              <span className="inline-flex h-[clamp(2.75rem,7vw,3.25rem)] w-[clamp(2.75rem,7vw,3.25rem)] items-center justify-center rounded-full bg-[#d9a441]/15 text-[#d9a441]"><Icon name={icon} size={24} /></span>
              <h3 className="mt-4 font-display text-[clamp(1.15rem,4vw,1.4rem)] font-bold">{title}</h3>
              <p className="mt-1 font-bold text-[#f2e3b8]">{main}</p>
              <p className="mt-1 text-[clamp(0.875rem,2.75vw,0.9375rem)] leading-relaxed text-white/70">{sub}</p>
            </motion.article>
          ))}
        </div>
        <motion.div {...inView} className="mt-[clamp(1.25rem,4vw,1.75rem)] text-center">
          <a href="https://www.google.com/maps/search/?api=1&query=Dakar%20Almadies" target="_blank" rel="noreferrer"
            className="inline-flex min-h-[clamp(2.75rem,6vw,2.75rem)] items-center gap-2 rounded-full border border-[#d9a441]/50 px-[clamp(1rem,3vw,1.375rem)] py-[clamp(0.5rem,1.75vw,0.625rem)] font-bold text-[#d9a441] transition hover:bg-[#d9a441] hover:text-[#14101f]">
            <Icon name="pin" size={18} /> Itinéraire sur Maps <Icon name="arrow" size={16} />
          </a>
        </motion.div>
      </section>

      {/* Message */}
      <section className={section}>
        <motion.blockquote {...inView} className="mx-auto max-w-[clamp(18rem,92vw,40rem)] text-center font-display text-[clamp(1.25rem,5vw,1.9rem)] italic leading-relaxed text-[#f2e3b8]">
          « Nous avons hâte de célébrer avec vous, entourés de ceux que nous aimons. Venez avec le cœur léger : il y aura des étoiles, de la musique et beaucoup de rires. »
        </motion.blockquote>
        <motion.p {...inView} className="mt-4 text-center text-[clamp(0.875rem,2.75vw,1rem)] font-bold uppercase tracking-[0.3em] text-[#d9a441]">Léa &amp; Mehdi</motion.p>
      </section>

      {/* Galerie */}
      <section className={section}>
        <motion.h2 {...inView} className="text-center font-display text-[clamp(1.8rem,7vw,2.6rem)] font-black">Un aperçu du lieu</motion.h2>
        <div className="mt-[clamp(1.5rem,5vw,2.25rem)] grid grid-cols-2 gap-[clamp(0.5rem,2vw,0.75rem)] sm:grid-cols-3">
          {GALLERY.map((g, i) => (
            <motion.button key={g.src} {...inView} transition={{ ...inView.transition, delay: i * 0.06 }} type="button"
              onClick={() => setLightbox(g)} aria-label={`Agrandir : ${g.alt}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl shadow-lg">
              <img src={g.src} alt={g.alt} width="1280" height="720" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
            </motion.button>
          ))}
        </div>
      </section>

      {/* RSVP (démo locale) */}
      <section id="rsvp" className={section}>
        <motion.div {...inView} className="mx-auto max-w-[clamp(18rem,92vw,36rem)] rounded-[1.75rem] border border-[#d9a441]/30 bg-[#1d1830]/80 p-[clamp(1.25rem,4vw,2rem)] shadow-2xl">
          <h2 className="text-center font-display text-[clamp(1.6rem,6vw,2.1rem)] font-black">Serez-vous des nôtres ?</h2>
          {sent ? (
            <div className="mt-6 flex items-start gap-3 rounded-2xl bg-[#177e70] px-[clamp(1rem,3vw,1.5rem)] py-[clamp(0.75rem,2.5vw,1rem)] font-bold text-white">
              <Icon name="check" size={22} className="mt-0.5 shrink-0" />
              <p>Merci {form.name.split(' ')[0] || ''} ! Votre présence est enregistrée (démo — rien n'est envoyé).</p>
            </div>
          ) : (
            <form className="mt-6 space-y-4" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
              <div>
                <label htmlFor="d-name" className="mb-1.5 block text-[clamp(0.8125rem,2.5vw,0.875rem)] font-bold">Votre nom complet</label>
                <input id="d-name" required autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex. Mariama Ndiaye"
                  className="w-full rounded-xl border-2 border-[#d9a441]/40 bg-[#14101f]/60 px-4 py-3 text-[clamp(0.9375rem,3vw,1rem)] text-white placeholder:text-white/40 focus:border-[#d9a441] focus:outline-none" />
              </div>
              <div>
                <label htmlFor="d-guests" className="mb-1.5 block text-[clamp(0.8125rem,2.5vw,0.875rem)] font-bold">Nombre de personnes (vous compris·e)</label>
                <input id="d-guests" type="number" min="1" max="30" inputMode="numeric" required value={form.guests} onChange={(e) => setForm({ ...form, guests: Number(e.target.value) || 1 })}
                  className="w-full rounded-xl border-2 border-[#d9a441]/40 bg-[#14101f]/60 px-4 py-3 text-[clamp(0.9375rem,3vw,1rem)] text-white focus:border-[#d9a441] focus:outline-none" />
              </div>
              <div>
                <label htmlFor="d-msg" className="mb-1.5 block text-[clamp(0.8125rem,2.5vw,0.875rem)] font-bold">Un petit message ? (facultatif)</label>
                <textarea id="d-msg" rows={3} maxLength={500} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Un mot pour les mariés…"
                  className="w-full rounded-xl border-2 border-[#d9a441]/40 bg-[#14101f]/60 px-4 py-3 text-[clamp(0.9375rem,3vw,1rem)] text-white placeholder:text-white/40 focus:border-[#d9a441] focus:outline-none" />
              </div>
              <label className="flex cursor-pointer items-start gap-3 text-[clamp(0.8125rem,2.5vw,0.875rem)] leading-snug">
                <input type="checkbox" required checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                  className="mt-0.5 h-6 w-6 shrink-0 accent-[#d9a441]" />
                <span>J'accepte que mes informations soient visibles par les organisateurs jusqu'à la fin de l'événement.</span>
              </label>
              <button type="submit" className="inline-flex min-h-[clamp(3rem,6vw,3.25rem)] w-full items-center justify-center gap-2 rounded-full bg-[#e4572e] px-6 py-3 font-bold text-white shadow-xl transition hover:brightness-110">
                <Icon name="heart" size={20} /> Confirmer ma présence
              </button>
              <p className="flex items-center justify-center gap-2 text-center text-[clamp(0.75rem,2.5vw,0.8125rem)] text-white/60">
                <Icon name="users" size={16} /> Page de démonstration — aucune donnée n'est envoyée.
              </p>
            </form>
          )}
        </motion.div>
      </section>

      <footer className="px-6 pb-12 text-center text-[clamp(0.75rem,2.5vw,0.8125rem)] text-white/50">
        Vitrine concept InviteMe — <button onClick={() => go('/')} className="font-bold text-[#d9a441] underline-offset-4 hover:underline">Retour à l'accueil</button>
      </footer>

      {/* Lightbox galerie */}
      {lightbox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={() => setLightbox(null)} role="dialog" aria-modal="true" aria-label={lightbox.alt}>
          <img src={lightbox.src} alt={lightbox.alt} className="max-h-[85vh] max-w-[92vw] rounded-2xl shadow-2xl" />
        </div>
      )}
    </main>
  );
}
