import { useEffect, useState } from 'react'

function useCountdown(targetDate) {
  const [diff, setDiff] = useState(() => Math.max(0, new Date(targetDate) - new Date()))
  useEffect(() => {
    const t = setInterval(() => setDiff(Math.max(0, new Date(targetDate) - new Date())), 1000)
    return () => clearInterval(t)
  }, [targetDate])
  const days = Math.floor(diff / 86400000)
  const hours = Math.floor((diff % 86400000) / 3600000)
  const mins = Math.floor((diff % 3600000) / 60000)
  const secs = Math.floor((diff % 60000) / 1000)
  return { days, hours, mins, secs }
}

export default function Countdown({ date, theme }) {
  const { days, hours, mins, secs } = useCountdown(date)
  const c = theme.colors
  const units = [
    { v: days, l: 'Jours' },
    { v: hours, l: 'Heures' },
    { v: mins, l: 'Minutes' },
    { v: secs, l: 'Secondes' }
  ]
  return (
    <section className="py-16 px-6" style={{ background: c.bg }}>
      <div className="max-w-3xl mx-auto text-center">
        <p className="text-xs font-bold tracking-[0.3em] uppercase mb-3" style={{ color: c.primary }}>Plus que</p>
        <h2 className="text-3xl md:text-4xl font-bold mb-10" style={{ color: c.text, fontFamily: `'${theme.fonts.heading}', serif` }}>
          Compte à rebours
        </h2>
        <div className="grid grid-cols-4 gap-3 md:gap-5">
          {units.map((u) => (
            <div
              key={u.l}
              className="rounded-2xl py-6 md:py-8 shadow-lg border"
              style={{ background: c.card, borderColor: c.border }}
            >
              <div className="text-3xl md:text-5xl font-extrabold tabular-nums" style={{ color: c.primary, fontFamily: `'${theme.fonts.heading}', serif` }}>
                {String(u.v).padStart(2, '0')}
              </div>
              <div className="text-[11px] md:text-xs font-semibold uppercase tracking-widest mt-2" style={{ color: c.textSoft }}>{u.l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
