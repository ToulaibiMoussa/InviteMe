export default function Program({ event, theme }) {
  const c = theme.colors
  return (
    <section id="programme" className="py-16 px-6" style={{ background: c.bgAlt }}>
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-xs font-bold tracking-[0.3em] uppercase mb-3" style={{ color: c.primary }}>Déroulement</p>
          <h2 className="text-3xl md:text-4xl font-bold" style={{ color: c.text, fontFamily: `'${theme.fonts.heading}', serif` }}>Programme de la journée</h2>
        </div>
        <div className="relative">
          <div className="absolute left-5 md:left-1/2 top-0 bottom-0 w-0.5 -translate-x-1/2" style={{ background: c.border }} />
          <div className="space-y-8">
            {event.program.map((item, i) => (
              <div key={i} className={`relative flex ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'} items-start gap-6`}>
                <div
                  className="absolute left-5 md:left-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-4 z-10 mt-1.5"
                  style={{ background: c.primary, borderColor: c.bgAlt }}
                />
                <div
                  className={`ml-14 md:ml-0 md:w-[calc(50%-2rem)] rounded-2xl p-5 shadow-md border ${i % 2 === 0 ? 'md:mr-auto' : 'md:ml-auto'}`}
                  style={{ background: c.card, borderColor: c.border }}
                >
                  <span
                    className="inline-block px-3 py-1 rounded-full text-xs font-bold mb-2"
                    style={{ background: c.badge, color: c.primaryDark }}
                  >
                    {item.time}
                  </span>
                  <h3 className="text-lg font-bold mb-1" style={{ color: c.text }}>{item.title}</h3>
                  <p className="text-sm" style={{ color: c.textSoft }}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
