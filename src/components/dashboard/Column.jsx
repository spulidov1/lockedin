import { TIERS, TIER_LABELS, TIER_COLORS } from '@/lib/constants'
import { TaskCard } from './TaskCard'

export function Column({ label, icon, sub, stats, grouped, completions, periodKey, frequency, onComplete, onUndo, onEdit, onDelete }) {
  const progressColor = stats.pct === 100 ? '#22c55e' : stats.pct >= 50 ? '#eab308' : '#ef4444'

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Column header */}
      <div className="px-5 pt-5 pb-4 border-b border-[var(--border)] flex-shrink-0">
        <div className="flex items-center justify-between mb-0.5">
          <span className="font-display font-black text-[13px] text-[var(--text)]">{icon} {label}</span>
          <span className="font-display text-[10px] text-[var(--text-2)]">{stats.done}/{stats.total}</span>
        </div>
        <div className="font-display text-[9px] text-[var(--text-3)] mb-3">{sub}</div>
        {/* Progress bar */}
        <div className="h-[2px] bg-[var(--surface3)] rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-500"
            style={{ width: `${stats.pct}%`, background: progressColor }} />
        </div>
      </div>

      {/* Task groups */}
      <div className="flex-1 overflow-y-auto scrollbar-hide px-4 py-3 space-y-4">
        {stats.total === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-10 h-10 rounded-full bg-[var(--surface2)] border border-[var(--border)] flex items-center justify-center mb-3">
              <svg viewBox="0 0 24 24" className="w-5 h-5 stroke-[var(--text-3)] fill-none stroke-1.5">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            </div>
            <p className="font-display text-[10px] text-[var(--text-3)] tracking-wider uppercase">No {label.toLowerCase()} tasks</p>
          </div>
        ) : (
          TIERS.map(tier => {
            const tierTasks = grouped[tier]
            if (!tierTasks?.length) return null

            const done  = tierTasks.filter(t => completions.some(c => c.task_id === t.id && c.period_key === periodKey)).length
            const total = tierTasks.length
            const allDone = done === total

            return (
              <div key={tier}>
                <div className="flex items-center gap-2 mb-2 pb-1.5 border-b border-[var(--border)]">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: TIER_COLORS[tier] }} />
                  <span className="font-display font-bold text-[9px] tracking-[1.5px] uppercase"
                    style={{ color: TIER_COLORS[tier] }}>
                    {TIER_LABELS[tier]}
                  </span>
                  <span className="font-display text-[9px] text-[var(--text-3)] ml-auto">{done}/{total}</span>
                </div>
                <div className="space-y-1.5">
                  {tierTasks.map(task => {
                    const isComplete = completions.some(c => c.task_id === task.id && c.period_key === periodKey)
                    return (
                      <TaskCard
                        key={task.id}
                        task={task}
                        isComplete={isComplete}
                        onComplete={() => onComplete(task)}
                        onUndo={() => onUndo(task)}
                        onEdit={() => onEdit(task)}
                        onDelete={() => onDelete(task.id)}
                      />
                    )
                  })}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
