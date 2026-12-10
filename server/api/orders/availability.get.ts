import { createError, getQuery } from 'h3'
import { createSupabaseServerClient } from '../../utils/supabase'
import {
  TASHKENT_TIMEZONE,
  addDaysToIsoDate,
  getTashkentNow,
  isValidCalendarDate,
} from '../../utils/timezone'
import { availabilityQuerySchema } from '../../utils/validation'

interface BookedSlotRow {
  pickup_date: string
  pickup_time: string
}

/**
 * Public availability endpoint.
 * Returns ONLY booked time slots (date + HH:mm) for active orders — ZERO customer PII.
 */
export default defineEventHandler(async (event) => {
  const rawQuery = getQuery(event)
  const parsed = availabilityQuerySchema.safeParse(rawQuery)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid Query',
      message: parsed.error.issues[0]?.message || 'Sana parametrlari noto‘g‘ri.',
    })
  }

  const now = getTashkentNow()
  const { date, from, to } = parsed.data

  let rangeStart = now.date
  let rangeEnd = addDaysToIsoDate(now.date, 60)

  if (date) {
    if (!isValidCalendarDate(date)) {
      throw createError({ statusCode: 400, message: 'Tanlangan sana noto‘g‘ri.' })
    }
    rangeStart = date < now.date ? now.date : date
    rangeEnd = date < now.date ? now.date : date
  } else {
    if (from && isValidCalendarDate(from) && from >= now.date) {
      rangeStart = from
    }
    if (to && isValidCalendarDate(to) && to >= rangeStart) {
      const maxRangeEnd = addDaysToIsoDate(rangeStart, 180)
      rangeEnd = to > maxRangeEnd ? maxRangeEnd : to
    }
  }

  const supabase = createSupabaseServerClient(event)

  const { data, error } = await supabase
    .from('orders')
    .select('pickup_date, pickup_time')
    .in('status', ['pending', 'confirmed'])
    .gte('pickup_date', rangeStart)
    .lte('pickup_date', rangeEnd)
    .order('pickup_date', { ascending: true })
    .order('pickup_time', { ascending: true })
    .returns<BookedSlotRow[]>()

  if (error) {
    console.error('[GET /api/orders/availability] Supabase query error:', error.message)
    throw createError({
      statusCode: 500,
      statusMessage: 'Availability Query Failed',
      message: 'Bo‘sh vaqtlarni yuklashda xatolik yuz berdi.',
    })
  }

  const bookedSlotsByDate: Record<string, string[]> = {}
  for (const row of data ?? []) {
    const bucket = bookedSlotsByDate[row.pickup_date] ?? []
    if (!bucket.includes(row.pickup_time)) {
      bucket.push(row.pickup_time)
    }
    bookedSlotsByDate[row.pickup_date] = bucket
  }

  return {
    timezone: TASHKENT_TIMEZONE,
    today: now.date,
    currentTime: now.time,
    rangeStart,
    rangeEnd,
    bookedSlotsByDate,
  }
})
