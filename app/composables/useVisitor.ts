import { visitorService } from '~/services/visitor.service'
import type { VisitorProfile } from '~/types/booking'

export function useVisitor() {
  const profile = useState<VisitorProfile | null>('visitor:profile', () => null)
  const hydrated = useState<boolean>('visitor:hydrated', () => false)

  const visitorName = computed(() => profile.value?.name ?? '')
  const hasEntered = computed(() => Boolean(profile.value?.name))

  const hydrate = (): VisitorProfile | null => {
    if (!import.meta.client) return null
    if (!hydrated.value) {
      profile.value = visitorService.getProfile()
      hydrated.value = true
    }
    return profile.value
  }

  const saveVisitorName = (name: string): VisitorProfile => {
    const saved = visitorService.saveProfile(name)
    profile.value = saved
    hydrated.value = true
    return saved
  }

  const rememberSelectedBook = (bookId: string | null): void => {
    const updated = visitorService.updateSelectedBook(bookId)
    if (updated) {
      profile.value = updated
    }
  }

  const resetVisitor = (): void => {
    visitorService.clearProfile()
    profile.value = null
  }

  return {
    profile: readonly(profile),
    hydrated: readonly(hydrated),
    visitorName,
    hasEntered,
    hydrate,
    saveVisitorName,
    rememberSelectedBook,
    resetVisitor,
  }
}
