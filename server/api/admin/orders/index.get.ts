import { createError, getQuery } from 'h3'
import { toAdminOrderDTO, type OrderRecord } from '../../../types/order'
import { requireAdminAuth } from '../../../utils/adminAuth'
import { createSupabaseServerClient } from '../../../utils/supabase'
import { adminOrdersQuerySchema } from '../../../utils/validation'

/**
 * Authenticated admin endpoint — lists orders from Supabase with optional filters & pagination.
 * Requires `Authorization: Bearer <ADMIN_API_SECRET>`.
 */
export default defineEventHandler(async (event) => {
  requireAdminAuth(event)

  const rawQuery = getQuery(event)
  const parsed = adminOrdersQuerySchema.safeParse(rawQuery)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid Query',
      message: parsed.error.issues[0]?.message || 'Filter parametrlari noto‘g‘ri.',
    })
  }

  const { status, emailStatus, date, limit, offset } = parsed.data
  const supabase = createSupabaseServerClient(event)

  let query = supabase
    .from('orders')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (status) {
    query = query.eq('status', status)
  }
  if (emailStatus) {
    query = query.eq('email_notification_status', emailStatus)
  }
  if (date) {
    query = query.eq('pickup_date', date)
  }

  const { data, count, error } = await query.returns<OrderRecord[]>()

  if (error) {
    console.error('[GET /api/admin/orders] Supabase query error:', error.message)
    throw createError({
      statusCode: 500,
      statusMessage: 'Database Query Failed',
      message: 'Buyurtmalar ro‘yxatini yuklashda xatolik yuz berdi.',
    })
  }

  return {
    orders: (data ?? []).map(toAdminOrderDTO),
    total: count ?? 0,
    limit,
    offset,
  }
})
