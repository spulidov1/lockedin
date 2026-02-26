import { TIERS } from './constants.js'

/**
 * Sort tasks by tier order: critical → high → medium → low.
 * Within same tier, preserve original order.
 *
 * @param {Array} tasks
 * @returns {Array}
 */
export function sortTasksByTier(tasks) {
  return [...tasks].sort(
    (a, b) => TIERS.indexOf(a.tier) - TIERS.indexOf(b.tier)
  )
}

/**
 * Filter tasks by frequency column.
 *
 * @param {Array}  tasks
 * @param {'daily'|'weekly'|'monthly'} frequency
 * @returns {Array}
 */
export function getColumnTasks(tasks, frequency) {
  return tasks.filter(t => t.frequency === frequency && t.is_active !== false)
}

/**
 * Group tasks by tier. Returns an object keyed by tier name.
 * Each value is an array of tasks sorted within the tier.
 *
 * @param {Array} tasks  Already filtered by frequency
 * @returns {Object}  { critical: [], high: [], medium: [], low: [] }
 */
export function groupByTier(tasks) {
  return TIERS.reduce((acc, tier) => {
    acc[tier] = tasks.filter(t => t.tier === tier)
    return acc
  }, {})
}

/**
 * Calculate completion stats for a column.
 *
 * @param {Array}  tasks        Filtered by frequency
 * @param {Array}  completions  All completions for this period
 * @param {string} periodKey
 * @returns {{ done: number, total: number, pct: number }}
 */
export function getColumnStats(tasks, completions, periodKey) {
  const total = tasks.length
  const done  = tasks.filter(t =>
    completions.some(c => c.task_id === t.id && c.period_key === periodKey)
  ).length

  return {
    done,
    total,
    pct: total === 0 ? 0 : Math.round((done / total) * 100),
  }
}

/**
 * Check if any critical task in a list is incomplete.
 *
 * @param {Array}  tasks
 * @param {Array}  completions
 * @param {string} periodKey
 * @returns {boolean}
 */
export function hasCriticalMiss(tasks, completions, periodKey) {
  return tasks
    .filter(t => t.tier === 'critical')
    .some(t => !completions.some(c => c.task_id === t.id && c.period_key === periodKey))
}
