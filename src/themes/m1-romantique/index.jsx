// M1 · Jardin romantique — ouverture : enveloppe scellée.
// Le rabat s'ouvre, la carte glisse vers le haut, le sceau se brise.
import OpeningShell, { Burst } from '../OpeningShell.jsx';

export default function Opening({ data, theme, onOpen }) {
  const p = theme.palette;
  return (
    <OpeningShell data={data} theme={theme} onOpen={onOpen}>
      {({ opened }) => (
        <div className="relative flex h-[clamp(9rem,28vh,13rem)] w-full items-center justify-center">
          {opened && <Burst theme={theme} count={22} />}
          <div className="relative h-[clamp(6rem,20vw,8.5rem)] w-[clamp(10rem,38vw,15rem)]" style={{ perspective: '800px' }}>
            {/* Carte qui sort */}
            <div className="absolute inset-x-[clamp(1rem,4vw,1.5rem)] top-[clamp(0.5rem,2vw,0.75rem)] z-0 rounded-lg bg-white px-3 py-2 text-center shadow-xl transition-all duration-700 ease-out"
              style={{ transform: opened ? 'translateY(-38px)' : 'translateY(10px)', opacity: opened ? 1 : 0.4 }}>
              <p className="text-[clamp(0.75rem,2.5vw,0.875rem)] font-bold uppercase tracking-[0.25em]" style={{ color: p.accent }}>Invitation</p>
              <p className="mt-1 text-[clamp(1rem,3.5vw,1.3rem)] font-bold" style={{ fontFamily: theme.fonts.display, color: p.ink }}>
                {data.honoreeName || data.eventTitle}
              </p>
            </div>
            {/* Enveloppe */}
            <div className="absolute inset-0 z-10 rounded-lg shadow-2xl" style={{ background: `linear-gradient(160deg, ${p.soft}, ${p.card})`, border: `1px solid ${p.accent}55` }}>
              <div className="absolute inset-x-0 bottom-0 h-2/3" style={{ background: `linear-gradient(160deg, ${p.soft}, ${p.accent}22)`, clipPath: 'polygon(0 100%, 50% 30%, 100% 100%)' }} />
              {/* Rabat */}
              <div className="absolute inset-x-0 top-0 h-1/2 transition-transform duration-700 ease-out"
                style={{
                  background: `linear-gradient(200deg, ${p.accent}, ${p.accent2})`,
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  transformOrigin: 'top center',
                  transform: opened ? 'rotateX(180deg)' : 'rotateX(0deg)',
                }} />
              {/* Sceau de cire */}
              <div className="absolute left-1/2 top-1/2 z-20 flex h-[clamp(2rem,7vw,2.75rem)] w-[clamp(2rem,7vw,2.75rem)] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full shadow-lg transition-all duration-500"
                style={{ background: `radial-gradient(circle at 35% 30%, ${p.accent2}, ${p.accent})`, color: '#fff', fontFamily: theme.fonts.display, fontWeight: 700, transform: opened ? 'translate(-50%, -50%) scale(0) rotate(-20deg)' : 'translate(-50%, -50%) scale(1) rotate(0deg)' }}>
                {(data.honoreeName || 'I')[0]?.toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      )}
    </OpeningShell>
  );
}
