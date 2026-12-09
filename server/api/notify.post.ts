interface NotifyRequestBody {
  event?: string
  visitorName?: string
  response?: string | null
  selectedBookTitle?: string | null
  selectedBookId?: string | null
  selectedDate?: string | null
  selectedTime?: string | null
  bookingId?: string
  formattedMessage?: string
}

/**
 * Server-side notification endpoint.
 *
 * Telegram Bot Token is read ONLY from server `runtimeConfig` (never exposed to browser).
 * When `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` are unset, operates safely in mock mode.
 */
export default defineEventHandler(async (event) => {
  const body = await readBody<NotifyRequestBody>(event)
  const config = useRuntimeConfig(event)

  const token = config.telegramBotToken
  const chatId = config.telegramChatId

  const message =
    body?.formattedMessage ||
    [
      '📚 Nurdan Damla — Sehrli Kutubxona',
      `Hodisa: ${body?.event || 'unknown'}`,
      `Mehmon: ${body?.visitorName || 'Noma’lum'}`,
      `Javob: ${body?.response ?? 'kutilmoqda'}`,
      `Kitob: ${body?.selectedBookTitle || 'Tanlanmagan'}`,
      `Sana: ${body?.selectedDate || 'Tanlanmagan'}`,
      `Vaqt: ${body?.selectedTime || 'Tanlanmagan'}`,
    ].join('\n')

  if (!token || !chatId) {
    return {
      delivered: false,
      mode: 'mock' as const,
    }
  }

  try {
    await $fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      body: {
        chat_id: chatId,
        text: message,
        parse_mode: 'Markdown',
      },
    })

    return {
      delivered: true,
      mode: 'server' as const,
    }
  } catch (error) {
    console.error('[api/notify] Telegram delivery failed:', error)
    return {
      delivered: false,
      mode: 'server' as const,
    }
  }
})
