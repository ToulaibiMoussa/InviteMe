// N2 · Rouge & or — ouverture : boîte à ruban.
// Le couvercle se soulève, le ruban se détache, la lueur des bougies monte.
import OpeningShell from '../OpeningShell.jsx';

export default function Opening({ data, theme, onOpen }) {
  const p = theme.palette;
  return (
    <OpeningShell data={data} theme={theme} onOpen={onOpen}>
      {({ opened }) => (
        <div className="relative flex h-[clamp(9rem,28vh,13rem)] w-full items-center justify-center">
          <div className="absolute rounded-full transition-all duration-1000"
            style={{ width: 'clamp(10rem,38vw,16rem)', height: 'clamp(10rem,38vw,16rem)', background: `radial-gradient(circle, ${p.accent}66, transparent 65%)`, opacity: opened ? 1 : 0.35 }} />
          <div className="relative">
            {/* Couvercle */}
            <div className="absolute -top-[clamp(0.75rem,2.5vw,1rem)] left-1/2 z-10 h-[clamp(1.5rem,5vw,2.25rem)] w-[clamp(6.5rem,22vw,9rem)] -translate-x-1/2 rounded-t-xl transition-all duration-700 ease-out"
              style={{
                background: `linear-gradient(135deg, ${p.accent}, #a83a1f)`,
                transform: opened ? 'translate(-50%, -56px) rotate(-12deg)' : 'translate(-50%, 0) rotate(0deg)',
                boxShadow: '0 10px 24px rgba(0,0,0,0.35)',
              }}>
              <div className="mx-auto h-full w-[clamp(0.75rem,2.5vw,1rem)]" style={{ background: p.accent2 }} />
            </div>
            {/* Boîte */}
            <div className="h-[clamp(4.5rem,15vw,6.5rem)] w-[clamp(5.5rem,19vw,8rem)] rounded-b-xl rounded-t-md shadow-2xl"
              style={{ background: `linear-gradient(160deg, #8f1d1d, ${p.accent})` }}>
              <div className="mx-auto h-full w-[clamp(0.75rem,2.5vw,1rem)]" style={{ background: p.accent2 }} />
            </div>
            {/* Ruban qui tombe */}
            <div className="absolute -right-[clamp(0.75rem,3vw,1.25rem)] top-1/2 h-[clamp(2.5rem,9vw,3.5rem)] w-[clamp(0.75rem,2.5vw,1rem)] rounded-full transition-all duration-700"
              style={{ background: p.accent2, transform: opened ? 'translateY(26px) rotate(18deg)' : 'translateY(0) rotate(0deg)', opacity: opened ? 0.9 : 0.7 }} />
            <div className="absolute -left-[clamp(0.75rem,3vw,1.25rem)] top-1/2 h-[clamp(2.5rem,9vw,3.5rem)] w-[clamp(0.75rem,2.5vw,1rem)] rounded-full transition-all duration-700"
              style={{ background: p.accent2, transform: opened ? 'translateY(26px) rotate(-18deg)' : 'translateY(0) rotate(0deg)', opacity: opened ? 0.9 : 0.7 }} />
          </div>
          <span aria-hidden="true" className="float-y absolute left-[clamp(1rem,8vw,3rem)] text-[clamp(1.6rem,6vw,2.4rem)]">🕯️</span>
          <span aria-hidden="true" className="float-y absolute right-[clamp(1rem,8vw,3rem)] text-[clamp(1.6rem,6vw,2.4rem)]" style={{ animationDelay: '0.7s' }}>🎁</span>
        </div>
      )}
    </OpeningShell>
  );
}
