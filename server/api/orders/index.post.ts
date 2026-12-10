import { createError, readBody, setResponseStatus } from 'h3'
import { toPublicOrderDTO, type OrderRecord } from '../../types/order'
import { findServerBook } from '../../utils/books'
import { dispatchOrderEmailNotification } from '../../utils/email'
import { getServerEnv } from '../../utils/env'
import {
  enforceOrderRateLimit,
  guardDuplicateSubmission,
  releaseDuplicateGuard,
} from '../../utils/rateLimit'
import { createSupabaseServerClient } from '../../utils/supabase'
import { TASHKENT_TIMEZONE, validatePickupDateTime } from '../../utils/timezone'
import { createOrderSchema } from '../../utils/validation'

export default defineEventHandler(async (event) => {
  enforceOrderRateLimit(event)

  const rawBody = await readBody<unknown>(event)
  const parsed = createOrderSchema.safeParse(rawBody)

  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message || 'Ma’lumotlar noto‘g‘ri kiritilgan.'
    throw createError({
      statusCode: 400,
      statusMessage: 'Validation Error',
      message: firstError,
      data: {
        issues: parsed.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      },
    })
  }

  const { customerName, bookId, pickupDate, pickupTime } = parsed.data

  // Verify book against authoritative server catalog
  const book = findServerBook(bookId)
  if (!book) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid Book',
      message: 'Tanlangan kitob topilmadi. Iltimos, to‘plamdagi kitoblardan birini tanlang.',
    })
  }

  // Re-validate date & time strictly in Asia/Tashkent timezone
  const timeValidation = validatePickupDateTime(pickupDate, pickupTime)
  if (!timeValidation.valid) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid Pickup DateTime',
      message: timeValidation.reason || 'Sana yoki vaqt noto‘g‘ri.',
    })
  }

  const fingerprint = `${customerName.toLowerCase()}|${book.id}|${pickupDate}|${pickupTime}`
  guardDuplicateSubmission(fingerprint)

  const supabase = createSupabaseServerClient(event)
  const { pickupLocationFull } = getServerEnv(event)

  let insertedOrder: OrderRecord | null = null

  try {
    const { data, error } = await supabase
      .from('orders')
      .insert({
        customer_name: customerName,
        book_id: book.id,
        book_name: book.title,
        pickup_date: pickupDate,
        pickup_time: pickupTime,
        timezone: TASHKENT_TIMEZONE,
        pickup_location: pickupLocationFull,
        status: 'confirmed',
        email_notification_status: 'pending',
      })
      .select('*')
      .single<OrderRecord>()

    if (error) {
      releaseDuplicateGuard(fingerprint)

      // PostgreSQL unique constraint violation (23505) on active (pickup_date, pickup_time) slot
      if (error.code === '23505') {
        throw createError({
          statusCode: 409,
          statusMessage: 'Slot Already Booked',
          message:
            'Kechirasiz, ushbu sana va vaqt allaqachon band qilingan. Iltimos, boshqa vaqtni tanlang.',
        })
      }

      console.error('[POST /api/orders] Supabase insert error:', {
        code: error.code,
        message: error.message,
      })
      throw createError({
        statusCode: 500,
        statusMessage: 'Order Persistence Failed',
        message: 'Buyurtmani saqlashda xatolik yuz berdi. Iltimos, qaytadan urinib ko‘ring.',
      })
    }

    insertedOrder = data
  } catch (err) {
    releaseDuplicateGuard(fingerprint)
    throw err
  }

  if (!insertedOrder) {
    releaseDuplicateGuard(fingerprint)
    throw createError({
      statusCode: 500,
      statusMessage: 'Order Persistence Failed',
      message: 'Buyurtmani saqlab bo‘lmadi.',
    })
  }

  // Dispatch email AFTER the order is safely persisted in PostgreSQL.
  // Email failure NEVER rolls back or deletes the saved order.
  const emailResult = await dispatchOrderEmailNotification(event, supabase, insertedOrder)

  const finalOrder: OrderRecord = {
    ...insertedOrder,
    email_notification_status: emailResult.status,
  }

  setResponseStatus(event, 201)

  return {
    order: toPublicOrderDTO(finalOrder),
  }
})
