import { useEffect } from 'react'
import { useUIStore } from '@/stores/useUIStore'

const ICONS = {
  success: (
    <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-current fill-none stroke-2">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  ),
  error: (
    <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-current fill-none stroke-2">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ),
  info: (
    <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-current fill-none stroke-2">
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  ),
}

const STYLES = {
  success: 'bg-green-900/90 text-green-100 border-green-700',
  error:   'bg-red-900/90 text-red-100 border-red-700',
  info:    'bg-surface2 text-[var(--text)] border-[var(--border2)]',
}

export function Toast() {
  const { toast, clearToast } = useUIStore()

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(clearToast, 3500)
    return () => clearTimeout(t)
  }, [toast, clearToast])

  if (!toast) return null

  return (
    <div
      className={`
        fixed bottom-6 left-1/2 -translate-x-1/2 z-50
        flex items-center gap-3 px-4 py-3
        rounded-lg border text-sm font-display font-semibold
        shadow-2xl backdrop-blur-sm
        animate-in slide-in-from-bottom-4 duration-300
        ${STYLES[toast.type] || STYLES.info}
      `}
    >
      {ICONS[toast.type]}
      {toast.message}
    </div>
  )
}
