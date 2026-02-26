import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from './useAuth'
import { format, startOfMonth, endOfMonth } from 'date-fns'

/**
 * Fetches all completions for a given month.
 * Called when the calendar mounts or the user navigates months.
 */
export function useCalendar() {
  const { user } = useAuth()
  const [completions, setCompletions] = useState([])
  const [tasks, setTasks]             = useState([])
  const [loading, setLoading]         = useState(false)
  const [error, setError]             = useState(null)

  const fetchMonth = useCallback(async (year, month) => {
    if (!user) return
    setLoading(true)
    setError(null)

    // Build date range for this month
    const monthStart = format(startOfMonth(new Date(year, month)), 'yyyy-MM-dd')
    const monthEnd   = format(endOfMonth(new Date(year, month)),   'yyyy-MM-dd')

    // Build month prefix for period_key matching
    const monthPrefix  = `${year}-${String(month + 1).padStart(2, '0')}`
    const weekPrefix   = `${year}-W`

    // Fetch completions where period_key matches this month
    // We fetch daily (YYYY-MM-DD starts with monthPrefix),
    // monthly (exact monthPrefix), and weekly (approximated by year)
    const [completionsRes, tasksRes] = await Promise.all([
      supabase
        .from('completions')
        .select('*')
        .eq('user_id', user.id)
        .or(
          `period_key.like.${monthPrefix}%,` +
          `period_key.eq.${monthPrefix},` +
          `period_key.like.${year}-W%`
        ),
      supabase
        .from('tasks')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true),
    ])

    if (completionsRes.error) {
      setError(completionsRes.error.message)
    } else if (tasksRes.error) {
      setError(tasksRes.error.message)
    } else {
      setCompletions(completionsRes.data)
      setTasks(tasksRes.data)
    }

    setLoading(false)
  }, [user])

  return {
    completions,
    tasks,
    loading,
    error,
    fetchMonth,
  }
}
