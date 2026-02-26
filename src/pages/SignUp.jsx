import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { supabase } from '@/lib/supabase'

const schema = z.object({
  email:    z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirm:  z.string(),
}).refine(d => d.password === d.confirm, {
  message: "Passwords don't match",
  path: ['confirm'],
})

export default function SignUp() {
  const navigate = useNavigate()
  const [serverError, setServerError] = useState('')

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  })

  async function onSubmit({ email, password }) {
    setServerError('')
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) {
      setServerError(error.message)
    } else {
      navigate('/dashboard', { replace: true })
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-10 justify-center">
          <div className="w-8 h-8 bg-critical rounded-lg flex items-center justify-center shadow-[0_0_16px_rgba(239,68,68,0.5)]">
            <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-white fill-none stroke-[2.5]">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"/>
            </svg>
          </div>
          <span className="font-display font-black text-lg text-[var(--text)] tracking-tight">Locked In</span>
        </div>

        <h1 className="text-2xl font-display font-bold text-[var(--text)] text-center mb-1">Start for free</h1>
        <p className="text-sm text-[var(--text-2)] text-center mb-8">Your future self is watching.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-display font-bold uppercase tracking-widest text-[var(--text-3)] mb-2">Email</label>
            <input {...register('email')} type="email" autoComplete="email" placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-lg bg-[var(--surface)] border border-[var(--border2)] text-[var(--text)] text-sm placeholder-[var(--text-3)] focus:outline-none focus:border-critical transition-colors" />
            {errors.email && <p className="text-critical text-xs mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-display font-bold uppercase tracking-widest text-[var(--text-3)] mb-2">Password</label>
            <input {...register('password')} type="password" autoComplete="new-password" placeholder="min. 8 characters"
              className="w-full px-4 py-3 rounded-lg bg-[var(--surface)] border border-[var(--border2)] text-[var(--text)] text-sm placeholder-[var(--text-3)] focus:outline-none focus:border-critical transition-colors" />
            {errors.password && <p className="text-critical text-xs mt-1">{errors.password.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-display font-bold uppercase tracking-widest text-[var(--text-3)] mb-2">Confirm Password</label>
            <input {...register('confirm')} type="password" autoComplete="new-password" placeholder="••••••••"
              className="w-full px-4 py-3 rounded-lg bg-[var(--surface)] border border-[var(--border2)] text-[var(--text)] text-sm placeholder-[var(--text-3)] focus:outline-none focus:border-critical transition-colors" />
            {errors.confirm && <p className="text-critical text-xs mt-1">{errors.confirm.message}</p>}
          </div>

          {serverError && (
            <p className="text-critical text-sm bg-red-900/20 border border-critical/30 rounded-lg px-4 py-3">{serverError}</p>
          )}

          <button type="submit" disabled={isSubmitting}
            className="w-full py-3 bg-critical hover:bg-red-600 disabled:opacity-50 text-white font-display font-bold text-sm rounded-lg transition-all hover:-translate-y-0.5">
            {isSubmitting ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-[var(--text-2)] mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-critical hover:underline font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
