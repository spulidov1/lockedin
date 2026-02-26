import { TIER_COLORS } from '@/lib/constants'

export function FocusBanner({ tasks, onComplete }) {
  return (
    <div className="flex items-center gap-3 px-5 py-2.5 border-b border-[var(--border)] bg-[var(--bg2)] overflow-x-auto scrollbar-hide flex-shrink-0">
      <span className="font-display font-bold text-[9px] tracking-[2px] uppercase text-critical flex-shrink-0 flex items-center gap-1.5">
        <svg viewBox="0 0 24 24" className="w-3 h-3 stroke-critical fill-none stroke-2">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
        </svg>
        Focus
      </span>
      <div className="flex items-center gap-2 flex-nowrap">
        {tasks.map(task => (
          <button
            key={task.id}
            onClick={() => onComplete(task)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border2)] hover:border-critical/50 hover:bg-[var(--surface2)] transition-all flex-shrink-0 group"
          >
            <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: TIER_COLORS[task.tier] }} />
            <span className="font-display text-[10px] font-semibold text-[var(--text)] whitespace-nowrap">{task.name}</span>
            <span className="font-display text-[9px] text-[var(--text-3)]">· {task.frequency}</span>
            <svg viewBox="0 0 24 24" className="w-3 h-3 stroke-[var(--text-3)] fill-none stroke-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </button>
        ))}
      </div>
    </div>
  )
}
