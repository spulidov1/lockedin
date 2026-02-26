import { buildPeriodKey } from '@/lib/periodUtils'
import { MONTH_NAMES, TIER_COLORS } from '@/lib/constants'

export function DetailPanel({ day, year, month, tasks, completions, mostMissed, mode, onClose }) {
  const isMostMissed = mode === 'mostMissed'
  const maxMissCount = mostMissed[0]?.count ?? 1

  // Day mode data
  const dailyKey = day ? buildPeriodKey('daily', year, month, day) : null

  const completed = dailyKey ? tasks.filter(t =>
    t.frequency === 'daily' && completions.some(c => c.task_id === t.id && c.period_key === dailyKey)
  ) : []

  const missed = dailyKey ? tasks.filter(t =>
    t.frequency === 'daily' && !completions.some(c => c.task_id === t.id && c.period_key === dailyKey)
  ) : []

  return (
    <div className="mt-4 rounded-2xl border border-[var(--border2)] bg-[var(--glass-bg)] backdrop-blur-xl overflow-hidden"
      style={{ boxShadow: '0 8px 40px rgba(0,0,0,0.4)' }}>
      <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
        <div>
          <div className="font-display font-black text-sm text-[var(--text)]">
            {isMostMissed
              ? 'Most Missed Tasks'
              : `${MONTH_NAMES[month]} ${day}, ${year}`
            }
          </div>
          {!isMostMissed && dailyKey && (
            <div className="font-display text-[10px] text-[var(--text-2)] mt-0.5">
              {completed.length} completed · {missed.length} missed
            </div>
          )}
        </div>
        <button onClick={onClose}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-[var(--surface2)] text-[var(--text-2)] hover:text-[var(--text)] transition-colors">
          <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-current fill-none stroke-2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <div className="p-5">
        {isMostMissed ? (
          /* Most missed list */
          <div className="space-y-3">
            {mostMissed.length === 0 ? (
              <p className="text-[var(--text-2)] text-sm text-center py-4">All tasks completed this month 🎉</p>
            ) : mostMissed.map(({ task, count }, i) => (
              <div key={task.id} className="flex items-center gap-3">
                <span className="font-display font-black text-[10px] text-[var(--text-3)] w-4 text-right">{i + 1}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-display text-[11px] font-semibold text-[var(--text)]">{task.name}</span>
                    <span className="font-display text-[10px] text-[var(--text-2)]">{count}×</span>
                  </div>
                  <div className="h-1.5 bg-[var(--surface3)] rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${(count / maxMissCount) * 100}%`, background: TIER_COLORS[task.tier] }} />
                  </div>
                </div>
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: TIER_COLORS[task.tier] }} />
              </div>
            ))}
          </div>
        ) : (
          /* Day detail */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Missed */}
            <div>
              <div className="font-display text-[9px] font-bold tracking-[2px] uppercase text-critical mb-3">Missed</div>
              {missed.length === 0 ? (
                <p className="text-[var(--text-2)] text-[12px]">Nothing missed ✓</p>
              ) : missed.map(t => (
                <div key={t.id} className="flex items-center gap-2.5 mb-2">
                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: TIER_COLORS[t.tier] }} />
                  <span className="text-[12px] text-[var(--text)]">{t.name}</span>
                </div>
              ))}
            </div>
            {/* Completed */}
            <div>
              <div className="font-display text-[9px] font-bold tracking-[2px] uppercase text-green-400 mb-3">Completed</div>
              {completed.length === 0 ? (
                <p className="text-[var(--text-2)] text-[12px]">Nothing completed</p>
              ) : completed.map(t => (
                <div key={t.id} className="flex items-center gap-2.5 mb-2 opacity-60">
                  <svg viewBox="0 0 24 24" className="w-3 h-3 stroke-green-400 fill-none stroke-2 flex-shrink-0">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  <span className="text-[12px] text-[var(--text)] line-through">{t.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
