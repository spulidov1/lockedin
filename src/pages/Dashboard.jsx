import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTasks } from '@/hooks/useTasks'
import { useCompletions } from '@/hooks/useCompletions'
import { useAuth } from '@/hooks/useAuth'
import { useUIStore } from '@/stores/useUIStore'
import { getColumnTasks, groupByTier, getColumnStats } from '@/lib/tierUtils'
import { formatDailyHeader, formatWeekRange, formatMonthlyHeader } from '@/lib/dateUtils'
import { ThemePill } from '@/components/shared/ThemePill'
import { Column } from '@/components/dashboard/Column'
import { FocusBanner } from '@/components/dashboard/FocusBanner'
import { AddTaskModal } from '@/components/dashboard/AddTaskModal'
import { EditTaskModal } from '@/components/dashboard/EditTaskModal'

export default function Dashboard() {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const { tasks, loading: tasksLoading, addTask, editTask, softDeleteTask } = useTasks()
  const { completions, loading: compLoading, completeTask, undoComplete, isCompleted, periodKeys } = useCompletions(
    Intl.DateTimeFormat().resolvedOptions().timeZone
  )
  const { openAddModal, addModalOpen, editModalOpen } = useUIStore()

  const loading = tasksLoading || compLoading
  const now = new Date()

  const columns = [
    { freq: 'daily',   label: 'Daily',   icon: '☀', sub: formatDailyHeader(now),   periodKey: periodKeys.daily },
    { freq: 'weekly',  label: 'Weekly',  icon: '📅', sub: formatWeekRange(now),    periodKey: periodKeys.weekly },
    { freq: 'monthly', label: 'Monthly', icon: '◈', sub: formatMonthlyHeader(now), periodKey: periodKeys.monthly },
  ]

  // Critical incomplete tasks for focus banner
  const criticalIncomplete = tasks.filter(t =>
    t.tier === 'critical' && !isCompleted(t.id, t.frequency)
  )

  return (
    <div className="min-h-screen bg-[var(--bg)] flex flex-col">

      {/* ── HEADER ── */}
      <header className="sticky top-0 z-40 flex items-center justify-between px-5 h-[58px] border-b border-[var(--border)] bg-[var(--glass-bg)] backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 bg-critical rounded-lg flex items-center justify-center shadow-[0_0_12px_rgba(239,68,68,0.5)]">
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 stroke-white fill-none stroke-[2.5]">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"/>
            </svg>
          </div>
          <span className="font-display font-black text-sm tracking-tight text-[var(--text)]">Locked In</span>
        </div>

        <div className="text-[11px] text-[var(--text-2)] font-display hidden md:block">
          {criticalIncomplete.length > 0
            ? <span><strong className="text-critical">{criticalIncomplete.length} critical</strong> tasks need attention</span>
            : <span className="text-green-400">All critical tasks on track ✓</span>
          }
        </div>

        <div className="flex items-center gap-3">
          {/* Calendar */}
          <button onClick={() => navigate('/calendar')} title="View history"
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[var(--surface2)] transition-colors text-[var(--text-2)] hover:text-[var(--text)]">
            <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-current fill-none stroke-2">
              <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
          </button>

          <ThemePill />

          <button onClick={openAddModal}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-critical hover:bg-red-600 text-white font-display font-bold text-[11px] rounded-md transition-all">
            <svg viewBox="0 0 24 24" className="w-3 h-3 stroke-white fill-none stroke-[2.5]"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add Task
          </button>

          <button onClick={signOut} title="Sign out"
            className="w-8 h-8 flex items-center justify-center rounded-full bg-[var(--surface2)] border border-[var(--border2)] font-display font-bold text-[10px] text-[var(--text-2)] hover:text-[var(--text)] transition-colors">
            {user?.email?.[0]?.toUpperCase() ?? '?'}
          </button>
        </div>
      </header>

      {/* ── FOCUS BANNER ── */}
      {criticalIncomplete.length > 0 && (
        <FocusBanner tasks={criticalIncomplete} onComplete={completeTask} />
      )}

      {/* ── MAIN ── */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 divide-x divide-[var(--border)] overflow-hidden">
        {loading ? (
          <div className="col-span-3 flex items-center justify-center py-24">
            <div className="w-8 h-8 border-2 border-critical border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          columns.map(col => {
            const colTasks = getColumnTasks(tasks, col.freq)
            const grouped  = groupByTier(colTasks)
            const stats    = getColumnStats(colTasks, completions, col.periodKey)

            return (
              <Column
                key={col.freq}
                label={col.label}
                icon={col.icon}
                sub={col.sub}
                stats={stats}
                grouped={grouped}
                completions={completions}
                periodKey={col.periodKey}
                frequency={col.freq}
                onComplete={completeTask}
                onUndo={undoComplete}
                onEdit={(task) => useUIStore.getState().openEditModal(task)}
                onDelete={softDeleteTask}
              />
            )
          })
        )}
      </main>

      {/* ── MODALS ── */}
      {addModalOpen  && <AddTaskModal  onSave={addTask} />}
      {editModalOpen && <EditTaskModal onSave={editTask} onDelete={softDeleteTask} />}
    </div>
  )
}
