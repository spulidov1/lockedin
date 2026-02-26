import { useUIStore } from '@/stores/useUIStore'

export function ThemePill() {
  const { theme, toggleTheme } = useUIStore()
  const isDark = theme === 'dark'

  return (
    <button
      onClick={toggleTheme}
      title="Toggle theme"
      className="
        relative flex items-center w-[72px] h-[34px]
        bg-[var(--surface2)] border border-[var(--border2)]
        rounded-full p-[3px] cursor-pointer transition-colors
      "
    >
      {/* Track */}
      <div className="relative w-full h-full flex items-center justify-between px-[6px]">
        {/* Moon */}
        <svg viewBox="0 0 24 24" className="w-[13px] h-[13px] relative z-10"
          style={{ stroke: isDark ? 'var(--text)' : 'var(--text-3)', fill: 'none', strokeWidth: 1.8 }}>
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>

        {/* Sliding indicator */}
        <div
          className="
            absolute top-0 left-0 w-[28px] h-[28px]
            bg-[var(--surface3)] rounded-full border border-[var(--border2)]
            shadow-md transition-transform duration-300
          "
          style={{
            transform: isDark ? 'translateX(0)' : 'translateX(38px)',
            transitionTimingFunction: 'cubic-bezier(0.34,1.4,0.64,1)',
          }}
        />

        {/* Sun */}
        <svg viewBox="0 0 24 24" className="w-[13px] h-[13px] relative z-10"
          style={{ stroke: isDark ? 'var(--text-3)' : 'var(--text)', fill: 'none', strokeWidth: 1.8 }}>
          <circle cx="12" cy="12" r="5"/>
          <line x1="12" y1="1" x2="12" y2="3"/>
          <line x1="12" y1="21" x2="12" y2="23"/>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
          <line x1="1" y1="12" x2="3" y2="12"/>
          <line x1="21" y1="12" x2="23" y2="12"/>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
        </svg>
      </div>
    </button>
  )
}
