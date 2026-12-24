// N3 · Étoiles des enfants — ouverture : livre qui s'ouvre.
// Deux pages pivotent en 3D et révèlent l'invitation.
import OpeningShell from '../OpeningShell.jsx';

export default function Opening({ data, theme, onOpen }) {
  const p = theme.palette;
  const page = 'absolute top-0 h-full w-1/2 transition-transform duration-[900ms] ease-[cubic-bezier(0.7,0,0.2,1)]';
  return (
    <OpeningShell data={data} theme={theme} onOpen={onOpen}>
      {({ opened }) => (
        <div className="flex h-[clamp(10rem,32vh,14rem)] w-full items-end justify-center" style={{ perspective: '1100px' }}>
          <div className="relative h-full w-[clamp(8rem,30vw,12rem)] rounded-xl shadow-2xl" style={{ background: `linear-gradient(180deg, ${p.accent}, ${p.accent2})`, border: `3px solid ${p.accent2}` }}>
            {/* Page gauche */}
            <div className={`${page} left-0 rounded-l-xl`}
              style={{
                background: `linear-gradient(180deg, #fffaf0, ${p.soft})`,
                transformOrigin: 'right center',
                transform: opened ? 'rotateY(-38deg)' : 'rotateY(0deg)',
                boxShadow: 'inset -6px 0 12px rgba(0,0,0,0.08)',
              }}>
              <p className="mt-[clamp(1rem,4vw,1.5rem)] text-center text-[clamp(1.25rem,5vw,1.75rem)]">🎅</p>
            </div>
            {/* Page droite */}
            <div className={`${page} right-0 rounded-r-xl`}
              style={{
                background: `linear-gradient(180deg, #fffaf0, ${p.soft})`,
                transformOrigin: 'left center',
                transform: opened ? 'rotateY(38deg)' : 'rotateY(0deg)',
                boxShadow: 'inset 6px 0 12px rgba(0,0,0,0.08)',
              }}>
              <p className="mt-[clamp(1rem,4vw,1.5rem)] text-center text-[clamp(1.25rem,5vw,1.75rem)]">🦌</p>
            </div>
            <p className="absolute inset-x-0 bottom-[clamp(0.75rem,2.5vw,1rem)] text-center text-[clamp(0.625rem,2vw,0.75rem)] font-bold uppercase tracking-[0.3em]" style={{ color: '#fff' }}>
              Conte de Noël
            </p>
          </div>
        </div>
      )}
    </OpeningShell>
  );
}
