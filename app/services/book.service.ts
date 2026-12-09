import { BOOKS_CONFIG } from '~/data/books'
import type { Book } from '~/types/book'

/**
 * Book service abstraction.
 * Reads from centralized `app/data/books.ts` for v1.
 * Can be swapped to query Supabase `books` table without modifying any UI component.
 */
export const bookService = {
  async getAllBooks(): Promise<Book[]> {
    // Return deep-enough clones to avoid accidental UI mutation of config
    return BOOKS_CONFIG.map((book) => ({
      ...book,
      pages: book.pages.map((page) => ({ ...page })),
    })).sort((a, b) => a.order - b.order)
  },

  async getBookById(id: string): Promise<Book | null> {
    const found = BOOKS_CONFIG.find((book) => book.id === id)
    if (!found) return null
    return {
      ...found,
      pages: found.pages.map((page) => ({ ...page })),
    }
  },
}
