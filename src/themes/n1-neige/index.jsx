// N1 · Neige & lumières — ouverture : vitre givrée à essuyer.
// Le givre se dissipe en touchant, comme on essuie une vitre.
import OpeningShell from '../OpeningShell.jsx';

export default function Opening({ data, theme, onOpen }) {
  const p = theme.palette;
  return (
    <OpeningShell data={data} theme={theme} onOpen={onOpen}>
      {({ opened }) => (
        <div className="relative h-[clamp(10rem,32vh,14rem)] w-full overflow-hidden rounded-2xl shadow-2xl" style={{ border: `1px solid ${p.accent}55` }}>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <span aria-hidden="true" className="float-y text-[clamp(2rem,8vw,3rem)]">⛄</span>
            <span aria-hidden="true" className="text-[clamp(1.25rem,5vw,1.75rem)] tracking-[0.4em]" style={{ color: p.accent }}>✦ ✦ ✦</span>
          </div>
          {/* Givre */}
          <div className="absolute inset-0 transition-all duration-1000 ease-out"
            style={{
              background: 'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.85), rgba(210,230,250,0.92) 45%, rgba(160,190,220,0.95))',
              backdropFilter: 'blur(3px)',
              opacity: opened ? 0 : 1,
              transform: opened ? 'translateY(-40px)' : 'translateY(0)',
            }}>
            <p className="absolute inset-x-0 top-[clamp(0.75rem,3vw,1.25rem)] text-center text-[clamp(0.875rem,3vw,1.125rem)] font-bold" style={{ color: '#3d5a80' }}>
              ❄ Essuyez pour découvrir ❄
            </p>
          </div>
        </div>
      )}
    </OpeningShell>
  );
}
