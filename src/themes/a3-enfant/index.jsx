// A3 · Douceur d'enfant — ouverture : porte magique.
// La porte pivote en 3D sur sa charnière et révèle l'invitation.
import OpeningShell from '../OpeningShell.jsx';

export default function Opening({ data, theme, onOpen }) {
  const p = theme.palette;
  return (
    <OpeningShell data={data} theme={theme} onOpen={onOpen}>
      {({ opened }) => (
        <div className="flex h-[clamp(10rem,32vh,14rem)] w-full items-end justify-center" style={{ perspective: '1000px' }}>
          <div className="relative h-full w-[clamp(7rem,26vw,10.5rem)] rounded-t-2xl shadow-2xl" style={{ background: `linear-gradient(180deg, ${p.soft}, ${p.accent}33)`, border: `3px solid ${p.accent}` }}>
            <div className="absolute inset-x-[clamp(0.5rem,2vw,0.75rem)] top-[clamp(0.5rem,2vw,0.75rem)] h-[clamp(1.5rem,5vw,2.25rem)] rounded-full text-center leading-[2]"
              style={{ background: p.accent, fontSize: 'clamp(0.9rem,3vw,1.2rem)' }}>🐰</div>
            <div className="absolute right-[clamp(0.75rem,3vw,1.25rem)] top-1/2 h-[clamp(0.75rem,2.5vw,1rem)] w-[clamp(0.75rem,2.5vw,1rem)] rounded-full shadow" style={{ background: p.accent2, transform: opened ? 'translateX(10px)' : 'none' }} />
            {/* Porte */}
            <div className="absolute inset-0 rounded-t-2xl transition-transform duration-[900ms] ease-[cubic-bezier(0.7,0,0.2,1)]"
              style={{
                background: `linear-gradient(180deg, ${p.accent}, ${p.accent2})`,
                transformOrigin: 'left center',
                transform: opened ? 'rotateY(-72deg)' : 'rotateY(0deg)',
                boxShadow: 'inset -8px 0 16px rgba(0,0,0,0.15)',
              }}>
              <div className="mx-auto mt-[clamp(1rem,4vw,1.5rem)] h-[clamp(2.5rem,9vw,3.5rem)] w-[clamp(2.5rem,9vw,3.5rem)] rounded-full border-4 flex items-center justify-center text-[clamp(1.25rem,4vw,1.75rem)]"
                style={{ borderColor: 'rgba(255,255,255,0.85)', background: 'rgba(255,255,255,0.25)' }}>★</div>
            </div>
          </div>
        </div>
      )}
    </OpeningShell>
  );
}
