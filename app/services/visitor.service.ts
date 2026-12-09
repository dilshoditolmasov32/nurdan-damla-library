import type { VisitorProfile } from '~/types/booking'

const VISITOR_STORAGE_KEY = 'nurdan_damla_visitor_v1'

/**
 * Visitor service abstraction.
 * Currently persists locally in localStorage + sessionStorage.
 * Ready to sync with a Supabase `visitors` table when configured.
 */
export const visitorService = {
  getProfile(): VisitorProfile | null {
    if (!import.meta.client) return null
    try {
      const raw =
        window.localStorage.getItem(VISITOR_STORAGE_KEY) ||
        window.sessionStorage.getItem(VISITOR_STORAGE_KEY)
      if (!raw) return null
      const parsed = JSON.parse(raw) as Partial<VisitorProfile>
      if (!parsed.name || typeof parsed.name !== 'string') return null
      return {
        name: parsed.name,
        enteredAt: parsed.enteredAt || new Date().toISOString(),
        lastSelectedBookId: parsed.lastSelectedBookId ?? null,
      }
    } catch {
      return null
    }
  },

  saveProfile(name: string, lastSelectedBookId: string | null = null): VisitorProfile {
    const cleanName = name.trim()
    const existing = this.getProfile()
    const profile: VisitorProfile = {
      name: cleanName,
      enteredAt: existing?.enteredAt || new Date().toISOString(),
      lastSelectedBookId: lastSelectedBookId ?? existing?.lastSelectedBookId ?? null,
    }

    if (import.meta.client) {
      try {
        const serialized = JSON.stringify(profile)
        window.localStorage.setItem(VISITOR_STORAGE_KEY, serialized)
        window.sessionStorage.setItem(VISITOR_STORAGE_KEY, serialized)
      } catch {
        // Ignore private browsing storage quota errors
      }
    }

    return profile
  },

  updateSelectedBook(bookId: string | null): VisitorProfile | null {
    const existing = this.getProfile()
    if (!existing) return null
    return this.saveProfile(existing.name, bookId)
  },

  clearProfile(): void {
    if (!import.meta.client) return
    try {
      window.localStorage.removeItem(VISITOR_STORAGE_KEY)
      window.sessionStorage.removeItem(VISITOR_STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
  },
}
