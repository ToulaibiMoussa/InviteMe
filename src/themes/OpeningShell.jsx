// ─────────────────────────────────────────────────────────────────────────────
// Ouverture des pages d'invitation : écran plein écran, au toucher.
// Chaque thème fournit sa propre scène (gift, rideau, porte, enveloppe…)
// via le registre `src/themes/registry.js` ; cette coquille gère le fond,
// le titre, la consigne et la séquence d'ouverture commune.
//
// Accessibilité : le conteneur est un bouton clavier (Entrée / Espace),
// « réduire les animations » ouvre immédiatement sans séquence.
// ─────────────────────────────────────────────────────────────────────────────
import { useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { formatDateFR } from '../lib/format.js';

export default function OpeningShell({ data, theme, onOpen, children }) {
  const [opened, setOpened] = useState(false);
  const reduceMotion = useReducedMotion();
  const p = theme.palette;
  const dateLabel = formatDateFR(data.eventDate, data.eventTime);

  const handleOpen = () => {
    if (opened) return;
    if (reduceMotion) { onOpen(); return; }
    setOpened(true);
    // Laisse l'animation de sortie de la scène jouer avant de démonter.
    setTimeout(onOpen, 700);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden"
      style={{ backgroundColor: p.bg, color: p.ink, fontFamily: theme.fonts.body }}
      onClick={handleOpen}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleOpen(); } }}
      role="button"
      tabIndex={0}
      aria-label={`Ouvrir l'invitation : ${data.eventTitle || data.honoreeName || 'invitation'}`}
    >
      <img src={theme.image} alt="" width="1280" height="720" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0" aria-hidden="true"
        style={{ background: `linear-gradient(180deg, ${p.bg}55, ${p.bg}cc 55%, ${p.bg}f2)` }} />
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-[clamp(1rem,4vw,2rem)] py-[clamp(1.5rem,5vw,2.5rem)] text-center">
        {children({ opened })}
        <p className="mt-[clamp(0.8125rem,2vw,1.25rem)] text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold uppercase tracking-[0.35em]" style={{ color: p.accent }}>
          Vous êtes invité·e
        </p>
        <h1 className="mt-[clamp(0.5rem,1.5vw,0.75rem)] max-w-[clamp(18rem,92vw,36rem)] text-[clamp(1.9rem,8vw,3.4rem)] leading-[1.08]"
          style={{ fontFamily: theme.fonts.display, fontWeight: 700 }}>
          {data.eventTitle || data.honoreeName}
        </h1>
        {data.eventTitle && data.honoreeName && (
          <p className="mt-[clamp(0.25rem,1vw,0.5rem)] text-[clamp(1rem,3.5vw,1.3rem)] italic" style={{ fontFamily: theme.fonts.display, color: p.accent }}>
            pour {data.honoreeName}
          </p>
        )}
        {dateLabel && <p className="mt-[clamp(0.5rem,1.5vw,0.75rem)] text-[clamp(1rem,3.5vw,1.2rem)] font-bold capitalize" style={{ fontFamily: theme.fonts.display }}>{dateLabel}</p>}
        {data.place && <p className="mt-[clamp(0.25rem,1vw,0.5rem)] opacity-90">📍 {data.place}</p>}
        <p className={`mt-[clamp(1.5rem,5vw,2.25rem)] inline-flex min-h-[clamp(2.75rem,6vw,2.75rem)] items-center rounded-lg px-[clamp(1rem,3vw,1.375rem)] py-[clamp(0.5rem,1.75vw,0.625rem)] text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold text-white shadow-xl ${opened ? 'opacity-0' : 'animate-pulse'}`}
          style={{ backgroundColor: p.accent }}>
          👆 Touchez pour ouvrir
        </p>
      </div>
    </div>
  );
}

// Explosion de confettis DOM (légère : ~28 pièces, transform/opacity seuls).
// Utilisé par les ouvertures « éclatement » (A1, M1) et la célébration RSVP.
export function Burst({ theme, count = 28, className = '' }) {
  const colors = [theme.palette.accent, theme.palette.accent2, theme.palette.soft, '#ffffff'];
  const pieces = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const dist = 90 + Math.random() * 160;
    const size = 6 + Math.random() * 7;
    return (
      <span key={i} aria-hidden="true" className={`burst-piece ${className}`}
        style={{
          '--dx': `${Math.cos(angle) * dist}px`,
          '--dy': `${Math.sin(angle) * dist - 60}px`,
          '--rot': `${(Math.random() * 720 - 360).toFixed(0)}deg`,
          width: `${size}px`, height: `${size * 0.6}px`,
          backgroundColor: colors[i % colors.length],
          animationDelay: `${(Math.random() * 0.08).toFixed(3)}s`,
        }} />
    );
  });
  return <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center" aria-hidden="true">{pieces}</div>;
}

// Petites étoiles scintillantes (décor 2D, CSS seul).
export function Stars({ count = 14 }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="twinkle absolute rounded-full bg-white"
          style={{
            left: `${(i * 67.3) % 100}%`, top: `${(i * 37.9) % 100}%`,
            width: `${3 + (i % 3) * 2}px`, height: `${3 + (i % 3) * 2}px`,
            animationDelay: `${(i * 0.37) % 2}s`,
          }} />
      ))}
    </div>
  );
}
