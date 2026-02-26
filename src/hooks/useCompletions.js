import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from './useAuth'
import { getCurrentPeriodKey } from '@/lib/periodUtils'

/**
 * Manages task completions for the current day/week/month.
 * Fetches all completions for the current periods on mount.
 * Optimistic updates for complete/undo — rolls back on error.
 */
export function useCompletions(userTimezone = 'UTC') {
  const { user } = useAuth()
  const [completions, setCompletions] = useState([])
  const [loading, setLoading]         = useState(true)
  const [error, setError]             = useState(null)

  // Compute current period keys once per render cycle
  const periodKeys = {
    daily:   getCurrentPeriodKey('daily',   userTimezone),
    weekly:  getCurrentPeriodKey('weekly',  userTimezone),
    monthly: getCurrentPeriodKey('monthly', userTimezone),
  }

  const fetchCompletions = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError(null)

    // Fetch all three current periods in one query
    const { data, error } = await supabase
      .from('completions')
      .select('*')
      .eq('user_id', user.id)
      .in('period_key', Object.values(periodKeys))

    if (error) {
      setError(error.message)
    } else {
      setCompletions(data)
    }
    setLoading(false)
  }, [user]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchCompletions()
  }, [fetchCompletions])

  // Realtime subscription — keeps two tabs in sync
  useEffect(() => {
    if (!user) return

    const channel = supabase
      .channel('completions-realtime')
      .on(
        'postgres_changes',
        {
          event:  '*',
          schema: 'public',
          table:  'completions',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          // Re-fetch on any change — simple and correct
          fetchCompletions()
        }
      )
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [user, fetchCompletions])

  async function completeTask(task) {
    if (!user) return { error: 'Not authenticated' }

    const periodKey = periodKeys[task.frequency]

    // Check already completed
    const alreadyDone = completions.some(
      c => c.task_id === task.id && c.period_key === periodKey
    )
    if (alreadyDone) return {}

    // Optimistic update
    const optimistic = {
      id:           `optimistic-${task.id}`,
      task_id:      task.id,
      user_id:      user.id,
      period_key:   periodKey,
      completed_at: new Date().toISOString(),
    }
    setCompletions(prev => [...prev, optimistic])

    const { data, error } = await supabase
      .from('completions')
      .insert({
        task_id:    task.id,
        user_id:    user.id,
        period_key: periodKey,
      })
      .select()
      .single()

    if (error) {
      // Roll back optimistic update
      setCompletions(prev => prev.filter(c => c.id !== optimistic.id))
      return { error: error.message }
    }

    // Replace optimistic with real data
    setCompletions(prev =>
      prev.map(c => c.id === optimistic.id ? data : c)
    )
    return { data }
  }

  async function undoComplete(task) {
    if (!user) return { error: 'Not authenticated' }

    const periodKey = periodKeys[task.frequency]

    const existing = completions.find(
      c => c.task_id === task.id && c.period_key === periodKey
    )
    if (!existing) return {}

    // Optimistic removal
    setCompletions(prev => prev.filter(c => c.id !== existing.id))

    const { error } = await supabase
      .from('completions')
      .delete()
      .eq('id', existing.id)
      .eq('user_id', user.id)

    if (error) {
      // Roll back
      setCompletions(prev => [...prev, existing])
      return { error: error.message }
    }

    return {}
  }

  function isCompleted(taskId, frequency) {
    const periodKey = periodKeys[frequency]
    return completions.some(
      c => c.task_id === taskId && c.period_key === periodKey
    )
  }

  return {
    completions,
    loading,
    error,
    periodKeys,
    fetchCompletions,
    completeTask,
    undoComplete,
    isCompleted,
  }
}
