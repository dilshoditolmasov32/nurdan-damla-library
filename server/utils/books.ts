export interface ServerBookMeta {
  id: string
  title: string
  subtitle: string
}

/**
 * Authoritative server-side catalog of Nurdan Damla books.
 * Prevents clients from forging arbitrary book IDs or book names in orders.
 */
export const SERVER_BOOKS_CATALOG: readonly ServerBookMeta[] = [
  { id: 'zaynab', title: 'Hazrati Zaynab', subtitle: 'Sabr va vafo timsoli' },
  { id: 'oisha', title: 'Hazrati Oisha', subtitle: 'Ishqning suvrati' },
  { id: 'maryam', title: 'Hazrati Maryam', subtitle: 'Ma’sumiyat durdonasi' },
  { id: 'xadicha', title: 'Hazrati Xadicha', subtitle: 'Ishqqa atalgan umr' },
  { id: 'fotima', title: 'Hazrati Fotima', subtitle: 'Suyuklimiz gul g‘unchasi' },
] as const

const BOOK_MAP = new Map<string, ServerBookMeta>(
  SERVER_BOOKS_CATALOG.map((book) => [book.id, book]),
)

export function findServerBook(bookId: string): ServerBookMeta | null {
  return BOOK_MAP.get(bookId.trim().toLowerCase()) ?? null
}
