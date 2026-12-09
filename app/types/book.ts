export interface BookPage {
  heading?: string
  content: string
  footnote?: string
}

export interface BookFact {
  label: string
  value: string
}

export interface BookBiography {
  fullName: string
  epithet: string
  era: string
  facts: readonly BookFact[]
  highlights: readonly string[]
  story: readonly string[]
  legacyQuote: string
}

export interface Book {
  id: string
  order: number
  title: string
  subtitle?: string
  author?: string
  /**
   * Relative path from /public (e.g. "/images/books/zaynab.webp")
   */
  cover: string
  /** Fallback accent palette used for spine/glow styling */
  accentColor: string
  description: string
  /** Short primary message or opening quote */
  message: string
  /** Structured real historical & biographical data shown when the book opens */
  biography: BookBiography
  /** Optional multi-page content for compatibility */
  pages: readonly BookPage[]
  /** True for Book 1 which has already been delivered */
  delivered: boolean
  deliveredLabel?: string
}
