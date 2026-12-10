import { z } from 'zod'
import { EMAIL_NOTIFICATION_STATUSES, ORDER_STATUSES } from '../types/order'

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/
const TIME_24H_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/

export const createOrderSchema = z.object({
  customerName: z
    .string({ error: 'Ismingizni kiriting.' })
    .trim()
    .min(2, 'Ism kamida 2 ta harfdan iborat bo‘lishi kerak.')
    .max(80, 'Ism 80 ta belgidan oshmasligi kerak.')
    .refine(
      (val) => !/[<>]/.test(val),
      'Ismda ruxsat etilmagan belgilar mavjud.',
    ),
  bookId: z
    .string({ error: 'Kitobni tanlang.' })
    .trim()
    .min(1, 'Kitobni tanlang.')
    .max(64),
  pickupDate: z
    .string({ error: 'Olib ketish sanasini tanlang.' })
    .trim()
    .regex(ISO_DATE_REGEX, 'Sana formati noto‘g‘ri (YYYY-MM-DD).'),
  pickupTime: z
    .string({ error: 'Olib ketish vaqtini tanlang.' })
    .trim()
    .regex(TIME_24H_REGEX, 'Vaqt formati noto‘g‘ri (HH:mm).'),
})

export const availabilityQuerySchema = z.object({
  date: z.string().trim().regex(ISO_DATE_REGEX, 'Sana formati noto‘g‘ri.').optional(),
  from: z.string().trim().regex(ISO_DATE_REGEX, 'Boshlanish sanasi noto‘g‘ri.').optional(),
  to: z.string().trim().regex(ISO_DATE_REGEX, 'Tugash sanasi noto‘g‘ri.').optional(),
})

export const uuidParamSchema = z
  .string()
  .trim()
  .uuid('Buyurtma identifikatori noto‘g‘ri.')

export const adminOrdersQuerySchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  emailStatus: z.enum(EMAIL_NOTIFICATION_STATUSES).optional(),
  date: z.string().trim().regex(ISO_DATE_REGEX).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
})

export const updateAdminOrderSchema = z
  .object({
    status: z.enum(ORDER_STATUSES).optional(),
    resendEmail: z.boolean().optional(),
  })
  .refine((data) => data.status !== undefined || data.resendEmail === true, {
    message: 'Yangilash uchun status yoki resendEmail ko‘rsatilishi shart.',
  })

export type CreateOrderInput = z.infer<typeof createOrderSchema>
export type AvailabilityQueryInput = z.infer<typeof availabilityQuerySchema>
export type AdminOrdersQueryInput = z.infer<typeof adminOrdersQuerySchema>
export type UpdateAdminOrderInput = z.infer<typeof updateAdminOrderSchema>
