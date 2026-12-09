import type { NotificationPayload } from '~/types/booking'

export interface NotificationResult {
  delivered: boolean
  mode: 'mock' | 'server'
  messagePreview: string
  timestamp: string
}

const NOTIFICATION_LOG_KEY = 'nurdan_damla_notification_log_v1'

function formatTelegramMessage(payload: NotificationPayload): string {
  const eventLabel =
    payload.event === 'booking_confirmed'
      ? '✨ Yangi olib ketish vaqti tanlandi'
      : payload.event === 'response_accepted'
        ? '💛 Mehmon sovg‘ani qabul qildi'
        : '🌙 Mehmon hozircha rad etdi'

  const lines = [
    `📚 *Nurdan Damla — Sehrli Kutubxona*`,
    eventLabel,
    '',
    `👤 Mehmon: ${payload.visitorName}`,
    `📩 Javob: ${payload.response ?? 'kutilmoqda'}`,
    `📖 Tanlangan kitob: ${payload.selectedBookTitle || 'Tanlanmagan'}`,
    `📅 Sana: ${payload.selectedDate || 'Tanlanmagan'}`,
    `🕒 Vaqt: ${payload.selectedTime || 'Tanlanmagan'}`,
    `🔖 ID: ${payload.bookingId}`,
  ]

  return lines.join('\n')
}

/**
 * Notification service abstraction.
 *
 * SECURITY NOTE:
 * Telegram Bot Token is NEVER accessed or stored in client-side code.
 * In v1, notifications are dispatched to a safe local mock log (and optionally
 * to our Nuxt server route `/api/notify` when `TELEGRAM_BOT_TOKEN` & `TELEGRAM_CHAT_ID`
 * are configured on the server).
 */
export const notificationService = {
  async sendBookingNotification(payload: NotificationPayload): Promise<NotificationResult> {
    const messagePreview = formatTelegramMessage(payload)

    // Store mock audit entry locally for debugging/inspection during prototype phase
    if (import.meta.client) {
      try {
        const existingRaw = window.localStorage.getItem(NOTIFICATION_LOG_KEY)
        const existing: Array<{ payload: NotificationPayload; preview: string }> = existingRaw
          ? JSON.parse(existingRaw)
          : []
        existing.unshift({ payload, preview: messagePreview })
        window.localStorage.setItem(
          NOTIFICATION_LOG_KEY,
          JSON.stringify(existing.slice(0, 20)),
        )
      } catch {
        // Ignore storage errors
      }
    }

    // Attempt server-side notification endpoint (server safely checks if Telegram env vars exist)
    try {
      const res = await $fetch<{ delivered: boolean; mode: 'mock' | 'server' }>('/api/notify', {
        method: 'POST',
        body: {
          ...payload,
          formattedMessage: messagePreview,
        },
      })

      return {
        delivered: res.delivered,
        mode: res.mode,
        messagePreview,
        timestamp: new Date().toISOString(),
      }
    } catch {
      // Fallback gracefully in pure static/offline mode
      if (import.meta.dev) {
        console.info('[NotificationService · Mock]', payload.event, '\n' + messagePreview)
      }
      return {
        delivered: false,
        mode: 'mock',
        messagePreview,
        timestamp: new Date().toISOString(),
      }
    }
  },
}
