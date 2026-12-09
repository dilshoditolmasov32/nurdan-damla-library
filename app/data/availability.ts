/**
 * CENTRALIZED BOOKING AVAILABILITY CONFIGURATION
 * ----------------------------------------------
 * Adjust working days, time slots, lead days, and unavailable mock slots here.
 * Components read availability exclusively through `bookingService`.
 */

export interface AvailabilitySettings {
  /** Number of days ahead to show in the date picker */
  daysAhead: number
  /** Start from tomorrow (1) or today (0) */
  startOffsetDays: number
  /** Days of week that are closed (0 = Sunday, 6 = Saturday) */
  closedWeekdays: number[]
  /** Standard pickup time slots */
  defaultTimeSlots: string[]
  /**
   * Mock pre-booked slot indices keyed by day offset from startOffsetDays.
   * Replaced by real Supabase bookings when backend integration is enabled.
   */
  mockBookedByDayOffset: Record<number, string[]>
}

export const AVAILABILITY_SETTINGS: AvailabilitySettings = {
  daysAhead: 14,
  startOffsetDays: 1,
  closedWeekdays: [0], // Sundays closed by default
  defaultTimeSlots: [
    '10:00',
    '11:30',
    '13:00',
    '14:30',
    '16:00',
    '17:30',
    '19:00',
  ],
  mockBookedByDayOffset: {
    0: ['11:30', '16:00'],
    1: ['13:00'],
    2: ['10:00', '17:30'],
    4: ['14:30', '19:00'],
  },
}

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
