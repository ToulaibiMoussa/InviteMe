// A2 · Nuit dorée — ouverture : rideau de théâtre qui s'ouvre.
// Deux panneaux bleu nuit et or glissent de part et d'autre.
import OpeningShell, { Stars } from '../OpeningShell.jsx';

export default function Opening({ data, theme, onOpen }) {
  const p = theme.palette;
  const panel = 'absolute top-0 h-full w-1/2 transition-transform duration-[900ms] ease-[cubic-bezier(0.7,0,0.2,1)]';
  const fringe = 'repeating-linear-gradient(90deg, rgba(217,164,65,0.9) 0 8px, rgba(217,164,65,0.35) 8px 16px)';
  return (
    <OpeningShell data={data} theme={theme} onOpen={onOpen}>
      {({ opened }) => (
        <div className="relative h-[clamp(9rem,28vh,13rem)] w-full overflow-hidden rounded-2xl shadow-2xl" style={{ border: `1px solid ${p.accent}55` }}>
          <Stars count={18} />
          <div className={`${panel} left-0`} style={{
            background: `linear-gradient(90deg, #0d1526, #1c2c4d 70%, ${p.accent})`,
            transform: opened ? 'translateX(-102%)' : 'translateX(0)',
          }}>
            <div className="absolute bottom-0 right-0 top-0 w-3" style={{ background: fringe }} />
          </div>
          <div className={`${panel} right-0`} style={{
            background: `linear-gradient(-90deg, #0d1526, #1c2c4d 70%, ${p.accent})`,
            transform: opened ? 'translateX(102%)' : 'translateX(0)',
          }}>
            <div className="absolute bottom-0 left-0 top-0 w-3" style={{ background: fringe }} />
          </div>
          <p className="absolute inset-0 flex items-center justify-center text-[clamp(2rem,9vw,3rem)]" style={{ fontFamily: theme.fonts.display, color: p.accent }}>✦</p>
        </div>
      )}
    </OpeningShell>
  );
}
