/**
 * UZBEK DATE FORMATTING UTILITIES
 * -------------------------------
 * Shared client-side helpers for calendar labels and ISO date formatting.
 * Real-time slot availability is loaded from `GET /api/orders/availability`.
 */

export const UZ_WEEKDAYS_SHORT = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'] as const

export const UZ_MONTHS = [
  'Yanvar',
  'Fevral',
  'Mart',
  'Aprel',
  'May',
  'Iyun',
  'Iyul',
  'Avgust',
  'Sentabr',
  'Oktabr',
  'Noyabr',
  'Dekabr',
] as const

export function formatUzbekDate(date: Date): string {
  const day = date.getDate()
  const month = UZ_MONTHS[date.getMonth()]
  const year = date.getFullYear()
  return `${day}-${month}, ${year}`
}

export function toISODateString(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
