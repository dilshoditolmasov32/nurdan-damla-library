export const ORDER_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const EMAIL_NOTIFICATION_STATUSES = ['pending', 'sent', 'failed'] as const
export type EmailNotificationStatus = (typeof EMAIL_NOTIFICATION_STATUSES)[number]

/** Exact row shape stored in PostgreSQL `public.orders` */
export interface OrderRecord {
  id: string
  order_number: string
  customer_name: string
  book_id: string
  book_name: string
  pickup_date: string
  pickup_time: string
  timezone: string
  pickup_location: string
  status: OrderStatus
  email_notification_status: EmailNotificationStatus
  email_last_error: string | null
  email_sent_at: string | null
  created_at: string
  updated_at: string
}

/** Public-safe DTO returned to the customer who placed the order (no internal errors/secrets) */
export interface PublicOrderDTO {
  id: string
  orderNumber: string
  customerName: string
  bookId: string
  bookName: string
  pickupDate: string
  pickupTime: string
  timezone: string
  pickupLocation: string
  status: OrderStatus
  emailNotificationStatus: EmailNotificationStatus
  createdAt: string
}

/** Full Admin DTO returned only to authenticated admin endpoints */
export interface AdminOrderDTO extends PublicOrderDTO {
  emailLastError: string | null
  emailSentAt: string | null
  updatedAt: string
}

export function toPublicOrderDTO(row: OrderRecord): PublicOrderDTO {
  return {
    id: row.id,
    orderNumber: row.order_number,
    customerName: row.customer_name,
    bookId: row.book_id,
    bookName: row.book_name,
    pickupDate: row.pickup_date,
    pickupTime: row.pickup_time,
    timezone: row.timezone,
    pickupLocation: row.pickup_location,
    status: row.status,
    emailNotificationStatus: row.email_notification_status,
    createdAt: row.created_at,
  }
}

export function toAdminOrderDTO(row: OrderRecord): AdminOrderDTO {
  return {
    ...toPublicOrderDTO(row),
    emailLastError: row.email_last_error,
    emailSentAt: row.email_sent_at,
    updatedAt: row.updated_at,
  }
}
