/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        critical: '#ef4444',
        high:     '#f97316',
        medium:   '#eab308',
        low:      '#3b82f6',
        green:    '#22c55e',
        bg:       '#0a0a0c',
        bg2:      '#0d0d10',
        surface:  '#131317',
        surface2: '#18181e',
        surface3: '#1e1e26',
      },
      fontFamily: {
        display: ['JetBrains Mono', 'monospace'],
        body:    ['IBM Plex Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
