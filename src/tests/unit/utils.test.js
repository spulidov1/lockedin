import { describe, it, expect } from 'vitest'
import { getCurrentPeriodKey, getPeriodKeyForDate, buildPeriodKey, isCompletedInPeriod } from '@/lib/periodUtils'
import { sortTasksByTier, getColumnTasks, groupByTier, getColumnStats, hasCriticalMiss } from '@/lib/tierUtils'

// ──────────────────────────────────────────────
// PERIOD UTILS
// ──────────────────────────────────────────────
describe('getCurrentPeriodKey', () => {
  it('returns YYYY-MM-DD for daily', () => {
    const now = new Date('2026-02-24T15:00:00Z')
    expect(getCurrentPeriodKey('daily', 'UTC', now)).toBe('2026-02-24')
  })

  it('returns YYYY-WXX for weekly (ISO week)', () => {
    // Feb 24 2026 is a Tuesday in ISO week 9
    const now = new Date('2026-02-24T15:00:00Z')
    expect(getCurrentPeriodKey('weekly', 'UTC', now)).toBe('2026-W09')
  })

  it('returns YYYY-MM for monthly', () => {
    const now = new Date('2026-02-24T15:00:00Z')
    expect(getCurrentPeriodKey('monthly', 'UTC', now)).toBe('2026-02')
  })

  it('handles timezone — user in UTC-5 sees different date than UTC at midnight', () => {
    // 2026-02-25 01:00 UTC = 2026-02-24 20:00 in UTC-5
    const now = new Date('2026-02-25T01:00:00Z')
    expect(getCurrentPeriodKey('daily', 'UTC', now)).toBe('2026-02-25')
    expect(getCurrentPeriodKey('daily', 'America/New_York', now)).toBe('2026-02-24')
  })

  it('handles UTC+14 — Kiritimati is always ahead', () => {
    // 2026-02-24T12:00:00Z = 2026-02-25T02:00 in UTC+14
    const now = new Date('2026-02-24T12:00:00Z')
    expect(getCurrentPeriodKey('daily', 'Pacific/Kiritimati', now)).toBe('2026-02-25')
  })

  it('throws on unknown frequency', () => {
    expect(() => getCurrentPeriodKey('hourly', 'UTC', new Date())).toThrow('Unknown frequency')
  })

  it('handles leap year Feb 29', () => {
    const leapDay = new Date('2024-02-29T12:00:00Z')
    expect(getCurrentPeriodKey('daily', 'UTC', leapDay)).toBe('2024-02-29')
    expect(getCurrentPeriodKey('monthly', 'UTC', leapDay)).toBe('2024-02')
  })
})

describe('isCompletedInPeriod', () => {
  const completions = [
    { id: '1', task_id: 'task-a', period_key: '2026-02-24' },
    { id: '2', task_id: 'task-b', period_key: '2026-02-24' },
    { id: '3', task_id: 'task-a', period_key: '2026-02-23' },
  ]

  it('returns true when task+period match', () => {
    expect(isCompletedInPeriod('task-a', '2026-02-24', completions)).toBe(true)
  })

  it('returns false when period differs', () => {
    expect(isCompletedInPeriod('task-a', '2026-02-22', completions)).toBe(false)
  })

  it('returns false when task id differs', () => {
    expect(isCompletedInPeriod('task-c', '2026-02-24', completions)).toBe(false)
  })

  it('returns false for empty completions array', () => {
    expect(isCompletedInPeriod('task-a', '2026-02-24', [])).toBe(false)
  })
})

describe('buildPeriodKey', () => {
  it('builds daily key from parts', () => {
    expect(buildPeriodKey('daily', 2026, 1, 5)).toBe('2026-02-05') // month is 0-indexed
  })

  it('builds monthly key from parts', () => {
    expect(buildPeriodKey('monthly', 2026, 1, 1)).toBe('2026-02')
  })

  it('pads single-digit months and weeks', () => {
    expect(buildPeriodKey('daily', 2026, 0, 3)).toBe('2026-01-03')
  })
})

