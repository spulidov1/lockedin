import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from './useAuth'

/**
 * Manages all task data for the current user.
 * Only returns active tasks (is_active = true).
 */
export function useTasks() {
  const { user } = useAuth()
  const [tasks, setTasks]     = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  const fetchTasks = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError(null)

    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .order('tier', { ascending: true })
      .order('created_at', { ascending: true })

    if (error) {
      setError(error.message)
    } else {
      setTasks(data)
    }
    setLoading(false)
  }, [user])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  async function addTask({ name, note, tier, frequency }) {
    if (!user) return { error: 'Not authenticated' }

    const { data, error } = await supabase
      .from('tasks')
      .insert({
        user_id:   user.id,
        name:      name.trim(),
        note:      note?.trim() || null,
        tier,
        frequency,
        is_active: true,
      })
      .select()
      .single()

    if (error) return { error: error.message }

    // Optimistic: add to local state
    setTasks(prev => [...prev, data])
    return { data }
  }

  async function editTask(taskId, updates) {
    if (!user) return { error: 'Not authenticated' }

    const { data, error } = await supabase
      .from('tasks')
      .update({
        name:      updates.name?.trim(),
        note:      updates.note?.trim() || null,
        tier:      updates.tier,
        frequency: updates.frequency,
      })
      .eq('id', taskId)
      .eq('user_id', user.id)  // Defense in depth alongside RLS
      .select()
      .single()

    if (error) return { error: error.message }

    setTasks(prev => prev.map(t => t.id === taskId ? data : t))
    return { data }
  }

  async function softDeleteTask(taskId) {
    if (!user) return { error: 'Not authenticated' }

    const { error } = await supabase
      .from('tasks')
      .update({ is_active: false })
      .eq('id', taskId)
      .eq('user_id', user.id)

    if (error) return { error: error.message }

    // Remove from local state immediately
    setTasks(prev => prev.filter(t => t.id !== taskId))
    return {}
  }

  return {
    tasks,
    loading,
    error,
    fetchTasks,
    addTask,
    editTask,
    softDeleteTask,
  }
}
