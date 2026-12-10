import { createError, getRouterParam, readBody } from 'h3'
import { toAdminOrderDTO, type OrderRecord } from '../../../types/order'
import { requireAdminAuth } from '../../../utils/adminAuth'
import { dispatchOrderEmailNotification } from '../../../utils/email'
import { createSupabaseServerClient } from '../../../utils/supabase'
import { updateAdminOrderSchema, uuidParamSchema } from '../../../utils/validation'

/**
 * Authenticated admin endpoint — updates an order's status and/or retries its notification email.
 * Requires `Authorization: Bearer <ADMIN_API_SECRET>`.
 */
export default defineEventHandler(async (event) => {
  requireAdminAuth(event)

  const rawId = getRouterParam(event, 'id') ?? ''
  const parsedId = uuidParamSchema.safeParse(rawId)
  if (!parsedId.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid Order ID',
      message: parsedId.error.issues[0]?.message || 'Buyurtma ID noto‘g‘ri.',
    })
  }

  const rawBody = await readBody<unknown>(event)
  const parsedBody = updateAdminOrderSchema.safeParse(rawBody)
  if (!parsedBody.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Validation Error',
      message: parsedBody.error.issues[0]?.message || 'So‘rov ma’lumotlari noto‘g‘ri.',
    })
  }

  const orderId = parsedId.data
  const { status, resendEmail } = parsedBody.data
  const supabase = createSupabaseServerClient(event)

  // Fetch current order first to guarantee 404 on unknown ID
  const { data: existingOrder, error: fetchError } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .maybeSingle<OrderRecord>()

  if (fetchError) {
    console.error('[PATCH /api/admin/orders/:id] Fetch error:', fetchError.message)
    throw createError({
      statusCode: 500,
      statusMessage: 'Database Query Failed',
      message: 'Buyurtmani tekshirishda xatolik yuz berdi.',
    })
  }

  if (!existingOrder) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Order Not Found',
      message: 'Buyurtma topilmadi.',
    })
  }

  let updatedOrder: OrderRecord = existingOrder

  if (status && status !== existingOrder.status) {
    const { data, error: updateError } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId)
      .select('*')
      .single<OrderRecord>()

    if (updateError) {
      if (updateError.code === '23505') {
        throw createError({
          statusCode: 409,
          statusMessage: 'Slot Conflict',
          message:
            'Ushbu sana va vaqt boshqa faol buyurtma tomonidan band qilingan.',
        })
      }

      console.error('[PATCH /api/admin/orders/:id] Update error:', updateError.message)
      throw createError({
        statusCode: 500,
        statusMessage: 'Database Update Failed',
        message: 'Buyurtma holatini yangilashda xatolik yuz berdi.',
      })
    }

    updatedOrder = data
  }

  let emailResult: Awaited<ReturnType<typeof dispatchOrderEmailNotification>> | null = null

  if (resendEmail) {
    emailResult = await dispatchOrderEmailNotification(event, supabase, updatedOrder)

    const { data: refreshed } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .maybeSingle<OrderRecord>()

    if (refreshed) {
      updatedOrder = refreshed
    }
  }

  return {
    order: toAdminOrderDTO(updatedOrder),
    ...(emailResult ? { emailNotification: emailResult } : {}),
  }
})
