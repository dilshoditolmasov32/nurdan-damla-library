import type { SupabaseClient } from '@supabase/supabase-js'
import type { H3Event } from 'h3'
import { Resend } from 'resend'
import type { EmailNotificationStatus, OrderRecord } from '../types/order'
import { getServerEnv } from './env'
import { formatUzbekIsoDate } from './timezone'

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function buildOrderEmailHtml(order: OrderRecord): string {
  const formattedDate = formatUzbekIsoDate(order.pickup_date)
  const orderRef = `#${escapeHtml(order.order_number)}`
  const customerName = escapeHtml(order.customer_name)
  const bookName = escapeHtml(order.book_name)
  const pickupDate = `${escapeHtml(formattedDate)} (${escapeHtml(order.pickup_date)})`
  const pickupTime = `${escapeHtml(order.pickup_time)} (${escapeHtml(order.timezone)})`
  const pickupLocation = escapeHtml(order.pickup_location)

  return `<!DOCTYPE html>
<html lang="uz">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Nurdan Damla — Yangi buyurtma ${orderRef}</title>
</head>
<body style="margin:0;padding:0;background-color:#0b1320;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1f1610;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0b1320;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5c991;">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#0d1b32 0%,#162b4d 100%);padding:28px 24px;text-align:center;">
              <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#f0c87d;font-weight:700;">
                Nurdan Damla · Kutubxona
              </p>
              <h1 style="margin:8px 0 4px;font-size:22px;line-height:1.3;color:#ffffff;font-weight:700;">
                Yangi buyurtma qabul qilindi
              </h1>
              <p style="margin:0;font-size:14px;color:#f5dba8;font-weight:600;">
                Buyurtma raqami: ${orderRef}
              </p>
            </td>
          </tr>

          <!-- Intro -->
          <tr>
            <td style="padding:24px 24px 8px;">
              <p style="margin:0;font-size:15px;line-height:1.6;color:#2c221a;">
                Sayt orqali yangi kitob buyurtmasi muvaffaqiyatli rasmiylashtirildi. Quyida buyurtma tafsilotlari keltirilgan:
              </p>
            </td>
          </tr>

          <!-- Order Details Table -->
          <tr>
            <td style="padding:12px 24px 24px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;background-color:#fcf8f0;border:1px solid #ead8b5;border-radius:12px;">
                <tr>
                  <td style="padding:12px 16px;border-bottom:1px solid #efe2c8;font-size:12px;color:#8a6226;text-transform:uppercase;letter-spacing:0.6px;font-weight:700;width:42%;">
                    Buyurtma raqami
                  </td>
                  <td style="padding:12px 16px;border-bottom:1px solid #efe2c8;font-size:15px;color:#1a120b;font-weight:700;">
                    ${orderRef}
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 16px;border-bottom:1px solid #efe2c8;font-size:12px;color:#8a6226;text-transform:uppercase;letter-spacing:0.6px;font-weight:700;">
                    Mijoz ismi
                  </td>
                  <td style="padding:12px 16px;border-bottom:1px solid #efe2c8;font-size:15px;color:#1a120b;font-weight:600;">
                    ${customerName}
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 16px;border-bottom:1px solid #efe2c8;font-size:12px;color:#8a6226;text-transform:uppercase;letter-spacing:0.6px;font-weight:700;">
                    Tanlangan kitob
                  </td>
                  <td style="padding:12px 16px;border-bottom:1px solid #efe2c8;font-size:15px;color:#1a120b;font-weight:600;">
                    ${bookName}
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 16px;border-bottom:1px solid #efe2c8;font-size:12px;color:#8a6226;text-transform:uppercase;letter-spacing:0.6px;font-weight:700;">
                    Olib ketish sanasi
                  </td>
                  <td style="padding:12px 16px;border-bottom:1px solid #efe2c8;font-size:15px;color:#1a120b;font-weight:600;">
                    ${pickupDate}
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 16px;border-bottom:1px solid #efe2c8;font-size:12px;color:#8a6226;text-transform:uppercase;letter-spacing:0.6px;font-weight:700;">
                    Olib ketish vaqti
                  </td>
                  <td style="padding:12px 16px;border-bottom:1px solid #efe2c8;font-size:15px;color:#1a120b;font-weight:700;">
                    ${pickupTime}
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 16px;font-size:12px;color:#8a6226;text-transform:uppercase;letter-spacing:0.6px;font-weight:700;">
                    Olib ketish manzili
                  </td>
                  <td style="padding:12px 16px;font-size:14px;line-height:1.5;color:#1a120b;font-weight:500;">
                    ${pickupLocation}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#f6efe2;padding:16px 24px;text-align:center;border-top:1px solid #ead8b5;">
              <p style="margin:0;font-size:12px;color:#7a6042;">
                Ushbu xabar Nurdan Damla buyurtmalar tizimi tomonidan avtomatik yuborildi.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

function buildOrderEmailText(order: OrderRecord): string {
  const formattedDate = formatUzbekIsoDate(order.pickup_date)
  return [
    `Nurdan Damla — Yangi buyurtma #${order.order_number}`,
    '',
    'Sayt orqali yangi buyurtma qabul qilindi:',
    `- Buyurtma raqami: #${order.order_number}`,
    `- Mijoz ismi: ${order.customer_name}`,
    `- Tanlangan kitob: ${order.book_name}`,
    `- Olib ketish sanasi: ${formattedDate} (${order.pickup_date})`,
    `- Olib ketish vaqti: ${order.pickup_time} (${order.timezone})`,
    `- Olib ketish manzili: ${order.pickup_location}`,
  ].join('\n')
}

