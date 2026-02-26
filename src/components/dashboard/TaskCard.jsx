import { useState, useRef, useEffect } from 'react'
import { TIER_COLORS } from '@/lib/constants'

export function TaskCard({ task, isComplete, onComplete, onUndo, onEdit, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  // Close menu on outside click
  useEffect(() => {
    if (!menuOpen) return
    function handle(e) { if (!menuRef.current?.contains(e.target)) setMenuOpen(false) }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [menuOpen])

  return (
    <div
      onClick={(e) => {
        if (e.target.closest('.menu-area')) return
        isComplete ? onUndo() : onComplete()
      }}
      className={`
        group relative flex items-center gap-3 px-3 py-2.5 rounded-lg
        bg-[var(--surface)] border border-[var(--border)] border-l-2
        cursor-pointer transition-all duration-200
        hover:bg-[var(--surface2)] hover:border-[var(--border2)]
        ${isComplete ? 'opacity-40' : ''}
      `}
      style={{ borderLeftColor: TIER_COLORS[task.tier] }}
    >
      {/* Checkbox circle */}
      <div className={`
        w-4 h-4 rounded-full border flex-shrink-0 flex items-center justify-center
        transition-all duration-200
        ${isComplete
          ? 'bg-[var(--surface3)] border-transparent'
          : 'border-[var(--border2)] group-hover:border-[var(--text-3)]'
        }
      `}>
        {isComplete && (
          <svg viewBox="0 0 24 24" className="w-2.5 h-2.5 stroke-[var(--text-2)] fill-none stroke-[2.5]">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        )}
      </div>

      {/* Task name */}
      <div className="flex-1 min-w-0">
        <span className={`text-[12px] font-medium truncate block text-[var(--text)] ${isComplete ? 'line-through text-[var(--text-3)]' : ''}`}>
          {task.name}
        </span>
        {task.note && (
          <span className="text-[10px] text-[var(--text-3)] truncate block mt-0.5">{task.note}</span>
        )}
      </div>

      {/* Three-dot menu */}
      <div className="menu-area relative flex-shrink-0" ref={menuRef}>
        <button
          onClick={(e) => { e.stopPropagation(); setMenuOpen(v => !v) }}
          className="w-6 h-6 flex items-center justify-center rounded opacity-0 group-hover:opacity-100 hover:bg-[var(--surface3)] transition-all text-[var(--text-2)]"
        >
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
            <circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/>
          </svg>
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-7 z-50 w-40 bg-[var(--surface2)] border border-[var(--border2)] rounded-lg shadow-2xl overflow-hidden">
            <button onClick={(e) => { e.stopPropagation(); setMenuOpen(false); onEdit() }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-[12px] text-[var(--text)] hover:bg-[var(--surface3)] transition-colors">
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 stroke-current fill-none stroke-2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              Edit task
            </button>
            {isComplete && (
              <button onClick={(e) => { e.stopPropagation(); setMenuOpen(false); onUndo() }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-[12px] text-[var(--text)] hover:bg-[var(--surface3)] transition-colors">
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 stroke-current fill-none stroke-2">
                  <polyline points="1 4 1 10 7 10"/>
                  <path d="M3.51 15a9 9 0 1 0 .49-3.45"/>
                </svg>
                Undo complete
              </button>
            )}
            <button onClick={(e) => { e.stopPropagation(); setMenuOpen(false); onDelete() }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-[12px] text-critical hover:bg-red-900/20 transition-colors border-t border-[var(--border)]">
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 stroke-current fill-none stroke-2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>
                <path d="M9 6V4h6v2"/>
              </svg>
              Delete task
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
