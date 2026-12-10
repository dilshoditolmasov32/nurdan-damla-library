import type { H3Event } from 'h3'
import { createError, getRequestIP } from 'h3'

interface RateEntry {
  count: number
  resetAt: number
}

const ipBuckets = new Map<string, RateEntry>()
const recentSubmissions = new Map<string, number>()

const MAX_MAP_SIZE = 2000

function cleanupStaleEntries(now: number): void {
  if (ipBuckets.size > MAX_MAP_SIZE) {
    for (const [key, entry] of ipBuckets.entries()) {
      if (entry.resetAt <= now) ipBuckets.delete(key)
    }
  }
  if (recentSubmissions.size > MAX_MAP_SIZE) {
    for (const [key, expiresAt] of recentSubmissions.entries()) {
      if (expiresAt <= now) recentSubmissions.delete(key)
    }
  }
}

/**
 * Basic sliding-window IP rate limiter to prevent spam floods on order creation.
 */
export function enforceOrderRateLimit(
  event: H3Event,
  maxRequests = 12,
  windowMs = 60_000,
): void {
  const now = Date.now()
  cleanupStaleEntries(now)

  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  const existing = ipBuckets.get(ip)

  if (!existing || existing.resetAt <= now) {
    ipBuckets.set(ip, { count: 1, resetAt: now + windowMs })
    return
  }

  if (existing.count >= maxRequests) {
    throw createError({
      statusCode: 429,
      statusMessage: 'Too Many Requests',
      message: 'Juda ko‘p so‘rov yuborildi. Iltimos, bir daqiqadan so‘ng qayta urinib ko‘ring.',
    })
  }

  existing.count += 1
}

/**
 * Prevents accidental rapid double-click duplicate submissions with identical fingerprint.
 * Hard slot uniqueness is always enforced in PostgreSQL via partial unique index.
 */
export function guardDuplicateSubmission(
  fingerprint: string,
  cooldownMs = 15_000,
): void {
  const now = Date.now()
  cleanupStaleEntries(now)

  const expiresAt = recentSubmissions.get(fingerprint)
  if (expiresAt && expiresAt > now) {
    throw createError({
      statusCode: 409,
      statusMessage: 'Duplicate Submission',
      message: 'Ushbu buyurtma allaqachon yuborilgan. Iltimos, biroz kuting.',
    })
  }

  recentSubmissions.set(fingerprint, now + cooldownMs)
}

export function releaseDuplicateGuard(fingerprint: string): void {
  recentSubmissions.delete(fingerprint)
}
