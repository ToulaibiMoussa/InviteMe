// ─────────────────────────────────────────────────────────────────────────────
// VITRINE /demo — page d'invitation concept, 100 % isolée du site.
// Scène 3D réelle (three.js via React Three Fiber), icônes SVG uniquement,
// zéro emoji. Ne modifie aucune page existante : un seul fichier + une
// route dans App.jsx. Démonstration locale, aucun envoi de données.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { motion, useReducedMotion, useScroll } from 'framer-motion';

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
  music: (<><path d="M9 18V5l10-2v11.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><circle cx="7" cy="18" r="2.6" fill="currentColor"/><circle cx="17" cy="14.5" r="2.6" fill="currentColor"/></>),
  cake: (<><path d="M4 20h16M5 20v-6a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v6M5 13c1.6 0 3 1 4.5 1S12 13 14 13s2.4 1 4 1 1.6-1 1-1M8 10V6.5M12 10V5M16 10V6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><circle cx="8" cy="5" r="1" fill="currentColor"/><circle cx="12" cy="4" r="1" fill="currentColor"/><circle cx="16" cy="5" r="1" fill="currentColor"/></>),
};
const Icon = ({ name, size = 22, className = '' }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true" focusable="false">{I[name]}</svg>
);

// ── Confettis SVG/CSS (aucun emoji, aucun asset) ────────────────────────────
function ConfettiBurst({ count = 48, active = true }) {
  const pieces = useMemo(() => Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const dist = 90 + Math.random() * 210;
    return {
      id: i,
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist - 80,
      rot: Math.round((Math.random() - 0.5) * 720),
      size: 7 + Math.round(Math.random() * 7),
      color: ['#d9a441', '#e4572e', '#f7ecd2', '#f2e3b8', '#4fc3a1'][i % 5],
      delay: Math.random() * 0.12,
      duration: 0.95 + Math.random() * 0.65,
      round: i % 3 === 0,
    };
  }), [count]);
  if (!active) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center" aria-hidden="true">
      {pieces.map((p) => (
        <span key={p.id} className="absolute"
          style={{
            width: p.size, height: p.round ? p.size : Math.max(4, p.size - 3),
            background: p.color, borderRadius: p.round ? '50%' : '2px',
            '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, '--rot': `${p.rot}deg`,
            animation: `confetti-fly ${p.duration}s cubic-bezier(0.16, 0.84, 0.44, 1) ${p.delay}s both`,
          }} />
      ))}
    </div>
  );
}

// ── Scène 3D : nœud doré, sphères, anneau orbital, poussière d'or ──────────
function GoldParticles({ count = 220 }) {
  const mesh = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const data = useMemo(() => Array.from({ length: count }, () => ({
    x: (Math.random() - 0.5) * 9,
    y: (Math.random() - 0.5) * 5.6,
    z: -2 - Math.random() * 2.6,
    phase: Math.random() * Math.PI * 2,
    speed: 0.35 + Math.random() * 0.55,
    scale: 0.015 + Math.random() * 0.035,
  })), [count]);
  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const t = clock.elapsedTime;
    for (let i = 0; i < data.length; i += 1) {
      const d = data[i];
      dummy.position.set(d.x, d.y + Math.sin(t * d.speed + d.phase) * 0.35, d.z);
      dummy.scale.setScalar(d.scale);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color="#e8c766" transparent opacity={0.75} />
    </instancedMesh>
  );
}

