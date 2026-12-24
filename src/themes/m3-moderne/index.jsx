// M3 · Lignes modernes — ouverture : géométrie qui se dessine.
// Des traits SVG se tracent, la grande typographie se révèle.
import OpeningShell from '../OpeningShell.jsx';

export default function Opening({ data, theme, onOpen }) {
  const p = theme.palette;
  const draw = (d, delay) => ({
    d,
    style: {
      fill: 'none', stroke: p.accent, strokeWidth: 2,
      strokeDasharray: 400, strokeDashoffset: d ? 400 : 0,
      transition: `stroke-dashoffset 1.1s ease ${delay}ms`,
      transitionDelay: delay + 'ms',
    },
  });
  return (
    <OpeningShell data={data} theme={theme} onOpen={onOpen}>
      {({ opened }) => (
        <div className="relative flex h-[clamp(9rem,28vh,13rem)] w-full flex-col items-center justify-center gap-[clamp(0.75rem,2.5vw,1rem)]">
          <svg viewBox="0 0 320 90" className="w-[clamp(14rem,55vw,20rem)]" aria-hidden="true">
            <path {...draw('M10 45 H150 M170 45 H310', opened ? 0 : 0)} />
            <path {...draw('M160 10 L160 80', opened ? 150 : 150)} />
            <circle cx="160" cy="45" r="18" fill="none" stroke={p.accent2} strokeWidth="2"
              style={{ strokeDasharray: 120, strokeDashoffset: opened ? 0 : 120, transition: 'stroke-dashoffset 0.9s ease 300ms' }} />
          </svg>
          <p className="text-[clamp(0.75rem,2.5vw,0.8125rem)] font-bold uppercase tracking-[0.45em] transition-all duration-700"
            style={{ color: p.accent, letterSpacing: opened ? '0.45em' : '0.15em', opacity: opened ? 1 : 0.7 }}>
            {data.honoreeName || data.eventTitle}
          </p>
          <div className="h-px w-[clamp(6rem,24vw,9rem)] transition-all duration-700" style={{ background: p.accent, transform: opened ? 'scaleX(1)' : 'scaleX(0.3)' }} />
        </div>
      )}
    </OpeningShell>
  );
}
