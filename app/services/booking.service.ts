import type {
  AvailabilitySnapshot,
  Booking,
  BookingStatus,
  EmailNotificationStatus,
} from '~/types/booking'

const ORDER_RECEIPT_STORAGE_KEY = 'nurdan_damla_last_order_v2'

interface ApiOrderPayload {
  id: string
  orderNumber: string
  customerName: string
  bookId: string
  bookName: string
  pickupDate: string
  pickupTime: string
  timezone: string
  pickupLocation: string
  status: BookingStatus
  emailNotificationStatus: EmailNotificationStatus
  createdAt: string
}

interface CreateOrderResponse {
  order: ApiOrderPayload
}

interface FetchErrorShape {
  data?: {
    message?: string
    statusMessage?: string
  }
  statusMessage?: string
  message?: string
}

function mapOrderToBooking(order: ApiOrderPayload): Booking {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    visitorName: order.customerName,
    selectedBookId: order.bookId,
    bookName: order.bookName,
    selectedDate: order.pickupDate,
    selectedTime: order.pickupTime,
    timezone: order.timezone,
    pickupLocation: order.pickupLocation,
    status: order.status,
    emailNotificationStatus: order.emailNotificationStatus,
    createdAt: order.createdAt,
  }
}

function extractApiErrorMessage(err: unknown, fallback: string): string {
  if (typeof err === 'object' && err !== null) {
    const e = err as FetchErrorShape
    const serverMsg = e.data?.message || e.message
    if (typeof serverMsg === 'string' && serverMsg.trim().length > 0) {
      return serverMsg
    }
  }
  return fallback
}

function persistConfirmedOrder(order: Booking): void {
  if (!import.meta.client) return
  try {
    window.localStorage.setItem(ORDER_RECEIPT_STORAGE_KEY, JSON.stringify(order))
  } catch {
    // Ignore storage quota errors
  }
}

function readPersistedOrder(): Booking | null {
  if (!import.meta.client) return null
  try {
    const raw = window.localStorage.getItem(ORDER_RECEIPT_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<Booking>
    // Ensure only genuine server-created orders with an orderNumber are hydrated
    if (!parsed.id || !parsed.orderNumber || !parsed.bookName) {
      return null
    }
    return parsed as Booking
  } catch {
    return null
  }
}

/**
 * Production Booking Service connected directly to Nuxt 4 server API routes:
 * - `GET /api/orders/availability`
 * - `POST /api/orders`
 */
export const bookingService = {
  async getCurrentBooking(): Promise<Booking | null> {
    return readPersistedOrder()
  },

  async getAvailabilitySnapshot(params?: {
    date?: string
    from?: string
    to?: string
  }): Promise<AvailabilitySnapshot> {
    try {
      return await $fetch<AvailabilitySnapshot>('/api/orders/availability', {
        method: 'GET',
        query: params,
      })
    } catch (err) {
      throw new Error(
        extractApiErrorMessage(err, 'Bo‘sh vaqtlarni yuklashda xatolik yuz berdi.'),
      )
    }
  },

  async createOrder(params: {
    customerName: string
    bookId: string
    pickupDate: string
    pickupTime: string
  }): Promise<Booking> {
    try {
      const response = await $fetch<CreateOrderResponse>('/api/orders', {
        method: 'POST',
        body: {
          customerName: params.customerName,
          bookId: params.bookId,
          pickupDate: params.pickupDate,
          pickupTime: params.pickupTime,
        },
      })

      const savedBooking = mapOrderToBooking(response.order)
      persistConfirmedOrder(savedBooking)
      return savedBooking
    } catch (err) {
      throw new Error(
        extractApiErrorMessage(
          err,
          'Buyurtmani saqlashda xatolik yuz berdi. Iltimos, qaytadan urinib ko‘ring.',
        ),
      )
    }
  },

  clearLocalBooking(): void {
    if (!import.meta.client) return
    try {
      window.localStorage.removeItem(ORDER_RECEIPT_STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
  },
}
