export type BookingResponse = 'accepted' | 'declined' | null

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled'

export interface Booking {
  id: string
  visitorName: string
  selectedBookId: string | null
  response: BookingResponse
  selectedDate: string | null
  selectedTime: string | null
  status: BookingStatus
  createdAt: string
}

export interface TimeSlot {
  time: string
  available: boolean
  label?: string
}

export interface DateAvailability {
  /** ISO date string: YYYY-MM-DD */
  date: string
  /** Localized display day label */
  dayLabel: string
  /** Full formatted display label */
  formattedDate: string
  /** Whether the entire date is available */
  available: boolean
  slots: readonly TimeSlot[]
}

export interface PickupLocationConfig {
  name: string
  address: string
  mapUrl: string
  lat: string
  lng: string
  note?: string
}

export interface VisitorProfile {
  name: string
  enteredAt: string
  lastSelectedBookId: string | null
}

export interface NotificationPayload {
  event: 'response_accepted' | 'response_declined' | 'booking_confirmed'
  visitorName: string
  response: BookingResponse
  selectedBookTitle: string | null
  selectedBookId: string | null
  selectedDate: string | null
  selectedTime: string | null
  bookingId: string
  timestamp: string
}
