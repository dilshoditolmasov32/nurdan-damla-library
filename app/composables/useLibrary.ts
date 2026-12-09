import { bookService } from '~/services/book.service'
import { bookingService } from '~/services/booking.service'
import type { Book } from '~/types/book'
import type { Booking, BookingResponse, DateAvailability } from '~/types/booking'

export type LibraryStage =
  | 'welcome'
  | 'library'
  | 'book-opening'
  | 'bookmark'
  | 'consent'
  | 'declined'
  | 'booking'
  | 'invitation'

export function useLibrary() {
  const stage = useState<LibraryStage>('library:stage', () => 'welcome')
  const books = useState<Book[]>('library:books', () => [])
  const activeBookIndex = useState<number>('library:activeBookIndex', () => 0)
  const openedBook = useState<Book | null>('library:openedBook', () => null)
  const lastViewedBookId = useState<string | null>('library:lastViewedBookId', () => null)

  const currentBooking = useState<Booking | null>('library:booking', () => null)
  const availability = useState<DateAvailability[]>('library:availability', () => [])
  const isLoading = useState<boolean>('library:isLoading', () => false)
  const errorMessage = useState<string | null>('library:errorMessage', () => null)

  const { visitorName, rememberSelectedBook } = useVisitor()

  const loadBooks = async (): Promise<void> => {
    if (books.value.length > 0) return
    isLoading.value = true
    errorMessage.value = null
    try {
      books.value = await bookService.getAllBooks()
    } catch {
      errorMessage.value = 'Kitoblarni yuklashda xatolik yuz berdi.'
    } finally {
      isLoading.value = false
    }
  }

  const loadExistingBooking = async (): Promise<Booking | null> => {
    try {
      const existing = await bookingService.getCurrentBooking()
      currentBooking.value = existing
      return existing
    } catch {
      return null
    }
  }

  const loadAvailability = async (): Promise<DateAvailability[]> => {
    isLoading.value = true
    errorMessage.value = null
    try {
      const data = await bookingService.getAvailability()
      availability.value = data
      return data
    } catch {
      errorMessage.value = 'Bo‘sh vaqtlarni yuklab bo‘lmadi.'
      return []
    } finally {
      isLoading.value = false
    }
  }

  const goToStage = (next: LibraryStage): void => {
    errorMessage.value = null
    stage.value = next
  }

  const setActiveBookIndex = (index: number): void => {
    if (books.value.length === 0) return
    const len = books.value.length
    activeBookIndex.value = ((index % len) + len) % len
  }

  const openBook = (book: Book): void => {
    const idx = books.value.findIndex((item) => item.id === book.id)
    if (idx >= 0) {
      activeBookIndex.value = idx
    }
    openedBook.value = book
    lastViewedBookId.value = book.id
    rememberSelectedBook(book.id)
    goToStage('book-opening')
  }

  const closeBook = (): void => {
    openedBook.value = null
    goToStage('library')
  }

  const openGoldenBookmark = async (): Promise<void> => {
    await loadAvailability()
    goToStage('booking')
  }

  const submitConsent = async (
    response: Exclude<BookingResponse, null>,
  ): Promise<Booking | null> => {
    isLoading.value = true
    errorMessage.value = null
    try {
      const booking = await bookingService.submitResponse({
        visitorName: visitorName.value || 'Aziz mehmon',
        selectedBookId: lastViewedBookId.value,
        response,
      })
      currentBooking.value = booking
      if (response === 'accepted') {
        await loadAvailability()
        goToStage('booking')
      } else {
        goToStage('declined')
      }
      return booking
    } catch (err) {
      errorMessage.value =
        err instanceof Error ? err.message : 'Javobingizni saqlashda xatolik yuz berdi.'
      return null
    } finally {
      isLoading.value = false
    }
  }

  const confirmPickupBooking = async (
    selectedDate: string,
    selectedTime: string,
  ): Promise<Booking | null> => {
    isLoading.value = true
    errorMessage.value = null
    try {
      const confirmed = await bookingService.confirmBooking({
        visitorName: visitorName.value || 'Aziz mehmon',
        selectedBookId: lastViewedBookId.value,
        selectedDate,
        selectedTime,
      })
      currentBooking.value = confirmed
      goToStage('invitation')
      return confirmed
    } catch (err) {
      errorMessage.value =
        err instanceof Error
          ? err.message
          : 'Band qilishda xatolik yuz berdi. Iltimos, qaytadan urinib ko‘ring.'
      return null
    } finally {
      isLoading.value = false
    }
  }

  return {
    stage: readonly(stage),
    books: readonly(books),
    activeBookIndex: readonly(activeBookIndex),
    openedBook: readonly(openedBook),
    lastViewedBookId: readonly(lastViewedBookId),
    currentBooking: readonly(currentBooking),
    availability: readonly(availability),
    isLoading: readonly(isLoading),
    errorMessage: readonly(errorMessage),
    loadBooks,
    loadExistingBooking,
    loadAvailability,
    goToStage,
    setActiveBookIndex,
    openBook,
    closeBook,
    openGoldenBookmark,
    submitConsent,
    confirmPickupBooking,
  }
}
