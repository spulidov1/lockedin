// MonthlyRing
import { getDaysInMonth } from '@/lib/dateUtils'

export function MonthlyRing({ year, month }) {
  const now      = new Date()
  const isCurrentMonth = now.getFullYear() === year && now.getMonth() === month
  const total    = getDaysInMonth(year, month)
  const passed   = isCurrentMonth ? now.getDate() : (new Date(year, month + 1) < now ? total : 0)
  const pct      = Math.round((passed / total) * 100)

  const r          = 40
  const circ       = 2 * Math.PI * r
  const dashOffset = circ - (pct / 100) * circ
  const color      = pct >= 75 ? '#22c55e' : pct >= 40 ? '#eab308' : '#ef4444'

  return (
    <div className="relative w-24 h-24 flex-shrink-0">
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--surface3)" strokeWidth="7" />
        <circle cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="7"
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 1s ease, stroke 0.5s' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display font-black text-[18px] leading-none text-[var(--text)]">{pct}%</span>
        <span className="font-display text-[8px] text-[var(--text-3)] mt-0.5">of month</span>
      </div>
    </div>
  )
}
