// Tiers — single source of truth
export const TIERS = ['critical', 'high', 'medium', 'low']

export const TIER_LABELS = {
  critical: 'Critical',
  high:     'High',
  medium:   'Medium',
  low:      'Low',
}

export const TIER_COLORS = {
  critical: '#ef4444',
  high:     '#f97316',
  medium:   '#eab308',
  low:      '#3b82f6',
}

export const TIER_CSS_CLASSES = {
  critical: 'text-critical border-critical',
  high:     'text-high border-high',
  medium:   'text-medium border-medium',
  low:      'text-low border-low',
}

// Frequencies
export const FREQUENCIES = ['daily', 'weekly', 'monthly']

export const FREQUENCY_LABELS = {
  daily:   'Daily',
  weekly:  'Weekly',
  monthly: 'Monthly',
}

// Validation limits
export const MAX_TASK_NAME_LENGTH = 120
export const MAX_TASK_NOTE_LENGTH = 280

// Calendar
export const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
]

export const MONTH_NAMES_SHORT = [
  'Jan','Feb','Mar','Apr','May','Jun',
  'Jul','Aug','Sep','Oct','Nov','Dec',
]

export const WEEKDAY_NAMES = [
  'Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday',
]
