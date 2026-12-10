export type BookingResponse = 'accepted' | 'declined' | null

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled'

export type EmailNotificationStatus = 'pending' | 'sent' | 'failed'

export interface Booking {
  id: string
  orderNumber: string
  visitorName: string
  selectedBookId: string
  bookName: string
  selectedDate: string
  selectedTime: string
  timezone: string
  pickupLocation: string
  status: BookingStatus
  emailNotificationStatus: EmailNotificationStatus
  createdAt: string
}

export interface AvailabilitySnapshot {
  timezone: string
  today: string
  currentTime: string
  rangeStart: string
  rangeEnd: string
  bookedSlotsByDate: Readonly<Record<string, readonly string[]>>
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
