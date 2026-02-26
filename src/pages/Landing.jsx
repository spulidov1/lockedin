import { Link } from 'react-router-dom'
import { useEffect, useRef } from 'react'

// Tier card data
const TIERS = [
  { cls: 'border-critical', dot: 'bg-critical shadow-[0_0_8px_rgba(239,68,68,0.6)]', name: 'Critical', desc: 'Non-negotiable. Missing this is a failure.', freq: 'Daily' },
  { cls: 'border-high',     dot: 'bg-high shadow-[0_0_8px_rgba(249,115,22,0.5)]',    name: 'High',     desc: 'Important. Skipping has real consequences.',  freq: 'Daily' },
  { cls: 'border-medium',   dot: 'bg-medium shadow-[0_0_8px_rgba(234,179,8,0.5)]',   name: 'Medium',   desc: 'Should happen. Patterns matter here.',          freq: 'Weekly' },
  { cls: 'border-low',      dot: 'bg-low shadow-[0_0_8px_rgba(59,130,246,0.5)]',     name: 'Low',      desc: 'Nice to do. Tracked but forgiven.',             freq: 'Monthly' },
]

const FEATURES = [
  { n: '01', title: 'Tier-Based Priority',   body: 'Critical, High, Medium, Low. Each tier signals a different level of urgency and consequence for missing it.' },
  { n: '02', title: 'Three Frequencies',     body: 'Daily, weekly, or monthly. Tasks reset on the right cadence — medication daily, rent monthly.' },
  { n: '03', title: 'History Calendar',      body: 'A premium calendar view shows every day. Green, yellow, red. You can\'t rewrite what actually happened.' },
  { n: '04', title: 'Miss Tracking',         body: 'See which tasks you miss most. Patterns surface over time. The data is honest even when you aren\'t.' },
  { n: '05', title: 'Focus Banner',          body: 'Critical tasks that need attention today float to the top. Always visible. Never ignorable.' },
  { n: '06', title: 'No Exceptions Mode',    body: 'The philosophy behind the product. Every day is tracked. There are no grace periods. Only honesty.' },
]

const STATS = [
  { num: '4', suffix: '×', label: 'Priority Tiers' },
  { num: '3', suffix: '+', label: 'Task Frequencies' },
  { num: '0', suffix: '%', label: 'Grace Periods' },
  { num: '∞', suffix: '',  label: 'Days Tracked' },
]

const TESTIMONIALS = [
  { quote: "I've tried every habit app. They all let me snooze or skip.", bold: "Locked In shows me the red on my calendar and I can't pretend I did well.", name: 'Marcus K.', role: 'Entrepreneur · 6 months in', init: 'MK' },
  { quote: "The four tiers changed how I think about my day.", bold: "Now I know exactly what must happen vs what would be nice.", name: 'Sarah L.', role: 'Product Manager · 3 months in', init: 'SL' },
  { quote: "Most missed tasks showed me I was lying to myself.", bold: "The data doesn't care about my excuses.", name: 'James T.', role: 'Software Engineer · 1 year in', init: 'JT' },
]

