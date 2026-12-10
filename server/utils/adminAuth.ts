import type { H3Event } from 'h3'
import { createError, getHeader } from 'h3'
import { getServerEnv } from './env'

/**
 * Constant-time UTF-8 string comparison using Web Standard TextEncoder
 * (works identically on Node.js and Edge runtimes without leaking timing information).
 */
function safeCompareStrings(a: string, b: string): boolean {
  const encoder = new TextEncoder()
  const bytesA = encoder.encode(a)
  const bytesB = encoder.encode(b)
  if (bytesA.length !== bytesB.length) return false

  let diff = 0
  for (let i = 0; i < bytesA.length; i += 1) {
    diff |= (bytesA[i] ?? 0) ^ (bytesB[i] ?? 0)
  }
  return diff === 0
}

/**
 * Protects all `/api/admin/**` routes with a server-side Bearer token.
 * Uses constant-time comparison to prevent timing attacks.
 */
export function requireAdminAuth(event: H3Event): void {
  const { adminApiSecret } = getServerEnv(event)

  if (!adminApiSecret || adminApiSecret.length < 16) {
    console.error('[adminAuth] ADMIN_API_SECRET is missing or shorter than 16 characters.')
    throw createError({
      statusCode: 503,
      statusMessage: 'Admin authentication not configured',
      message: 'Admin autentifikatsiyasi serverda sozlanmagan.',
    })
  }

  const authHeader = getHeader(event, 'authorization') ?? ''
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim())

  if (!match?.[1] || !safeCompareStrings(match[1].trim(), adminApiSecret)) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
      message: 'Ruxsat etilmagan so‘rov. Yaroqli admin tokeni talab qilinadi.',
    })
  }
}
