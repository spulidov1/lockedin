import { format, startOfWeek, endOfWeek, addWeeks } from 'date-fns'
import { MONTH_NAMES, WEEKDAY_NAMES, MONTH_NAMES_SHORT } from './constants.js'

/**
 * Get Monday of the current week (ISO weeks start Monday).
 * @param {Date} date
 * @returns {Date}
 */
export function getWeekMonday(date = new Date()) {
  return startOfWeek(date, { weekStartsOn: 1 })
}

/**
 * Get Sunday of the current week.
 * @param {Date} date
 * @returns {Date}
 */
export function getWeekSunday(date = new Date()) {
  return endOfWeek(date, { weekStartsOn: 1 })
}

/**
 * Format week range for column header.
 * Handles month crossing: "Feb 23 – Mar 1"
 *
 * @param {Date} date
 * @returns {string}
 */
export function formatWeekRange(date = new Date()) {
  const mon = getWeekMonday(date)
  const sun = getWeekSunday(date)

  const monStr = `${MONTH_NAMES_SHORT[mon.getMonth()]} ${mon.getDate()}`

  if (mon.getMonth() === sun.getMonth()) {
    return `${monStr} – ${sun.getDate()}`
  }
  return `${monStr} – ${MONTH_NAMES_SHORT[sun.getMonth()]} ${sun.getDate()}`
}

/**
 * Format today's date for the daily column header.
 * e.g. "Mon · February 24"
 *
 * @param {Date} date
 * @returns {string}
 */
export function formatDailyHeader(date = new Date()) {
  const day  = WEEKDAY_NAMES[date.getDay()].slice(0, 3)
  const month = MONTH_NAMES[date.getMonth()]
  return `${day} · ${month} ${date.getDate()}`
}

/**
 * Format month + year for the monthly column header.
 * e.g. "February 2026"
 *
 * @param {Date} date
 * @returns {string}
 */
export function formatMonthlyHeader(date = new Date()) {
  return `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`
}

/**
 * Get number of days in a month.
 * @param {number} year
 * @param {number} month  0-indexed
 * @returns {number}
 */
export function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

/**
 * Get the day-of-week index (Mon=0 … Sun=6) for the first day of a month.
 * Used to calculate blank cells before day 1 in the calendar grid.
 *
 * @param {number} year
 * @param {number} month  0-indexed
 * @returns {number}  0–6
 */
export function getMonthStartBlankCount(year, month) {
  const firstDay = new Date(year, month, 1).getDay() // 0=Sun
  return firstDay === 0 ? 6 : firstDay - 1           // Convert to Mon=0
}

/**
 * Check if a date is in the future (after today, ignoring time).
 * @param {number} year
 * @param {number} month  0-indexed
 * @param {number} day
 * @returns {boolean}
 */
export function isFutureDay(year, month, day) {
  const now   = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const date  = new Date(year, month, day)
  return date > today
}

/**
 * Check if a date is today.
 * @param {number} year
 * @param {number} month  0-indexed
 * @param {number} day
 * @returns {boolean}
 */
export function isToday(year, month, day) {
  const now = new Date()
  return (
    now.getFullYear() === year &&
    now.getMonth()    === month &&
    now.getDate()     === day
  )
}
