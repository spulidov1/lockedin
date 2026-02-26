import { getMonthStartBlankCount, getDaysInMonth, isFutureDay, isToday } from '@/lib/dateUtils'
import { TIER_COLORS } from '@/lib/constants'

const DAY_HEADERS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun','Wk']

function getCellColor(done, total, hasCriticalMiss, isFuture) {
  if (isFuture || total === 0) return null
  if (hasCriticalMiss) return 'rgba(239,68,68,0.15)'
  if (done === total)  return 'rgba(34,197,94,0.12)'
  if (done > 0)        return 'rgba(234,179,8,0.12)'
  return 'rgba(239,68,68,0.08)'
}

function getStatusColor(done, total, hasCriticalMiss) {
  if (total === 0) return '#404050'
  if (hasCriticalMiss) return '#ef4444'
  if (done === total)  return '#22c55e'
  if (done > 0)        return '#eab308'
  return '#ef4444'
}

export function CalendarGrid({ year, month, getDayData, selectedDay, onSelectDay, activeFilter, stats, slideDir }) {
  const blanks      = getMonthStartBlankCount(year, month)
  const daysInMonth = getDaysInMonth(year, month)

  // Week summary: group days by ISO week
  const weeks = []
  let week = { days: [], done: 0, total: 0 }

  const cells = []
  for (let d = 1; d <= daysInMonth; d++) {
    const future = isFutureDay(year, month, d)
    const data   = future ? { done: 0, total: 0, hasCriticalMiss: false } : getDayData(d)
    cells.push({ day: d, future, ...data })
  }

  // Group into weeks (Mon-Sun)
  let weekStart = 1 - blanks
  const weekGroups = []
  while (weekStart <= daysInMonth) {
    const group = []
    for (let i = 0; i < 7; i++) {
      const d = weekStart + i
      if (d >= 1 && d <= daysInMonth) group.push(cells[d - 1])
      else group.push(null)
    }
    weekGroups.push(group)
    weekStart += 7
  }

  return (
    <div className="mt-4">
      {/* Day headers */}
      <div className="grid grid-cols-[repeat(7,1fr)_56px] gap-1 mb-1">
        {DAY_HEADERS.map(h => (
          <div key={h} className="text-center font-display text-[9px] font-bold tracking-[1.5px] uppercase text-[var(--text-3)] py-1.5">
            {h}
          </div>
        ))}
      </div>

      {/* Weeks */}
      <div className={`space-y-1 transition-all duration-300 ${slideDir ? 'opacity-0' : 'opacity-100'}`}>
        {weekGroups.map((group, wi) => {
          const weekDone  = group.filter(Boolean).filter(c => !c.future).reduce((s, c) => s + c.done, 0)
          const weekTotal = group.filter(Boolean).filter(c => !c.future).reduce((s, c) => s + c.total, 0)

          return (
            <div key={wi} className="grid grid-cols-[repeat(7,1fr)_56px] gap-1">
              {group.map((cell, ci) => {
                if (!cell) return <div key={ci} className="aspect-square" />

                const bgColor    = getCellColor(cell.done, cell.total, cell.hasCriticalMiss, cell.future)
                const statusColor = getStatusColor(cell.done, cell.total, cell.hasCriticalMiss)
                const isSelected = selectedDay === cell.day
                const isT        = isToday(year, month, cell.day)

                // Dimming logic for active filters
                let dimmed = false
                if (activeFilter === 'perfect' && !cell.future) {
                  dimmed = !(cell.done === cell.total && cell.total > 0)
                } else if (activeFilter === 'missedCritical' && !cell.future) {
                  dimmed = !cell.hasCriticalMiss
                }

                return (
                  <button
                    key={ci}
                    onClick={() => !cell.future && onSelectDay(isSelected ? null : cell.day)}
                    disabled={cell.future}
                    className={`
                      aspect-square rounded-lg flex flex-col items-start justify-between p-1.5
                      border transition-all duration-200
                      ${cell.future ? 'opacity-20 cursor-default border-[var(--border)]' : 'hover:border-[var(--border2)] cursor-pointer'}
                      ${isSelected ? 'border-critical shadow-[0_0_0_1px_rgba(239,68,68,0.5)]' : 'border-[var(--border)]'}
                      ${dimmed ? 'opacity-20' : ''}
                    `}
                    style={{ background: isSelected ? 'rgba(239,68,68,0.1)' : (bgColor || 'var(--surface)') }}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className={`font-display font-bold text-[10px] leading-none ${isT ? 'text-critical' : 'text-[var(--text-2)]'}`}>
                        {cell.day}
                      </span>
                      {isT && <div className="w-1 h-1 rounded-full bg-critical shadow-[0_0_4px_#ef4444]" />}
                    </div>
                    {!cell.future && cell.total > 0 && (
                      <div className="w-full">
                        <div className="font-display text-[8px] text-[var(--text-3)] leading-none">
                          {cell.done}/{cell.total}
                        </div>
                        <div className="w-1.5 h-1.5 rounded-full mt-1" style={{ background: statusColor }} />
                      </div>
                    )}
                  </button>
                )
              })}

              {/* Week summary */}
              <div className="flex flex-col items-center justify-center rounded-lg bg-[var(--surface)] border border-[var(--border)] px-1">
                <span className="font-display font-bold text-[10px] text-[var(--text)]">
                  {weekDone}/{weekTotal}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-3 flex-wrap">
        {[
          { color: '#22c55e', label: 'Full' },
          { color: '#eab308', label: 'Partial' },
          { color: '#ef4444', label: 'Missed critical' },
        ].map(l => (
          <div key={l.label} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ background: l.color }} />
            <span className="font-display text-[9px] text-[var(--text-3)]">{l.label}</span>
          </div>
        ))}
        <span className="font-display text-[9px] text-[var(--text-3)] ml-auto">← → to navigate</span>
      </div>
    </div>
  )
}
