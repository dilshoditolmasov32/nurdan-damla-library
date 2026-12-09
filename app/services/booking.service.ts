import {
  AVAILABILITY_SETTINGS,
  UZ_WEEKDAYS_SHORT,
  formatUzbekDate,
  toISODateString,
} from '~/data/availability'
import { bookService } from '~/services/book.service'
import { notificationService } from '~/services/notification.service'
import type {
  Booking,
  BookingResponse,
  DateAvailability,
  TimeSlot,
} from '~/types/booking'

const BOOKING_STORAGE_KEY = 'nurdan_damla_current_booking_v1'
const RESERVED_SLOTS_KEY = 'nurdan_damla_reserved_slots_v1'

function generateBookingId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `nd_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

function getLocalReservedSlots(): Record<string, string[]> {
  if (!import.meta.client) return {}
  try {
    const raw = window.localStorage.getItem(RESERVED_SLOTS_KEY)
    return raw ? (JSON.parse(raw) as Record<string, string[]>) : {}
  } catch {
    return {}
  }
}

function saveLocalReservedSlot(date: string, time: string): void {
  if (!import.meta.client) return
  try {
    const slots = getLocalReservedSlots()
    const daySlots = new Set(slots[date] || [])
    daySlots.add(time)
    slots[date] = Array.from(daySlots)
    window.localStorage.setItem(RESERVED_SLOTS_KEY, JSON.stringify(slots))
  } catch {
    // Ignore storage errors
  }
}

function persistBooking(booking: Booking): void {
  if (!import.meta.client) return
  try {
    window.localStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(booking))
  } catch {
    // Ignore storage errors
  }
}

function readPersistedBooking(): Booking | null {
  if (!import.meta.client) return null
  try {
    const raw = window.localStorage.getItem(BOOKING_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as Booking
  } catch {
    return null
  }
}

/**
 * Booking service abstraction.
 *
 * Uses local mock persistence + configurable availability in v1.
 * All calls are async and return clean domain models so swapping in Supabase
 * (with a unique database constraint on `(selected_date, selected_time) WHERE status = 'confirmed'`)
 * requires zero UI changes.
 */
export const bookingService = {
  async getCurrentBooking(): Promise<Booking | null> {
    return readPersistedBooking()
  },

  async getAvailability(): Promise<DateAvailability[]> {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const localReserved = getLocalReservedSlots()
    const currentBooking = readPersistedBooking()
    const dates: DateAvailability[] = []

    for (let i = 0; i < AVAILABILITY_SETTINGS.daysAhead; i++) {
      const target = new Date(today)
      target.setDate(today.getDate() + AVAILABILITY_SETTINGS.startOffsetDays + i)

      const weekday = target.getDay()
      const isoDate = toISODateString(target)
      const isClosed = AVAILABILITY_SETTINGS.closedWeekdays.includes(weekday)

      const mockBooked = AVAILABILITY_SETTINGS.mockBookedByDayOffset[i] || []
      const locallyBooked = localReserved[isoDate] || []
      const bookedSet = new Set<string>([...mockBooked, ...locallyBooked])

      // Allow the current visitor's own previously booked slot to remain clear if rescheduling
      if (
        currentBooking?.selectedDate === isoDate &&
        currentBooking.selectedTime &&
        currentBooking.status === 'confirmed'
      ) {
        bookedSet.delete(currentBooking.selectedTime)
      }

      const slots: TimeSlot[] = AVAILABILITY_SETTINGS.defaultTimeSlots.map((time) => ({
        time,
        available: !isClosed && !bookedSet.has(time),
      }))

      const hasAnyAvailableSlot = slots.some((slot) => slot.available)

      dates.push({
        date: isoDate,
        dayLabel: UZ_WEEKDAYS_SHORT[weekday] ?? '',
        formattedDate: formatUzbekDate(target),
        available: !isClosed && hasAnyAvailableSlot,
        slots,
      })
    }

    return dates
  },

  /**
   * Immediately records the visitor's consent response ("accepted" or "declined")
   * and triggers the backend notification abstraction right away.
   */
  async submitResponse(params: {
    visitorName: string
    selectedBookId: string | null
    response: Exclude<BookingResponse, null>
  }): Promise<Booking> {
    const existing = readPersistedBooking()
    const now = new Date().toISOString()

    const booking: Booking = {
      id: existing?.id || generateBookingId(),
      visitorName: params.visitorName,
      selectedBookId: params.selectedBookId,
      response: params.response,
      selectedDate: params.response === 'declined' ? null : existing?.selectedDate ?? null,
      selectedTime: params.response === 'declined' ? null : existing?.selectedTime ?? null,
      status: params.response === 'declined' ? 'cancelled' : 'pending',
      createdAt: existing?.createdAt || now,
    }

    persistBooking(booking)

    const book = params.selectedBookId
      ? await bookService.getBookById(params.selectedBookId)
      : null

    await notificationService.sendBookingNotification({
      event: params.response === 'accepted' ? 'response_accepted' : 'response_declined',
      visitorName: booking.visitorName,
      response: booking.response,
      selectedBookId: booking.selectedBookId,
      selectedBookTitle: book?.title ?? null,
      selectedDate: booking.selectedDate,
      selectedTime: booking.selectedTime,
      bookingId: booking.id,
      timestamp: now,
    })

    return booking
  },

  /**
   * Confirms a pickup date and time chosen via the calendar and alarm-clock wheel.
   * Prevents past dates and duplicate bookings for the exact same date & time slot.
   */
  async confirmBooking(params: {
    visitorName: string
    selectedBookId: string | null
    selectedDate: string
    selectedTime: string
  }): Promise<Booking> {
    const dateParts = params.selectedDate.split('-').map(Number)
    if (dateParts.length !== 3 || dateParts.some(Number.isNaN)) {
      throw new Error('Iltimos, to‘g‘ri sanani tanlang.')
    }
    const [y, m, d] = dateParts as [number, number, number]
    const chosenDate = new Date(y, m - 1, d)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (chosenDate.getTime() < today.getTime()) {
      throw new Error('O‘tgan sanani tanlab bo‘lmaydi. Iltimos, bugungi yoki kelgusi kunni tanlang.')
    }

    if (!/^\d{2}:\d{2}$/.test(params.selectedTime)) {
      throw new Error('Iltimos, vaqtni to‘g‘ri tanlang.')
    }

    const existing = readPersistedBooking()
    const localReserved = getLocalReservedSlots()
    const dayBooked = new Set(localReserved[params.selectedDate] || [])

    // Allow current user to re-select their own previously confirmed slot
    if (
      existing?.selectedDate === params.selectedDate &&
      existing.selectedTime === params.selectedTime
    ) {
      dayBooked.delete(params.selectedTime)
    }

    if (dayBooked.has(params.selectedTime)) {
      throw new Error(
        'Kechirasiz, ushbu vaqt allaqachon band qilingan. Iltimos, boshqa vaqtni tanlang.',
      )
    }

    const now = new Date().toISOString()

    const confirmed: Booking = {
      id: existing?.id || generateBookingId(),
      visitorName: params.visitorName,
      selectedBookId: params.selectedBookId,
      response: 'accepted',
      selectedDate: params.selectedDate,
      selectedTime: params.selectedTime,
      status: 'confirmed',
      createdAt: existing?.createdAt || now,
    }

    saveLocalReservedSlot(params.selectedDate, params.selectedTime)
    persistBooking(confirmed)

    const book = params.selectedBookId
      ? await bookService.getBookById(params.selectedBookId)
      : null

    await notificationService.sendBookingNotification({
      event: 'booking_confirmed',
      visitorName: confirmed.visitorName,
      response: confirmed.response,
      selectedBookId: confirmed.selectedBookId,
      selectedBookTitle: book?.title ?? null,
      selectedDate: confirmed.selectedDate,
      selectedTime: confirmed.selectedTime,
      bookingId: confirmed.id,
      timestamp: now,
    })

    return confirmed
  },

  clearLocalBooking(): void {
    if (!import.meta.client) return
    try {
      window.localStorage.removeItem(BOOKING_STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
  },
}
