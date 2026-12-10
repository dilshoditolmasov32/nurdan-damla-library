export const TASHKENT_TIMEZONE = 'Asia/Tashkent'

const UZ_MONTHS = [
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

export interface TashkentNow {
  /** YYYY-MM-DD in Asia/Tashkent */
  date: string
  /** HH:mm (24-hour) in Asia/Tashkent */
  time: string
  /** Total minutes since 00:00 in Asia/Tashkent */
  minutesOfDay: number
}

/**
 * Returns the exact current date and time in Asia/Tashkent regardless of server host timezone.
 */
export function getTashkentNow(referenceDate: Date = new Date()): TashkentNow {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TASHKENT_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(referenceDate)

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]))
  const year = map.year ?? '2026'
  const month = map.month ?? '01'
  const day = map.day ?? '01'
  const hour = Number(map.hour ?? '0')
  const minute = Number(map.minute ?? '0')

  const hh = String(hour).padStart(2, '0')
  const mm = String(minute).padStart(2, '0')

  return {
    date: `${year}-${month}-${day}`,
    time: `${hh}:${mm}`,
    minutesOfDay: hour * 60 + minute,
  }
}

/**
 * Verifies that an ISO date string (YYYY-MM-DD) represents a real calendar date (e.g., rejects 2026-02-31).
 */
export function isValidCalendarDate(isoDate: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate)
  if (!match) return false

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])

  const probe = new Date(Date.UTC(year, month - 1, day))
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  )
}

export function addDaysToIsoDate(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number) as [number, number, number]
  const utc = new Date(Date.UTC(y, m - 1, d + days))
  const year = utc.getUTCFullYear()
  const month = String(utc.getUTCMonth() + 1).padStart(2, '0')
  const day = String(utc.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export interface PickupValidationResult {
  valid: boolean
  reason?: string
}

/**
 * Authoritative server-side pickup date & time validator in Asia/Tashkent timezone.
 * Blocks past dates, past times on today's date, invalid calendar dates, and far-future spam dates.
 */
export function validatePickupDateTime(
  pickupDate: string,
  pickupTime: string,
  maxDaysAhead = 180,
): PickupValidationResult {
  if (!isValidCalendarDate(pickupDate)) {
    return { valid: false, reason: 'Tanlangan sana noto‘g‘ri.' }
  }

  const timeMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(pickupTime)
  if (!timeMatch) {
    return { valid: false, reason: 'Tanlangan vaqt formati noto‘g‘ri (HH:mm).' }
  }

  const now = getTashkentNow()

  if (pickupDate < now.date) {
    return {
      valid: false,
      reason: 'O‘tgan sanaga buyurtma berib bo‘lmaydi. Bugungi yoki kelgusi sanani tanlang.',
    }
  }

  const maxAllowedDate = addDaysToIsoDate(now.date, maxDaysAhead)
  if (pickupDate > maxAllowedDate) {
    return {
      valid: false,
      reason: `Buyurtmani ko‘pi bilan ${maxDaysAhead} kun oldindan belgilash mumkin.`,
    }
  }

  if (pickupDate === now.date) {
    const selectedMinutes = Number(timeMatch[1]) * 60 + Number(timeMatch[2])
    if (selectedMinutes <= now.minutesOfDay) {
      return {
        valid: false,
        reason:
          'Tanlangan vaqt allaqachon o‘tib ketgan. Iltimos, hozirgi vaqtdan keyingi vaqtni tanlang.',
      }
    }
  }

  return { valid: true }
}

/** Formats YYYY-MM-DD into Uzbek display format, e.g. "10-Dekabr, 2026" */
export function formatUzbekIsoDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate
  const [year, month, day] = parts as [number, number, number]
  const monthLabel = UZ_MONTHS[month - 1] ?? String(month)
  return `${day}-${monthLabel}, ${year}`
}