// ──────────────────────────────────────────────
// TIER UTILS
// ──────────────────────────────────────────────
const mockTasks = [
  { id: '1', name: 'Low task',      tier: 'low',      frequency: 'daily',   is_active: true },
  { id: '2', name: 'Critical task', tier: 'critical', frequency: 'daily',   is_active: true },
  { id: '3', name: 'High task',     tier: 'high',     frequency: 'weekly',  is_active: true },
  { id: '4', name: 'Medium task',   tier: 'medium',   frequency: 'daily',   is_active: true },
  { id: '5', name: 'Inactive',      tier: 'critical', frequency: 'daily',   is_active: false },
]

describe('sortTasksByTier', () => {
  it('returns critical first, then high, medium, low', () => {
    const sorted = sortTasksByTier(mockTasks)
    const tiers  = sorted.map(t => t.tier)
    expect(tiers.indexOf('critical')).toBeLessThan(tiers.indexOf('high'))
    expect(tiers.indexOf('high')).toBeLessThan(tiers.indexOf('medium'))
    expect(tiers.indexOf('medium')).toBeLessThan(tiers.indexOf('low'))
  })

  it('does not mutate original array', () => {
    const original = [...mockTasks]
    sortTasksByTier(mockTasks)
    expect(mockTasks).toEqual(original)
  })
})

describe('getColumnTasks', () => {
  it('returns only daily active tasks', () => {
    const result = getColumnTasks(mockTasks, 'daily')
    expect(result.every(t => t.frequency === 'daily')).toBe(true)
    expect(result.every(t => t.is_active !== false)).toBe(true)
    expect(result).toHaveLength(3) // tasks 1, 2, 4 (not 5 which is inactive)
  })

  it('returns only weekly tasks', () => {
    const result = getColumnTasks(mockTasks, 'weekly')
    expect(result.every(t => t.frequency === 'weekly')).toBe(true)
    expect(result).toHaveLength(1)
  })

  it('returns empty for monthly when no monthly tasks', () => {
    const result = getColumnTasks(mockTasks, 'monthly')
    expect(result).toHaveLength(0)
  })
})

describe('groupByTier', () => {
  it('groups tasks by tier', () => {
    const daily   = getColumnTasks(mockTasks, 'daily')
    const grouped = groupByTier(daily)
    expect(grouped.critical).toHaveLength(1)
    expect(grouped.medium).toHaveLength(1)
    expect(grouped.low).toHaveLength(1)
    expect(grouped.high).toHaveLength(0)
  })
})

describe('getColumnStats', () => {
  const tasks = [
    { id: '1', tier: 'critical', frequency: 'daily', is_active: true },
    { id: '2', tier: 'high',     frequency: 'daily', is_active: true },
    { id: '3', tier: 'medium',   frequency: 'daily', is_active: true },
  ]
  const completions = [
    { id: 'c1', task_id: '1', period_key: '2026-02-24' },
    { id: 'c2', task_id: '2', period_key: '2026-02-24' },
  ]

  it('calculates done/total/pct correctly', () => {
    const stats = getColumnStats(tasks, completions, '2026-02-24')
    expect(stats.done).toBe(2)
    expect(stats.total).toBe(3)
    expect(stats.pct).toBe(67)
  })

  it('returns 0 pct for 0 tasks (no division by zero)', () => {
    const stats = getColumnStats([], completions, '2026-02-24')
    expect(stats.pct).toBe(0)
    expect(stats.total).toBe(0)
  })

  it('returns 100 pct when all done', () => {
    const allComp = tasks.map((t, i) => ({ id: `c${i}`, task_id: t.id, period_key: '2026-02-24' }))
    const stats = getColumnStats(tasks, allComp, '2026-02-24')
    expect(stats.pct).toBe(100)
  })
})

describe('hasCriticalMiss', () => {
  const tasks = [
    { id: '1', tier: 'critical', frequency: 'daily' },
    { id: '2', tier: 'high',     frequency: 'daily' },
  ]

  it('returns true when critical task is not completed', () => {
    expect(hasCriticalMiss(tasks, [], '2026-02-24')).toBe(true)
  })

  it('returns false when critical task IS completed', () => {
    const completions = [{ task_id: '1', period_key: '2026-02-24' }]
    expect(hasCriticalMiss(tasks, completions, '2026-02-24')).toBe(false)
  })

  it('returns false when there are no critical tasks', () => {
    const nonCritical = [{ id: '2', tier: 'high', frequency: 'daily' }]
    expect(hasCriticalMiss(nonCritical, [], '2026-02-24')).toBe(false)
  })
})
