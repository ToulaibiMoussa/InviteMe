import { useMemo } from 'react'

// Décorations animées selon le thème (confettis, étoiles, cœurs, étincelles…)
export function ThemeDecor({ theme }) {
  const pieces = useMemo(() => {
    const arr = []
    for (let i = 0; i < 28; i++) {
      arr.push({
        left: Math.random() * 100,
        delay: Math.random() * 8,
        duration: 6 + Math.random() * 8,
        size: 6 + Math.random() * 10,
        color: [theme.colors.primary, theme.colors.accent, theme.colors.primaryDark][i % 3],
        round: Math.random() > 0.5
      })
    }
    return arr
  }, [theme])

  if (theme.decoration === 'confetti') {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {pieces.map((p, i) => (
          <span
            key={i}
            className="confetti-piece"
            style={{
              left: `${p.left}%`,
              width: p.size,
              height: p.size * (p.round ? 1 : 0.5),
              background: p.color,
              borderRadius: p.round ? '50%' : '2px',
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`
            }}
          />
        ))}
      </div>
    )
  }
  if (theme.decoration === 'stars' || theme.decoration === 'sparkles') {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {pieces.slice(0, 18).map((p, i) => (
          <span
            key={i}
            className="absolute animate-pulse-soft"
            style={{
              left: `${p.left}%`,
              top: `${(i * 37) % 90}%`,
              fontSize: p.size + 6,
              animationDelay: `${p.delay}s`,
              color: theme.colors.accent
            }}
          >
            {theme.decoration === 'stars' ? '✦' : '✧'}
          </span>
        ))}
      </div>
    )
  }
  if (theme.decoration === 'hearts') {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {pieces.slice(0, 14).map((p, i) => (
          <span
            key={i}
            className="absolute animate-floaty"
            style={{
              left: `${p.left}%`,
              top: `${(i * 29) % 85}%`,
              fontSize: p.size + 8,
              animationDelay: `${p.delay}s`,
              opacity: 0.35
            }}
          >
            ♥
          </span>
        ))}
      </div>
    )
  }
  if (theme.decoration === 'floral') {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <span className="absolute -top-6 -left-6 text-7xl opacity-20 animate-spin-slow">❀</span>
        <span className="absolute -bottom-8 -right-8 text-8xl opacity-20 animate-spin-slow">❀</span>
        <span className="absolute top-1/3 -right-4 text-5xl opacity-15 animate-floaty">✿</span>
        <span className="absolute bottom-1/4 -left-4 text-5xl opacity-15 animate-floaty">✿</span>
      </div>
    )
  }
  if (theme.decoration === 'grid') {
    return (
      <div
        className="absolute inset-0 pointer-events-none opacity-10"
        style={{
          backgroundImage: `linear-gradient(${theme.colors.heroText} 1px, transparent 1px), linear-gradient(90deg, ${theme.colors.heroText} 1px, transparent 1px)`,
          backgroundSize: '44px 44px'
        }}
      />
    )
  }
  return null
}
