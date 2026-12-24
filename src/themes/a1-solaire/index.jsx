// A1 · Soleil & confettis — ouverture : cadeau qui éclate.
// Le couvercle vole, les confettis partent dans toutes les directions.
import OpeningShell, { Burst } from '../OpeningShell.jsx';

export default function Opening({ data, theme, onOpen }) {
  const p = theme.palette;
  return (
    <OpeningShell data={data} theme={theme} onOpen={onOpen}>
      {({ opened }) => (
        <div className="relative flex h-[clamp(9rem,28vh,13rem)] w-full items-center justify-center">
          {opened && <Burst theme={theme} count={32} />}
          <div className="relative transition-transform duration-700 ease-out" style={{ transform: opened ? 'scale(1.15)' : 'scale(1)' }}>
            {/* Couvercle */}
            <div className="absolute -top-[clamp(0.75rem,2.5vw,1rem)] left-1/2 z-10 h-[clamp(1.5rem,5vw,2.25rem)] w-[clamp(6.5rem,22vw,9rem)] -translate-x-1/2 rounded-t-xl transition-all duration-700 ease-out"
              style={{
                background: `linear-gradient(135deg, ${p.accent}, ${p.accent2})`,
                transform: opened ? 'translate(-50%, -70px) rotate(-24deg)' : 'translate(-50%, 0) rotate(0deg)',
                boxShadow: '0 10px 24px rgba(35,32,28,0.25)',
              }}>
              <div className="mx-auto h-full w-[clamp(0.75rem,2.5vw,1rem)]" style={{ background: p.accent2 }} />
            </div>
            {/* Boîte */}
            <div className="h-[clamp(4.5rem,15vw,6.5rem)] w-[clamp(5.5rem,19vw,8rem)] rounded-b-xl rounded-t-md shadow-2xl transition-transform duration-700"
              style={{ background: `linear-gradient(160deg, ${p.soft}, ${p.accent})`, transform: opened ? 'translateY(10px)' : 'translateY(0)' }}>
              <div className="mx-auto h-full w-[clamp(0.75rem,2.5vw,1rem)]" style={{ background: p.accent2 }} />
            </div>
          </div>
          {/* Ballons qui montent */}
          <span aria-hidden="true" className="float-y absolute left-[clamp(1rem,8vw,3rem)] text-[clamp(1.6rem,6vw,2.4rem)]">🎈</span>
          <span aria-hidden="true" className="float-y absolute right-[clamp(1rem,8vw,3rem)] text-[clamp(1.6rem,6vw,2.4rem)]" style={{ animationDelay: '0.8s' }}>🎉</span>
        </div>
      )}
    </OpeningShell>
  );
}
