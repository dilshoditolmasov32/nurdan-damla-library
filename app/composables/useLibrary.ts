import { bookService } from '~/services/book.service'
import { bookingService } from '~/services/booking.service'
import type { Book } from '~/types/book'
import type { AvailabilitySnapshot, Booking } from '~/types/booking'

export type LibraryStage =
  | 'welcome'
  | 'library'
  | 'book-opening'
  | 'booking'
  | 'invitation'

export function useLibrary() {
  const stage = useState<LibraryStage>('library:stage', () => 'welcome')
  const books = useState<Book[]>('library:books', () => [])
  const activeBookIndex = useState<number>('library:activeBookIndex', () => 0)
  const openedBook = useState<Book | null>('library:openedBook', () => null)
  const lastViewedBookId = useState<string | null>('library:lastViewedBookId', () => null)

  const currentBooking = useState<Booking | null>('library:booking', () => null)
  const availabilitySnapshot = useState<AvailabilitySnapshot | null>(
    'library:availabilitySnapshot',
    () => null,
  )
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

  const loadAvailability = async (): Promise<AvailabilitySnapshot | null> => {
    isLoading.value = true
    errorMessage.value = null
    try {
      const snapshot = await bookingService.getAvailabilitySnapshot()
      availabilitySnapshot.value = snapshot
      return snapshot
    } catch (err) {
      // Allow user to still view the booking screen; server will re-verify on submit
      errorMessage.value =
        err instanceof Error ? err.message : 'Bo‘sh vaqtlarni yuklab bo‘lmadi.'
      return null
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
    goToStage('booking')
    await loadAvailability()
  }

  const resolveSelectedBookId = (): string => {
    return (
      openedBook.value?.id ||
      lastViewedBookId.value ||
      books.value[activeBookIndex.value]?.id ||
      books.value[0]?.id ||
      'zaynab'
    )
  }

  const confirmPickupBooking = async (
    selectedDate: string,
    selectedTime: string,
  ): Promise<Booking | null> => {
    isLoading.value = true
    errorMessage.value = null
    try {
      const confirmed = await bookingService.createOrder({
        customerName: visitorName.value.trim() || 'Aziz mehmon',
        bookId: resolveSelectedBookId(),
        pickupDate: selectedDate,
        pickupTime: selectedTime,
      })
      currentBooking.value = confirmed
      goToStage('invitation')
      return confirmed
    } catch (err) {
      errorMessage.value =
        err instanceof Error
          ? err.message
          : 'Band qilishda xatolik yuz berdi. Iltimos, qaytadan urinib ko‘ring.'
      // Refresh real-time booked slots in case a 409 slot conflict just occurred
      void bookingService
        .getAvailabilitySnapshot()
        .then((snap) => {
          availabilitySnapshot.value = snap
        })
        .catch(() => {})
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
    availabilitySnapshot: readonly(availabilitySnapshot),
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
    confirmPickupBooking,
  }
}
