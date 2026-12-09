<script setup lang="ts">
import type { PickupLocationConfig } from '~/types/booking'

const runtimeConfig = useRuntimeConfig()

const { visitorName, hydrate, saveVisitorName } = useVisitor()
const { tryAutoStart, startAfterInteraction } = useBackgroundMusic()
const {
  stage,
  books,
  activeBookIndex,
  openedBook,
  currentBooking,
  availability,
  isLoading,
  errorMessage,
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
} = useLibrary()

const isInitializing = ref(true)
const isDataReady = ref(false)
const savedNameForWelcome = ref('')

const pickupLocation = computed<PickupLocationConfig>(() => ({
  name: String(runtimeConfig.public.pickupLocationName),
  address: String(runtimeConfig.public.pickupAddress),
  mapUrl: String(runtimeConfig.public.pickupMapUrl),
  lat: String(runtimeConfig.public.pickupLat),
  lng: String(runtimeConfig.public.pickupLng),
  note: String(runtimeConfig.public.pickupNote),
}))

onMounted(async () => {
  const existingProfile = hydrate()
  if (existingProfile?.name) {
    savedNameForWelcome.value = existingProfile.name
  }

  await Promise.all([loadBooks(), loadExistingBooking()])
  isDataReady.value = true

  // Try starting music automatically if browser allows; fallback unlocks on first tap
  tryAutoStart()
})

const handleOpenFromLoader = () => {
  startAfterInteraction()
  isInitializing.value = false
}

const handleStartAudio = () => {
  startAfterInteraction()
}

const handleEnterLibrary = (name: string) => {
  saveVisitorName(name)
  goToStage('library')
}

const handleContinueFromBookmark = () => {
  goToStage('consent')
}

const handleAcceptGift = async () => {
  await submitConsent('accepted')
}

const handleDeclineGift = async () => {
  await submitConsent('declined')
}

const handleConfirmBooking = async (payload: { date: string; time: string }) => {
  await confirmPickupBooking(payload.date, payload.time)
}

const handleReschedule = async () => {
  await loadAvailability()
  goToStage('booking')
}
</script>

<template>
  <div class="relative min-h-[100dvh] w-full overflow-x-hidden">
    <UiLoadingScreen
      :visible="isInitializing"
      :ready="isDataReady"
      @open="handleOpenFromLoader"
    />

    <Transition
      mode="out-in"
      enter-active-class="transition-all duration-500 ease-out"
      leave-active-class="transition-all duration-350 ease-in"
      enter-from-class="opacity-0"
      leave-to-class="opacity-0"
    >
      <!-- SCREEN 1: WELCOME / NAME INPUT -->
      <LibraryWelcomeScreen
        v-if="stage === 'welcome'"
        key="welcome"
        :initial-name="savedNameForWelcome"
        @start-audio="handleStartAudio"
        @enter="handleEnterLibrary"
      />

      <!-- SCREEN 2: MAGICAL LIBRARY -->
      <LibraryScene
        v-else-if="stage === 'library'"
        key="library"
        :visitor-name="visitorName"
        :books="books"
        :active-index="activeBookIndex"
        :current-booking="currentBooking"
        @update:active-index="setActiveBookIndex"
        @open-book="openBook"
        @open-bookmark="openGoldenBookmark"
        @view-invitation="goToStage('invitation')"
      />

      <!-- SCREEN 3: BOOK OPENING EXPERIENCE -->
      <LibraryBookOpening
        v-else-if="stage === 'book-opening' && openedBook"
        key="book-opening"
        :book="openedBook"
        :visitor-name="visitorName"
        @back="closeBook"
        @open-bookmark="openGoldenBookmark"
      />

      <!-- SCREEN 4: SECRET GOLDEN BOOKMARK -->
      <InvitationGoldenBookmark
        v-else-if="stage === 'bookmark'"
        key="bookmark"
        @continue="handleContinueFromBookmark"
        @back="goToStage('library')"
      />

      <!-- SCREEN 5: CONSENT / RESPONSE (Ask or Declined) -->
      <InvitationConsentScreen
        v-else-if="stage === 'consent' || stage === 'declined'"
        :key="stage"
        :mode="stage === 'declined' ? 'declined' : 'ask'"
        :visitor-name="visitorName"
        :loading="isLoading"
        :error-message="errorMessage"
        @accept="handleAcceptGift"
        @decline="handleDeclineGift"
        @reconsider="goToStage('consent')"
        @back-to-library="goToStage('library')"
      />

      <!-- SCREEN 6: DATE AND TIME SELECTION -->
      <InvitationBookingScheduler
        v-else-if="stage === 'booking'"
        key="booking"
        :availability="availability"
        :loading="isLoading"
        :error-message="errorMessage"
        :initial-date="currentBooking?.selectedDate ?? null"
        :initial-time="currentBooking?.selectedTime ?? null"
        @confirm="handleConfirmBooking"
        @back="goToStage('consent')"
      />

      <!-- SCREEN 7: FINAL GOLDEN INVITATION -->
      <InvitationFinalInvitation
        v-else-if="stage === 'invitation' && currentBooking"
        key="invitation"
        :booking="currentBooking"
        :location="pickupLocation"
        @back-to-library="goToStage('library')"
        @reschedule="handleReschedule"
      />
    </Transition>
  </div>
</template>
