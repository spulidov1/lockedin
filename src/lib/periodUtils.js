import { format, getISOWeek, getISOWeekYear } from 'date-fns'
import { toZonedTime } from 'date-fns-tz'

/**
 * Get the current period key for a given frequency.
 * Always computed in the user's timezone — never raw UTC.
 *
 * @param {'daily'|'weekly'|'monthly'} frequency
 * @param {string} timezone  IANA timezone string e.g. 'America/New_York'
 * @param {Date}   [now]     Defaults to new Date(). Pass in tests for control.
 * @returns {string}  e.g. '2026-02-24' | '2026-W08' | '2026-02'
 */
export function getCurrentPeriodKey(frequency, timezone = 'UTC', now = new Date()) {
  const zoned = toZonedTime(now, timezone)

  switch (frequency) {
    case 'daily':
      return format(zoned, 'yyyy-MM-dd')

    case 'weekly': {
      const week = getISOWeek(zoned)
      const year = getISOWeekYear(zoned)
      return `${year}-W${String(week).padStart(2, '0')}`
    }

    case 'monthly':
      return format(zoned, 'yyyy-MM')

    default:
      throw new Error(`Unknown frequency: "${frequency}"`)
  }
}

/**
 * Get the period key for a specific date (used in calendar).
 *
 * @param {'daily'|'weekly'|'monthly'} frequency
 * @param {Date}   date
 * @param {string} timezone
 * @returns {string}
 */
export function getPeriodKeyForDate(frequency, date, timezone = 'UTC') {
  return getCurrentPeriodKey(frequency, timezone, date)
}

/**
 * Check if a task was completed in a given period.
 *
 * @param {string} taskId
 * @param {string} periodKey
 * @param {Array}  completions  Array of completion objects from DB
 * @returns {boolean}
 */
export function isCompletedInPeriod(taskId, periodKey, completions) {
  return completions.some(
    c => c.task_id === taskId && c.period_key === periodKey
  )
}

/**
 * Build a period key directly from year/month/day parts (for calendar grid).
 * No timezone conversion needed — the calendar already works in local dates.
 *
 * @param {'daily'|'weekly'|'monthly'} frequency
 * @param {number} year
 * @param {number} month  0-indexed (JS Date convention)
 * @param {number} day
 * @returns {string}
 */
export function buildPeriodKey(frequency, year, month, day) {
  const date = new Date(year, month, day)

  switch (frequency) {
    case 'daily':
      return format(date, 'yyyy-MM-dd')

    case 'weekly': {
      const week = getISOWeek(date)
      const wYear = getISOWeekYear(date)
      return `${wYear}-W${String(week).padStart(2, '0')}`
    }

    case 'monthly':
      return `${year}-${String(month + 1).padStart(2, '0')}`

    default:
      throw new Error(`Unknown frequency: "${frequency}"`)
  }
}
