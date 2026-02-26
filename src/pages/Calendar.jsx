import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCalendar } from '@/hooks/useCalendar'
import { ThemePill } from '@/components/shared/ThemePill'
import { CalendarGrid } from '@/components/calendar/CalendarGrid'
import { MonthlyRing } from '@/components/calendar/MonthlyRing'
import { StatCards } from '@/components/calendar/StatCards'
import { DetailPanel } from '@/components/calendar/DetailPanel'
import { buildPeriodKey, getPeriodKeyForDate } from '@/lib/periodUtils'
import { getDaysInMonth, isFutureDay } from '@/lib/dateUtils'
import { MONTH_NAMES } from '@/lib/constants'

export default function Calendar() {
  const navigate = useNavigate()
  const now = new Date()

  const [calDate, setCalDate]         = useState({ year: now.getFullYear(), month: now.getMonth() })
  const [selectedDay, setSelectedDay] = useState(null)
  const [activeFilter, setActiveFilter] = useState(null) // 'perfect'|'missedCritical'|'mostMissed'|null
  const [slideDir, setSlideDir]       = useState(null)

  const { completions, tasks, loading, fetchMonth } = useCalendar()

  useEffect(() => {
    fetchMonth(calDate.year, calDate.month)
  }, [calDate.year, calDate.month, fetchMonth])

  // Keyboard navigation
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'ArrowLeft')  changeMonth(-1)
      if (e.key === 'ArrowRight') changeMonth(1)
      if (e.key === 'Escape') { setSelectedDay(null); setActiveFilter(null) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [calDate]) // eslint-disable-line react-hooks/exhaustive-deps

  function changeMonth(dir) {
    setSlideDir(dir > 0 ? 'left' : 'right')
    setSelectedDay(null)
    setActiveFilter(null)
    setCalDate(prev => {
      const d = new Date(prev.year, prev.month + dir, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })
    setTimeout(() => setSlideDir(null), 300)
  }

  function goToday() {
    setCalDate({ year: now.getFullYear(), month: now.getMonth() })
    setSelectedDay(null)
    setActiveFilter(null)
  }

  // Get completions for a specific day
  function getDayData(day) {
    const dailyKey   = buildPeriodKey('daily',   calDate.year, calDate.month, day)
    const weeklyKey  = buildPeriodKey('weekly',  calDate.year, calDate.month, day)
    const monthlyKey = buildPeriodKey('monthly', calDate.year, calDate.month, day)

    const dailyTasks = tasks.filter(t => t.frequency === 'daily')
    const done = dailyTasks.filter(t => completions.some(c => c.task_id === t.id && c.period_key === dailyKey)).length

    const hasCriticalMiss = tasks
      .filter(t => t.tier === 'critical' && t.frequency === 'daily')
      .some(t => !completions.some(c => c.task_id === t.id && c.period_key === dailyKey))

    return {
      done,
      total: dailyTasks.length,
      hasCriticalMiss,
      periodKeys: { daily: dailyKey, weekly: weeklyKey, monthly: monthlyKey },
    }
  }

  // Compute month stats for stat cards
  const monthStats = useCallback(() => {
    const daysInMonth = getDaysInMonth(calDate.year, calDate.month)
    let perfectDays = 0, missedCritical = 0, totalDone = 0, totalPossible = 0
    const missMap = {}

    for (let d = 1; d <= daysInMonth; d++) {
      if (isFutureDay(calDate.year, calDate.month, d)) break

      const { done, total, hasCriticalMiss, periodKeys } = getDayData(d)
      totalDone      += done
      totalPossible  += total
      if (done === total && total > 0) perfectDays++
      if (hasCriticalMiss) missedCritical++

      // Track most missed
      tasks.filter(t => t.frequency === 'daily').forEach(t => {
        const isComplete = completions.some(c => c.task_id === t.id && c.period_key === periodKeys.daily)
        if (!isComplete) {
          missMap[t.id] = (missMap[t.id] || 0) + 1
        }
      })
    }

    const mostMissed = Object.entries(missMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([id, count]) => ({ task: tasks.find(t => t.id === id), count }))
      .filter(x => x.task)

    return {
      perfectDays,
      missedCritical,
      avgCompletion: totalPossible === 0 ? 0 : Math.round((totalDone / totalPossible) * 100),
      mostMissed,
    }
  }, [calDate, completions, tasks]) // eslint-disable-line react-hooks/exhaustive-deps

  const stats = monthStats()

  return (
    <div className="min-h-screen bg-[var(--bg)] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between px-5 h-[58px] border-b border-[var(--border)] bg-[var(--glass-bg)] backdrop-blur-xl">
        <button onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 font-display text-[11px] font-bold tracking-wider uppercase text-[var(--text-2)] hover:text-[var(--text)] transition-colors">
          <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-current fill-none stroke-2"><polyline points="15 18 9 12 15 6"/></svg>
          Dashboard
        </button>
        <div className="flex items-center gap-2 font-display font-black text-sm tracking-tight text-[var(--text)]">
          <div className="w-5 h-5 bg-critical rounded-md flex items-center justify-center shadow-[0_0_10px_rgba(239,68,68,0.4)]">
            <svg viewBox="0 0 24 24" className="w-3 h-3 stroke-white fill-none stroke-[2.5]">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"/>
            </svg>
          </div>
          History
        </div>
        <ThemePill />
      </header>

      <div className="flex-1 overflow-y-auto px-5 py-6 max-w-5xl mx-auto w-full">
        {/* Month hero */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-5">
            <MonthlyRing year={calDate.year} month={calDate.month} />
            <div>
              <div className="font-display font-black text-[clamp(32px,5vw,56px)] leading-none tracking-tight text-[var(--text)]">
                {MONTH_NAMES[calDate.month]}
              </div>
              <div className="font-display text-[var(--text-2)] text-sm mt-1">{calDate.year}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={goToday} className="px-3.5 py-1.5 rounded-lg border border-[var(--border2)] font-display text-[10px] font-bold tracking-wider uppercase text-[var(--text-2)] hover:text-[var(--text)] hover:border-[var(--text-2)] transition-colors">
              Today
            </button>
            <button onClick={() => changeMonth(-1)} className="w-8 h-8 flex items-center justify-center rounded-lg border border-[var(--border2)] hover:bg-[var(--surface2)] text-[var(--text-2)] hover:text-[var(--text)] transition-colors">
              <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-current fill-none stroke-2"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <button onClick={() => changeMonth(1)} className="w-8 h-8 flex items-center justify-center rounded-lg border border-[var(--border2)] hover:bg-[var(--surface2)] text-[var(--text-2)] hover:text-[var(--text)] transition-colors">
              <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-current fill-none stroke-2"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          </div>
        </div>

        {/* Stat cards */}
        <StatCards stats={stats} activeFilter={activeFilter} onFilter={setActiveFilter} />

        {/* Calendar grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-critical border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <CalendarGrid
            year={calDate.year}
            month={calDate.month}
            getDayData={getDayData}
            selectedDay={selectedDay}
            onSelectDay={setSelectedDay}
            activeFilter={activeFilter}
            stats={stats}
            slideDir={slideDir}
          />
        )}

        {/* Detail panel */}
        {(selectedDay || activeFilter === 'mostMissed') && (
          <DetailPanel
            day={selectedDay}
            year={calDate.year}
            month={calDate.month}
            tasks={tasks}
            completions={completions}
            mostMissed={stats.mostMissed}
            mode={activeFilter === 'mostMissed' ? 'mostMissed' : 'day'}
            onClose={() => { setSelectedDay(null); setActiveFilter(null) }}
          />
        )}
      </div>
    </div>
  )
}