export default function Landing() {
  const revealRefs = useRef([])

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('opacity-100', 'translate-y-0'); observer.unobserve(e.target) } }),
      { threshold: 0.12 }
    )
    revealRefs.current.forEach(el => el && observer.observe(el))
    return () => observer.disconnect()
  }, [])

  function reveal(i) {
    return {
      ref: el => { revealRefs.current[i] = el },
      className: 'opacity-0 translate-y-8 transition-all duration-700 ease-out',
    }
  }

  return (
    <div className="bg-[var(--bg)] text-[var(--text)] min-h-screen overflow-x-hidden">

      {/* ── NAV ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-12 h-16 border-b border-[var(--border)] bg-[rgba(8,8,8,0.85)] backdrop-blur-xl">
        <Link to="/" className="flex items-center gap-2.5 font-display font-black text-sm tracking-tight text-[var(--text)]">
          <div className="w-7 h-7 bg-critical rounded-lg flex items-center justify-center shadow-[0_0_16px_rgba(239,68,68,0.5)]">
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 stroke-white fill-none stroke-[2.5]">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"/>
            </svg>
          </div>
          Locked In
        </Link>
        <div className="hidden md:flex items-center gap-8">
          {['Features','Preview','Stories'].map(l => (
            <a key={l} href={`#${l.toLowerCase()}`} className="font-display text-[10px] font-semibold tracking-[1.5px] uppercase text-[var(--text-2)] hover:text-[var(--text)] transition-colors">{l}</a>
          ))}
        </div>
        <Link to="/signup" className="px-5 py-2 bg-critical hover:bg-red-600 text-white font-display font-bold text-[11px] tracking-wide uppercase rounded-md transition-all hover:shadow-[0_0_20px_rgba(239,68,68,0.4)]">
          Start Free
        </Link>
      </nav>

      {/* ── HERO ── */}
      <section className="relative min-h-[88vh] flex flex-col justify-end px-12 pb-16 pt-24 overflow-hidden">
        {/* Ghost number */}
        <div className="absolute right-[-40px] top-1/2 -translate-y-1/2 font-display text-[clamp(280px,40vw,520px)] leading-none pointer-events-none select-none"
          style={{ color: 'transparent', WebkitTextStroke: '1px rgba(239,68,68,0.08)' }}>
          0
        </div>

        <div className="flex items-center gap-3 mb-6 opacity-0 animate-[fadeUp_0.8s_0.2s_ease_forwards]">
          <div className="w-1.5 h-1.5 rounded-full bg-critical shadow-[0_0_8px_#ef4444]" />
          <span className="font-display text-[10px] font-bold tracking-[3px] uppercase text-critical">Task Accountability · No Exceptions</span>
        </div>

        <h1 className="font-display text-[clamp(80px,14vw,190px)] leading-[0.88] tracking-tight text-[var(--text)] opacity-0 animate-[fadeUp_0.9s_0.35s_ease_forwards]">
          <div>LOCK</div>
          <div style={{ color: 'transparent', WebkitTextStroke: '1.5px var(--text)' }}>YOUR</div>
          <div className="text-critical">HABITS</div>
        </h1>

        <div className="mt-5 font-display text-[11px] font-semibold tracking-[3px] uppercase text-critical opacity-0 animate-[fadeUp_0.9s_0.52s_ease_forwards]">
          Your future self is watching.
        </div>

        <div className="flex items-end justify-between mt-8 opacity-0 animate-[fadeUp_1s_0.6s_ease_forwards]">
          <p className="max-w-[340px] text-[15px] leading-[1.65] text-[var(--text-2)] font-light">
            Most apps let you skip. <strong className="text-[var(--text)] font-medium">Locked In doesn't.</strong> Four tiers of importance. Daily, weekly, monthly cadences. A history that never forgets.
          </p>
          <div className="flex flex-col items-end gap-4">
            <Link to="/signup" className="flex items-center gap-2.5 px-8 py-4 bg-critical hover:bg-red-600 text-white font-display font-bold text-sm rounded-lg transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(239,68,68,0.4)]">
              Get Started Free
              <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-white fill-none stroke-2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
            </Link>
            <a href="#preview" className="flex items-center gap-2 font-display text-[11px] font-semibold tracking-wider uppercase text-[var(--text-2)] hover:text-[var(--text)] transition-colors">
              See how it works
              <svg viewBox="0 0 24 24" className="w-3 h-3 stroke-current fill-none stroke-2"><polyline points="6 9 12 15 18 9"/></svg>
            </a>
          </div>
        </div>
      </section>

      {/* ── MARQUEE ── */}
      <div className="border-t border-b border-[var(--border)] bg-[var(--surface)] overflow-hidden py-4">
        <div className="flex w-max animate-[marquee_28s_linear_infinite]">
          {[...Array(2)].flatMap(() =>
            ['Daily Tasks','Weekly Cadence','Monthly Goals','Critical Priority','No Exceptions','Track History','Stay Locked In','Build Discipline'].map((t, i) => (
              <div key={`${t}-${i}`} className="flex items-center gap-4 px-10 font-display text-xl text-[var(--text-2)] whitespace-nowrap">
                {t} <span className="text-critical text-sm">✦</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ── PHILOSOPHY ── */}
      <section id="features" className="px-12 py-40 grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
        <div {...reveal(0)}>
          <div className="flex items-center gap-2.5 mb-7">
            <div className="w-6 h-px bg-critical" />
            <span className="font-display text-[9px] font-bold tracking-[3px] uppercase text-critical">The System</span>
          </div>
          <h2 className="font-display text-[clamp(44px,6vw,80px)] leading-[0.95] tracking-tight text-[var(--text)] mb-10">
            Four tiers.<br /><span className="text-critical">One rule.</span><br />No skips.
          </h2>
          <p className="text-[15px] leading-[1.75] text-[var(--text-2)] font-light max-w-md">
            Every task gets a tier. Tiers determine urgency — not just priority. Miss a Critical task and the calendar remembers. Miss it again and the pattern is undeniable.
          </p>
        </div>

        <div {...reveal(1)} className="flex flex-col gap-0.5">
          {TIERS.map(t => (
            <div key={t.name} className={`flex items-center gap-4 px-6 py-5 bg-[var(--surface)] border border-[var(--border)] border-l-[3px] ${t.cls} rounded-xl hover:translate-x-1.5 hover:bg-[var(--surface2)] transition-all cursor-default`}>
              <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${t.dot}`} />
              <div className="flex-1">
                <div className="font-display font-bold text-[12px] text-[var(--text)] tracking-tight">{t.name}</div>
                <div className="text-[11.5px] text-[var(--text-2)] mt-0.5">{t.desc}</div>
              </div>
              <div className="font-display text-[9px] font-bold tracking-[1.5px] uppercase px-2.5 py-1 rounded-full bg-[var(--surface3)] text-[var(--text-2)] border border-[var(--border2)]">{t.freq}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="px-12 pb-40">
        <div {...reveal(2)} className="flex items-end justify-between mb-16 pb-8 border-b border-[var(--border)]">
          <h2 className="font-display text-[clamp(48px,7vw,96px)] leading-[0.9] tracking-tight">
            Built<br /><span className="text-critical">Different</span>
          </h2>
          <span className="font-display text-[11px] text-[var(--text-2)] tracking-[2px] pb-2">06 Core Features</span>
        </div>
        <div {...reveal(3)} className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[var(--border)] border border-[var(--border)] rounded-xl overflow-hidden">
          {FEATURES.map(f => (
            <div key={f.n} className="group bg-[var(--bg)] hover:bg-[var(--surface)] p-12 transition-colors relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-critical to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="font-display text-[64px] leading-none mb-6 transition-colors"
                style={{ color: 'transparent', WebkitTextStroke: '1px rgba(255,255,255,0.06)' }}>
                {f.n}
              </div>
              <div className="font-display font-bold text-sm text-[var(--text)] mb-3">{f.title}</div>
              <div className="text-[13px] leading-[1.7] text-[var(--text-2)] font-light">{f.body}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── PREVIEW ── */}
      <section id="preview" className="px-12 pb-40 flex flex-col items-center">
        <div {...reveal(4)} className="flex items-center gap-10 mb-6">
          <div className="w-10 h-px bg-critical/30" />
          <span className="font-display text-[9px] font-bold tracking-[3px] uppercase text-critical">Live Preview</span>
          <div className="w-10 h-px bg-critical/30" />
        </div>
        <h2 {...reveal(5)} className="font-display text-[clamp(40px,6vw,72px)] text-center mb-16 leading-[0.95] tracking-tight">
          This is what<br />accountability looks like
        </h2>
        {/* Mock browser */}
        <div {...reveal(6)} className="w-full max-w-4xl bg-[#0e0e0e] rounded-2xl border border-white/[0.08] overflow-hidden shadow-[0_40px_120px_rgba(0,0,0,0.8)] transition-transform duration-500 hover:[transform:perspective(1200px)_rotateX(0deg)] [transform:perspective(1200px)_rotateX(3deg)]">
          <div className="bg-[#141414] px-5 py-3.5 border-b border-white/[0.06] flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-critical" />
            <div className="w-2.5 h-2.5 rounded-full bg-medium" />
            <div className="w-2.5 h-2.5 rounded-full bg-green" />
            <div className="flex-1 bg-black/40 rounded-md py-1.5 px-3.5 mx-2 font-display text-[10px] text-white/25">app.lockedin.io/dashboard</div>
          </div>
          <div className="bg-[rgba(13,13,16,0.9)] px-5 py-3 border-b border-white/[0.05] flex items-center justify-between">
            <div className="flex items-center gap-2 font-display font-black text-[13px] text-[#f0f0f4]">
              <div className="w-5 h-5 bg-critical rounded-[5px]" /> Locked In
            </div>
            <div className="flex items-center gap-2">
              <div className="w-12 h-6 bg-[#18181e] rounded-full border border-white/10" />
              <div className="h-6 px-3 bg-critical rounded-md font-display text-[9px] font-bold text-white flex items-center">+ Add Task</div>
            </div>
          </div>
          <div className="grid grid-cols-3 divide-x divide-white/[0.04]">
            {[
              { title: '☀ Daily', sub: 'Mon · Feb 24 · 2/5', pct: '40%', color: 'bg-critical', tasks: [
                { name: 'Take medication', tier: 'bg-critical', done: false },
                { name: 'Morning standup', tier: 'bg-critical', done: false },
                { name: 'Workout',         tier: 'bg-high',     done: true },
                { name: 'Read 20 min',     tier: 'bg-medium',   done: false },
              ]},
              { title: '📅 Weekly', sub: 'Feb 23 – Mar 1 · 1/4', pct: '25%', color: 'bg-high', tasks: [
                { name: 'Pay rent',        tier: 'bg-critical', done: false },
                { name: 'Grocery shopping',tier: 'bg-high',     done: true },
                { name: 'Call family',     tier: 'bg-medium',   done: false },
              ]},
              { title: '◈ Monthly', sub: 'February 2026 · 1/3', pct: '33%', color: 'bg-medium', tasks: [
                { name: 'Budget review',    tier: 'bg-critical', done: false },
                { name: 'Car service',      tier: 'bg-high',     done: true },
                { name: 'Dentist appt',     tier: 'bg-medium',   done: false },
              ]},
            ].map(col => (
              <div key={col.title} className="p-3.5">
                <div className="font-display font-black text-[11px] text-[#f0f0f4]">{col.title}</div>
                <div className="font-display text-[7.5px] text-white/25 mt-0.5 mb-2">{col.sub}</div>
                <div className="h-px bg-[#1e1e26] rounded-full mb-3 overflow-hidden">
                  <div className={`h-full ${col.color} rounded-full`} style={{ width: col.pct }} />
                </div>
                {col.tasks.map(t => (
                  <div key={t.name} className={`flex items-center gap-2 px-2 py-1.5 mb-1 bg-[#131317] rounded border border-white/[0.05] border-l-2 ${t.tier.replace('bg-','border-')} ${t.done ? 'opacity-30' : ''}`}>
                    <div className="w-3 h-3 rounded-full border border-white/20 flex-shrink-0" />
                    <span className={`text-[9.5px] text-[#d0d0d8] font-medium ${t.done ? 'line-through' : ''}`}>{t.name}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="border-t border-b border-[var(--border)] bg-[var(--surface)] grid grid-cols-2 md:grid-cols-4">
        {STATS.map((s, i) => (
          <div key={s.label} {...reveal(7 + i)} className="py-14 px-10 text-center border-r border-[var(--border)] last:border-r-0">
            <div className="font-display text-[72px] leading-none tracking-[-3px] text-[var(--text)] mb-2">
              {s.num}<span className="text-critical">{s.suffix}</span>
            </div>
            <div className="font-display text-[10px] font-bold tracking-[2px] uppercase text-[var(--text-2)]">{s.label}</div>
          </div>
        ))}
      </section>

      {/* ── TESTIMONIALS ── */}
      <section id="stories" className="px-12 py-40">
        <h2 {...reveal(11)} className="font-display text-[clamp(40px,5vw,64px)] mb-16 tracking-tight leading-[0.95]">
          What people<br />stopped making excuses about
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TESTIMONIALS.map((t, i) => (
            <div key={t.name} {...reveal(12 + i)} className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-8 hover:border-critical/30 hover:-translate-y-1 transition-all">
              <p className="text-[14px] leading-[1.75] text-[var(--text-2)] font-light italic mb-6">
                "{t.quote} <strong className="text-[var(--text)] not-italic font-medium">{t.bold}</strong>"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[var(--surface2)] border border-[var(--border)] flex items-center justify-center font-display text-[11px] font-bold text-[var(--text-2)]">{t.init}</div>
                <div>
                  <div className="font-display font-bold text-[11px] text-[var(--text)]">{t.name}</div>
                  <div className="text-[11px] text-[var(--text-2)] mt-0.5">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="px-12 py-40 flex flex-col items-center text-center relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] pointer-events-none"
          style={{ background: 'radial-gradient(ellipse, rgba(239,68,68,0.12) 0%, transparent 70%)' }} />
        <h2 {...reveal(15)} className="font-display text-[clamp(60px,12vw,160px)] leading-[0.88] tracking-[-3px] mb-8 relative">
          ARE YOU<br />LOCKED IN?
        </h2>
        <p {...reveal(16)} className="text-[16px] text-[var(--text-2)] max-w-sm leading-[1.7] font-light mb-12">
          The only task manager that holds you accountable to the life you said you wanted.
        </p>
        <div {...reveal(17)} className="flex gap-4 flex-wrap justify-center">
          <Link to="/signup" className="flex items-center gap-2.5 px-8 py-4 bg-critical hover:bg-red-600 text-white font-display font-bold text-sm rounded-lg transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(239,68,68,0.4)]">
            Start for Free
            <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-white fill-none stroke-2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </Link>
          <Link to="/login" className="px-7 py-4 bg-transparent border border-white/15 hover:border-white/35 text-[var(--text-2)] hover:text-[var(--text)] font-display font-semibold text-sm rounded-lg transition-all">
            Sign In →
          </Link>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-[var(--border)] px-12 py-12 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2 font-display font-bold text-sm text-[var(--text-2)]">
          <span className="text-critical">⚡</span> Locked In
        </div>
        <div className="font-display text-[10px] tracking-widest text-white/10">© 2026 Locked In. No excuses.</div>
        <div className="flex gap-6">
          {['Privacy','Terms','Contact'].map(l => (
            <a key={l} href="#" className="font-display text-[10px] tracking-widest uppercase text-[var(--text-2)] hover:text-[var(--text)] transition-colors">{l}</a>
          ))}
        </div>
      </footer>

      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
        @keyframes marquee { from { transform:translateX(0); } to { transform:translateX(-50%); } }
      `}</style>
    </div>
  )
}
