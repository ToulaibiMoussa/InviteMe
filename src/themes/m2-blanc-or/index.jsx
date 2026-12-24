// M2 · Blanc & or — ouverture : portail.
// Une arche ivoire s'ouvre, deux anneaux dorés tournent autour.
import OpeningShell from '../OpeningShell.jsx';

export default function Opening({ data, theme, onOpen }) {
  const p = theme.palette;
  const ring = 'absolute left-1/2 top-1/2 rounded-full transition-all duration-1000 ease-out';
  return (
    <OpeningShell data={data} theme={theme} onOpen={onOpen}>
      {({ opened }) => (
        <div className="relative flex h-[clamp(10rem,32vh,14rem)] w-full items-center justify-center">
          {/* Anneaux dorés */}
          <div className={`${ring} h-[clamp(5.5rem,20vw,7.5rem)] w-[clamp(5.5rem,20vw,7.5rem)] -translate-x-1/2 -translate-y-1/2`}
            style={{ border: `2px solid ${p.accent}`, transform: opened ? 'translate(-50%, -50%) scale(1.35) rotate(40deg)' : 'translate(-50%, -50%) scale(1) rotate(0deg)', opacity: opened ? 0.9 : 0.5 }} />
          <div className={`${ring} h-[clamp(5.5rem,20vw,7.5rem)] w-[clamp(5.5rem,20vw,7.5rem)] -translate-x-1/2 -translate-y-1/2`}
            style={{ border: `2px solid ${p.accent2}`, transform: opened ? 'translate(-50%, -50%) scale(1.35) rotate(-40deg)' : 'translate(-50%, -50%) scale(1) rotate(0deg)', opacity: opened ? 0.9 : 0.5 }} />
          {/* Arche */}
          <div className="relative h-[clamp(8rem,27vw,11rem)] w-[clamp(6rem,22vw,9rem)] rounded-t-full border-[3px] shadow-2xl transition-all duration-1000 ease-out"
            style={{
              borderColor: p.accent,
              background: `linear-gradient(180deg, ${p.card}, ${p.soft})`,
              transform: opened ? 'scale(1.12)' : 'scale(1)',
            }}>
            <div className="absolute inset-x-0 top-[clamp(1rem,4vw,1.5rem)] mx-auto flex h-[clamp(3rem,11vw,4.5rem)] w-[clamp(3rem,11vw,4.5rem)] items-center justify-center rounded-full text-[clamp(1.5rem,6vw,2.25rem)]"
              style={{ background: `radial-gradient(circle at 35% 30%, ${p.accent2}, ${p.accent})`, color: '#fff', fontFamily: theme.fonts.display }}>
              ♥
            </div>
            <p className="absolute inset-x-0 bottom-[clamp(0.75rem,2.5vw,1rem)] text-center text-[clamp(0.625rem,2vw,0.75rem)] font-bold uppercase tracking-[0.3em]" style={{ color: p.accent2 }}>
              {data.honoreeName ? data.honoreeName.split(' & ').length > 1 ? 'Nous disons oui' : 'Mariage' : 'Mariage'}
            </p>
          </div>
        </div>
      )}
    </OpeningShell>
  );
}
