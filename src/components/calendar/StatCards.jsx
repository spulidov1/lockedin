const CARDS = [
  { key: 'perfect',      label: 'Perfect Days',    color: '#22c55e', icon: '✓' },
  { key: 'missedCritical', label: 'Missed Critical', color: '#ef4444', icon: '!' },
  { key: 'avgCompletion',  label: 'Avg Completion',  color: '#eab308', icon: '%' },
  { key: 'mostMissed',   label: 'Most Missed',     color: '#3b82f6', icon: '↓' },
]

export function StatCards({ stats, activeFilter, onFilter }) {
  function getValue(key) {
    if (key === 'perfect')       return stats.perfectDays
    if (key === 'missedCritical') return stats.missedCritical
    if (key === 'avgCompletion')  return `${stats.avgCompletion}%`
    if (key === 'mostMissed')    return stats.mostMissed[0]?.task?.name?.split(' ').slice(0, 2).join(' ') ?? '—'
    return '—'
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
      {CARDS.map(card => {
        const isActive = activeFilter === card.key
        return (
          <button key={card.key} onClick={() => onFilter(isActive ? null : card.key)}
            className={`
              flex flex-col gap-2 px-4 py-4 rounded-xl border text-left
              transition-all hover:-translate-y-0.5
              ${isActive
                ? 'border-current bg-[var(--surface2)]'
                : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border2)]'
              }
            `}
            style={{ color: isActive ? card.color : undefined, borderColor: isActive ? card.color : undefined }}>
            <div className="flex items-center justify-between w-full">
              <span className="font-display text-[9px] font-bold tracking-[2px] uppercase text-[var(--text-3)]">{card.label}</span>
              <span className="font-display text-[11px] font-black" style={{ color: card.color }}>{card.icon}</span>
            </div>
            <span className="font-display font-black text-[22px] leading-none text-[var(--text)] truncate">
              {getValue(card.key)}
            </span>
            {card.key !== 'mostMissed' && (
              <span className="font-display text-[9px] text-[var(--text-3)]">Click to highlight</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