function SceneObjects({ reduced }) {
  const group = useRef(null);
  const knot = useRef(null);
  const ring = useRef(null);
  const usePointer = !reduced && typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;
  useFrame(({ clock, pointer }) => {
    if (reduced) return;
    const t = clock.elapsedTime;
    if (group.current) {
      const targetX = usePointer ? pointer.y * 0.32 : Math.sin(t * 0.25) * 0.12;
      const targetY = usePointer ? -pointer.x * 0.45 : Math.cos(t * 0.2) * 0.12;
      group.current.rotation.x += (targetX - group.current.rotation.x) * 0.045;
      group.current.rotation.y += (targetY - group.current.rotation.y) * 0.045;
    }
    if (knot.current) {
      knot.current.rotation.x = t * 0.22;
      knot.current.rotation.y = t * 0.3;
      knot.current.position.y = Math.sin(t * 0.8) * 0.18;
    }
    if (ring.current) ring.current.rotation.z = t * 0.12;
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
      <mesh ref={ring} position={[0, 0, -3.4]} rotation={[0.4, 0, 0]}>
        <torusGeometry args={[2.3, 0.015, 8, 120]} />
        <meshBasicMaterial color="#d9a441" transparent opacity={0.55} />
      </mesh>
      <GoldParticles />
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
      <Canvas dpr={typeof window !== 'undefined' && window.innerWidth < 768 ? [1, 1.5] : [1, 2]}
        frameloop={reduced || !visible ? 'demand' : 'always'}
        gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
        camera={{ position: [0, 0, 6], fov: 48 }}>
        <SceneObjects reduced={reduced} />
      </Canvas>
    </div>
  );
}

// ── Ouverture cinématique : le couvercle s'envole, les confettis pleuvent ──
function Opening({ onOpen }) {
  const reduceMotion = useReducedMotion();
  const [opening, setOpening] = useState(false);
  const open = () => {
    if (opening) return;
    if (reduceMotion) { onOpen(); return; }
    setOpening(true);
    setTimeout(onOpen, 980);
  };
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center"
      style={{ background: 'radial-gradient(circle at 50% 28%, #34284d 0%, #14101f 68%)', color: '#f7ecd2' }}
      onClick={open} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } }}
      role="button" tabIndex={0} aria-label="Ouvrir l'invitation de Léa et Mehdi">
      <ConfettiBurst active={opening} count={56} />
      {/* étoiles scintillantes */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {[['12%', '18%', 3], ['82%', '22%', 4], ['22%', '72%', 3], ['74%', '66%', 5], ['48%', '10%', 2], ['90%', '48%', 3], ['6%', '44%', 4]].map(([x, y, s], i) => (
          <span key={i} className="absolute rounded-full bg-[#f2e3b8]"
            style={{ left: x, top: y, width: s, height: s, animation: `twinkle 2.6s ease-in-out ${i * 0.35}s infinite` }} />
        ))}
      </div>
      <div className="relative" style={{ animation: opening ? 'none' : 'float-soft 3.4s ease-in-out infinite' }}>
        <svg viewBox="0 0 120 110" width="156" height="143" aria-hidden="true" className="drop-shadow-[0_18px_30px_rgba(0,0,0,0.45)]">
          <g style={{ transformOrigin: '60px 10px', transition: 'transform 0.85s cubic-bezier(0.7, 0, 0.2, 1)', transform: opening ? 'translate(-26px, -72px) rotate(-26deg)' : 'none' }}>
            <rect x="22" y="6" width="76" height="22" rx="5" fill="#d9a441" />
            <rect x="56" y="6" width="8" height="22" fill="#e4572e" />
            <path d="M60 6c-8-10-22-8-20 0 1.5 6 14 6 20 0 6 6 18.5 6 20 0 2-8-12-10-20 0Z" fill="none" stroke="#d9a441" strokeWidth="4" />
          </g>
          <rect x="14" y="28" width="92" height="72" rx="6" fill="#b08a2e" />
          <rect x="56" y="28" width="8" height="72" fill="#e4572e" />
          <rect x="14" y="52" width="92" height="8" fill="#96751f" opacity="0.55" />
        </svg>
      </div>
      <p className="mt-8 text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold uppercase tracking-[0.4em] text-[#d9a441]">Vous êtes invité·e</p>
      <h1 className="mt-3 font-display text-[clamp(2.2rem,9vw,4rem)] font-black leading-[1.05]">Léa &amp; Mehdi</h1>
      <p className="mt-3 text-[clamp(1rem,3.5vw,1.2rem)] font-bold capitalize">Samedi 24 mai 2027 · 18h00</p>
      <p className="mt-6 inline-flex min-h-[clamp(2.75rem,6vw,2.75rem)] items-center gap-2 rounded-full bg-[#e4572e] px-[clamp(1rem,3vw,1.375rem)] py-[clamp(0.5rem,1.75vw,0.625rem)] font-bold text-white shadow-xl">
        <Icon name="gift" size={20} /> Touchez pour ouvrir
      </p>
      <p className="mt-4 text-[clamp(0.75rem,2.5vw,0.8125rem)] text-white/60">Une surprise vous attend à l'intérieur</p>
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

const STORY = [
  {
    img: '/themes/anniversaire-solaire.jpg', alt: 'Lumière dorée au bord de la mer',
    kicker: 'Chapitre 1 — La rencontre',
    title: 'Un marché, un sourire',
    text: 'Tout a commencé un samedi matin, au marché de Sandaga. Léa cherchait des fleurs, Mehdi cherchait un café. Un échange de sourires, un numéro échangé dans la hâte, et le reste appartient déjà à l’histoire.',
  },
  {
    img: '/themes/mariage-romantique.jpg', alt: 'Jardin fleuri de pivoines',
    kicker: 'Chapitre 2 — Le tournant',
    title: 'La promesse sous les pivoines',
    text: 'Deux ans plus tard, au bord du lac, Mehdi a posé un genou à terre entre les pivoines. Léa a dit oui avant même qu’il ait fini sa phrase. Les oiseaux ont fait le reste.',
  },
  {
    img: '/themes/anniversaire-nuit-doree.jpg', alt: 'Ciel étoilé et reflets dorés',
    kicker: 'Chapitre 3 — Le grand jour',
    title: 'Vous, témoins de notre bonheur',
    text: 'Ce 24 mai, nous écrirons la page la plus belle : celle où nous disons « pour la vie » devant ceux que nous aimons. Nous avons tellement hâte de vous y voir.',
  },
];

const PROGRAM = [
  ['18h00', 'Accueil & vin d’honneur', 'Les cocktails et les brassards attendent sous les grandes ombrelle. Prenez le temps de vous installer, de respirer, de nous retrouver.', 'heart'],
  ['19h00', 'La cérémonie', 'Échange des vœux dans le jardin, suivie de la photo de famille sous l’arche fleurie.', 'sparkle'],
  ['20h30', 'Le dîner', 'Un repas de fête en trois services, préparé par nos amis les plus talentueux. Serviettes dorées, rires garantis.', 'cake'],
  ['22h00', 'L’ouverture du bal', 'Premier tour de piste, puis piste libre : les DJs de la soirée vous feront danser jusqu’aux premières étoiles.', 'music'],
  ['00h00', 'Le gâteau & le feu d’artifice', 'La traditionnelle coupe du gâteau, puis une pluie d’or dans le ciel — le moment que nous attendons le plus.', 'sparkle'],
];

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
  const { scrollYProgress } = useScroll();
  const [opened, setOpened] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [form, setForm] = useState({ name: '', guests: 1, message: '', consent: false });
  const [sent, setSent] = useState(false);
  const [celebrate, setCelebrate] = useState(false);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e) => { if (e.key === 'Escape') setLightbox(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  const fade = (delay = 0) => reduceMotion ? {} : {
    initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-80px' }, transition: { duration: 0.7, delay, ease: 'easeOut' },
  };
  const section = 'mx-auto max-w-[clamp(18rem,92vw,64rem)] px-[clamp(1rem,4vw,2rem)] py-[clamp(2.5rem,8vw,4.5rem)]';

  const submit = (e) => {
    e.preventDefault();
    setSent(true);
    if (!reduceMotion) {
      setCelebrate(true);
      setTimeout(() => setCelebrate(false), 2900);
    }
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-[#14101f] text-[#f7ecd2]" style={{ fontFamily: "'Bricolage Grotesque', 'Segoe UI', sans-serif" }}>
      <style>{`
        @keyframes confetti-fly {
          0% { transform: translate(-50%, -50%) rotate(0deg) scale(1); opacity: 1; }
          70% { opacity: 1; }
          100% { transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) rotate(var(--rot)) scale(0.9); opacity: 0; }
        }
        @keyframes float-soft { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        @keyframes twinkle { 0%, 100% { opacity: 0.25; } 50% { opacity: 1; } }
        @keyframes glow-pulse { 0%, 100% { opacity: 0.5; } 50% { opacity: 0.85; } }
      `}</style>

      {!opened && <Opening onOpen={() => setOpened(true)} />}
      <ConfettiBurst active={celebrate} count={64} />
      <motion.div style={{ scaleX: scrollYProgress }} className="fixed inset-x-0 top-0 z-40 h-1 origin-left bg-[#d9a441]" aria-hidden="true" />

      {/* Héro 3D */}
      <header className="relative flex min-h-[clamp(32rem,92svh,56rem)] items-center overflow-hidden px-[clamp(1rem,4vw,2rem)] py-[clamp(3rem,8vw,5rem)]">
        <HeroCanvas reduced={reduceMotion} />
        <div className="pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-[#e4572e]/25 blur-3xl" style={{ animation: 'glow-pulse 5s ease-in-out infinite' }} aria-hidden="true" />
        <div className="pointer-events-none absolute -right-24 bottom-1/4 h-72 w-72 rounded-full bg-[#d9a441]/25 blur-3xl" style={{ animation: 'glow-pulse 6s ease-in-out 1.2s infinite' }} aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#14101f]/70 via-transparent to-[#14101f]" aria-hidden="true" />
        <div className="relative z-10 mx-auto w-full max-w-[clamp(18rem,92vw,48rem)] text-center">
          <motion.p {...fade()} className="text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold uppercase tracking-[0.4em] text-[#d9a441]">Vous êtes invité·e</motion.p>
          <motion.div {...fade(0.1)} className="mx-auto mt-6 flex h-[clamp(4rem,11vw,5.5rem)] w-[clamp(4rem,11vw,5.5rem)] items-center justify-center rounded-full border border-[#d9a441]/60 bg-white/5 font-display text-[clamp(1.4rem,4.5vw,2rem)] font-black text-[#f2e3b8] shadow-xl backdrop-blur" aria-hidden="true">L · M</motion.div>
          <motion.h1 {...fade(0.2)} className="mt-5 font-display text-[clamp(2.6rem,10vw,4.8rem)] font-black leading-[1.02]">Léa <span className="italic text-[#d9a441]">&amp;</span> Mehdi</motion.h1>
          <motion.p {...fade(0.3)} className="mt-4 font-display text-[clamp(1.1rem,4vw,1.4rem)] font-bold capitalize">Samedi 24 mai 2027 · 18h00</motion.p>
          <motion.p {...fade(0.4)} className="mt-2 flex items-center justify-center gap-2 text-[clamp(0.875rem,2.75vw,1rem)] text-white/85"><Icon name="pin" size={18} /> Jardin des Lumières — Dakar, Almadies</motion.p>
          <motion.div {...fade(0.5)} className="mt-[clamp(1.5rem,5vw,2.25rem)] flex flex-wrap justify-center gap-[clamp(0.75rem,2.5vw,1rem)]">
            <a href="#rsvp" className="inline-flex min-h-[clamp(3rem,6vw,3.25rem)] items-center gap-2 rounded-full bg-[#e4572e] px-[clamp(1.25rem,4vw,1.75rem)] py-[clamp(0.625rem,2vw,0.75rem)] font-bold text-white shadow-xl transition hover:brightness-110">
              <Icon name="heart" size={20} /> Confirmer ma présence
            </a>
            <a href="#infos" className="inline-flex min-h-[clamp(3rem,6vw,3.25rem)] items-center gap-2 rounded-full border border-[#d9a441]/60 bg-white/10 px-[clamp(1.25rem,4vw,1.75rem)] py-[clamp(0.625rem,2vw,0.75rem)] font-bold backdrop-blur transition hover:border-[#d9a441]">
              <Icon name="calendar" size={20} /> Infos pratiques
            </a>
          </motion.div>
          <motion.div {...fade(0.6)} className="mt-[clamp(1.5rem,5vw,2.25rem)]"><Countdown /></motion.div>
          <motion.p {...fade(0.7)} className="mt-6 flex items-center justify-center gap-2 text-[clamp(0.8125rem,2.5vw,0.875rem)] text-white/60">
            <Icon name="share" size={16} /> Une invitation créée avec InviteMe
          </motion.p>
        </div>
        <a href="#histoire" className="absolute bottom-[clamp(0.75rem,2.5vw,1rem)] left-1/2 z-10 inline-flex min-h-[clamp(2.75rem,6vw,2.75rem)] -translate-x-1/2 items-center gap-2 rounded-full px-4 text-[clamp(0.75rem,2.5vw,0.875rem)] font-bold text-white/80 hover:text-white" aria-label="Découvrir l'histoire">
          Notre histoire <Icon name="arrow" size={16} className="rotate-90" />
        </a>
      </header>

      {/* Notre histoire */}
      <section id="histoire" className={section}>
        <motion.p {...fade()} className="text-center text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold uppercase tracking-[0.4em] text-[#d9a441]">Il était une fois…</motion.p>
        <motion.h2 {...fade(0.1)} className="mt-3 text-center font-display text-[clamp(1.8rem,7vw,2.6rem)] font-black">Notre histoire</motion.h2>
        <div className="mt-[clamp(2rem,7vw,3.5rem)] space-y-[clamp(2rem,7vw,3.5rem)]">
          {STORY.map((c, i) => (
            <motion.div key={c.title} {...fade()} className={`grid items-center gap-[clamp(1.25rem,4vw,2.5rem)] sm:grid-cols-2 ${i % 2 ? 'sm:[direction:rtl]' : ''}`}>
              <div className="sm:[direction:ltr]">
                <div className="overflow-hidden rounded-[1.5rem] shadow-2xl">
                  <img src={c.img} alt={c.alt} width="1280" height="720" loading="lazy" decoding="async"
                    className="aspect-[4/3] w-full object-cover transition duration-700 hover:scale-105" />
                </div>
              </div>
              <div className="sm:[direction:ltr]">
                <p className="flex items-center gap-2 text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold uppercase tracking-[0.25em] text-[#d9a441]"><Icon name="sparkle" size={16} /> {c.kicker}</p>
                <h3 className="mt-3 font-display text-[clamp(1.5rem,5.5vw,2.1rem)] font-black leading-tight">{c.title}</h3>
                <p className="mt-3 max-w-[clamp(16rem,90vw,28rem)] leading-relaxed text-white/75">{c.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Infos pratiques */}
      <section id="infos" className={section}>
        <motion.h2 {...fade()} className="text-center font-display text-[clamp(1.8rem,7vw,2.6rem)] font-black">Infos pratiques</motion.h2>
        <div className="mt-[clamp(1.5rem,5vw,2.25rem)] grid gap-[clamp(0.75rem,2.5vw,1.25rem)] sm:grid-cols-3">
          {[
            ['calendar', 'Date', 'Samedi 24 mai 2027', 'Cérémonie à 18h00, suivie de la soirée'],
            ['clock', 'Heure', '18h00 — 02h00', 'Vin d’honneur, dîner, puis danse'],
            ['pin', 'Lieu', 'Jardin des Lumières', 'Dakar, Almadies — parking sur place'],
          ].map(([icon, title, main, sub], i) => (
            <motion.article key={title} {...fade(i * 0.1)}
              className="rounded-3xl border border-[#d9a441]/25 bg-[#1d1830]/70 p-[clamp(1.25rem,4vw,1.75rem)] shadow-xl transition hover:-translate-y-1">
              <span className="inline-flex h-[clamp(2.75rem,7vw,3.25rem)] w-[clamp(2.75rem,7vw,3.25rem)] items-center justify-center rounded-full bg-[#d9a441]/15 text-[#d9a441]"><Icon name={icon} size={24} /></span>
              <h3 className="mt-4 font-display text-[clamp(1.15rem,4vw,1.4rem)] font-bold">{title}</h3>
              <p className="mt-1 font-bold text-[#f2e3b8]">{main}</p>
              <p className="mt-1 text-[clamp(0.875rem,2.75vw,0.9375rem)] leading-relaxed text-white/70">{sub}</p>
            </motion.article>
          ))}
        </div>
        <motion.div {...fade()} className="mt-[clamp(1.25rem,4vw,1.75rem)] text-center">
          <a href="https://www.google.com/maps/search/?api=1&query=Dakar%20Almadies" target="_blank" rel="noreferrer"
            className="inline-flex min-h-[clamp(2.75rem,6vw,2.75rem)] items-center gap-2 rounded-full border border-[#d9a441]/50 px-[clamp(1rem,3vw,1.375rem)] py-[clamp(0.5rem,1.75vw,0.625rem)] font-bold text-[#d9a441] transition hover:bg-[#d9a441] hover:text-[#14101f]">
            <Icon name="pin" size={18} /> Itinéraire sur Maps <Icon name="arrow" size={16} />
          </a>
        </motion.div>
      </section>

      {/* Programme */}
      <section className={section}>
        <motion.h2 {...fade()} className="text-center font-display text-[clamp(1.8rem,7vw,2.6rem)] font-black">Le déroulement de la soirée</motion.h2>
        <div className="relative mx-auto mt-[clamp(2rem,7vw,3rem)] max-w-[clamp(18rem,92vw,44rem)]">
          <div className="absolute bottom-4 left-[clamp(0.9rem,3vw,1.15rem)] top-4 w-px bg-gradient-to-b from-[#d9a441]/70 via-[#d9a441]/30 to-transparent" aria-hidden="true" />
          <ol className="space-y-[clamp(1.5rem,5vw,2.25rem)]">
            {PROGRAM.map(([time, title, text, icon], i) => (
              <motion.li key={title} {...fade(i * 0.08)} className="relative pl-[clamp(2.75rem,9vw,3.75rem)]">
                <span className="absolute left-0 top-0 inline-flex h-[clamp(1.9rem,5.5vw,2.3rem)] w-[clamp(1.9rem,5.5vw,2.3rem)] items-center justify-center rounded-full border border-[#d9a441]/50 bg-[#1d1830] text-[#d9a441] shadow-lg"><Icon name={icon} size={18} /></span>
                <p className="font-display text-[clamp(1.15rem,4vw,1.4rem)] font-black text-[#d9a441]">{time}</p>
                <h3 className="mt-0.5 font-display text-[clamp(1.1rem,4vw,1.35rem)] font-bold">{title}</h3>
                <p className="mt-1 max-w-[clamp(16rem,88vw,30rem)] leading-relaxed text-white/70">{text}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* Message */}
      <section className={section}>
        <motion.blockquote {...fade()} className="mx-auto max-w-[clamp(18rem,92vw,42rem)] text-center font-display text-[clamp(1.35rem,5.5vw,2.1rem)] italic leading-relaxed text-[#f2e3b8]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
          « Nous avons hâte de célébrer avec vous, entourés de ceux que nous aimons. Venez avec le cœur léger : il y aura des étoiles, de la musique et beaucoup de rires. »
        </motion.blockquote>
        <motion.p {...fade(0.1)} className="mt-5 flex items-center justify-center gap-2 text-center text-[clamp(0.875rem,2.75vw,1rem)] font-bold uppercase tracking-[0.3em] text-[#d9a441]">
          <Icon name="heart" size={16} /> Léa &amp; Mehdi
        </motion.p>
      </section>

      {/* Galerie */}
      <section className={section}>
        <motion.h2 {...fade()} className="text-center font-display text-[clamp(1.8rem,7vw,2.6rem)] font-black">Un aperçu du lieu</motion.h2>
        <div className="mt-[clamp(1.5rem,5vw,2.25rem)] grid grid-cols-2 gap-[clamp(0.5rem,2vw,0.75rem)] sm:grid-cols-3">
          {GALLERY.map((g, i) => (
            <motion.button key={g.src} {...fade(i * 0.06)} type="button"
              onClick={() => setLightbox(g)} aria-label={`Agrandir : ${g.alt}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl shadow-lg">
              <img src={g.src} alt={g.alt} width="1280" height="720" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
            </motion.button>
          ))}
        </div>
      </section>

      {/* RSVP (démo locale) */}
      <section id="rsvp" className={section}>
        <motion.div {...fade()} className="mx-auto max-w-[clamp(18rem,92vw,36rem)] rounded-[1.75rem] border border-[#d9a441]/30 bg-[#1d1830]/80 p-[clamp(1.25rem,4vw,2rem)] shadow-2xl">
          <h2 className="text-center font-display text-[clamp(1.6rem,6vw,2.1rem)] font-black">Serez-vous des nôtres ?</h2>
          {sent ? (
            <div className="mt-6 flex items-start gap-3 rounded-2xl bg-[#177e70] px-[clamp(1rem,3vw,1.5rem)] py-[clamp(0.75rem,2.5vw,1rem)] font-bold text-white">
              <Icon name="check" size={22} className="mt-0.5 shrink-0" />
              <p>Merci {form.name.split(' ')[0] || ''} ! Votre présence est enregistrée (démo — rien n'est envoyé). À très vite au Jardin des Lumières.</p>
            </div>
          ) : (
            <form className="mt-6 space-y-4" onSubmit={submit}>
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