export interface EmailDispatchResult {
  status: EmailNotificationStatus
  errorMessage: string | null
  messageId: string | null
}

/**
 * Sends an order notification email to ADMIN_EMAIL via Resend and updates
 * `email_notification_status` in Supabase.
 *
 * IMPORTANT: Never throws — if email delivery fails, the persisted order
 * remains safely in the database with `email_notification_status = 'failed'`
 * so it can be retried later.
 */
export async function dispatchOrderEmailNotification(
  event: H3Event,
  supabase: SupabaseClient,
  order: OrderRecord,
): Promise<EmailDispatchResult> {
  const { resendApiKey, resendFromEmail, adminEmail } = getServerEnv(event)

  const recordFailure = async (reason: string): Promise<EmailDispatchResult> => {
    console.error('[email] Order notification failed:', {
      orderId: order.id,
      orderNumber: order.order_number,
      reason,
    })

    const { error: updateErr } = await supabase
      .from('orders')
      .update({
        email_notification_status: 'failed',
        email_last_error: reason.slice(0, 500),
      })
      .eq('id', order.id)

    if (updateErr) {
      console.error('[email] Failed to persist failed email status:', updateErr.message)
    }

    return {
      status: 'failed',
      errorMessage: reason,
      messageId: null,
    }
  }

  if (!resendApiKey || !adminEmail) {
    return recordFailure(
      'RESEND_API_KEY yoki ADMIN_EMAIL server muhitida sozlanmagan.',
    )
  }

  try {
    const resend = new Resend(resendApiKey)
    const subject = `Nurdan Damla — Yangi buyurtma #${order.order_number}`

    const { data, error } = await resend.emails.send({
      from: resendFromEmail,
      to: [adminEmail],
      subject,
      html: buildOrderEmailHtml(order),
      text: buildOrderEmailText(order),
    })

    if (error) {
      return recordFailure(error.message || 'Resend API xatoligi')
    }

    const sentAt = new Date().toISOString()
    const { error: updateErr } = await supabase
      .from('orders')
      .update({
        email_notification_status: 'sent',
        email_last_error: null,
        email_sent_at: sentAt,
      })
      .eq('id', order.id)

    if (updateErr) {
      console.error('[email] Email sent but failed to update DB status:', updateErr.message)
    }

    return {
      status: 'sent',
      errorMessage: null,
      messageId: data?.id ?? null,
    }
  } catch (err) {
    const reason = err instanceof Error ? err.message : 'Noma’lum email xatoligi'
    return recordFailure(reason)
  }
}
