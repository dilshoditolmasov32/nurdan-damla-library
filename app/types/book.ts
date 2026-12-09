export interface BookPage {
  heading?: string
  content: string
  footnote?: string
}

export interface Book {
  id: string
  order: number
  title: string
  subtitle?: string
  author?: string
  /**
   * Relative path from /public (e.g. "/images/books/book-1.svg" or "/images/books/book-1.jpg")
   * Replace this path when uploading real book cover images.
   */
  cover: string
  /** Fallback accent palette used for spine/glow styling */
  accentColor: string
  description: string
  /** Short primary message or opening quote */
  message: string
  /** Optional multi-page content for the Book Opening reader */
  pages: readonly BookPage[]
  /** True for Book 1 which has already been delivered */
  delivered: boolean
  deliveredLabel?: string
}
