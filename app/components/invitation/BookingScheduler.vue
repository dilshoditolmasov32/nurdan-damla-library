<script setup lang="ts">
import { gsap } from 'gsap'
import { ArrowLeft, ArrowRight, Calendar, CheckCircle2 } from 'lucide-vue-next'
import { toISODateString } from '~/data/availability'
import type { AvailabilitySnapshot } from '~/types/booking'

interface Props {
  availabilitySnapshot?: AvailabilitySnapshot | null
  loading?: boolean
  errorMessage?: string | null
  initialDate?: string | null
  initialTime?: string | null
}

const props = withDefaults(defineProps<Props>(), {
  availabilitySnapshot: null,
  loading: false,
  errorMessage: null,
  initialDate: null,
  initialTime: null,
})

const emit = defineEmits<{
  confirm: [payload: { date: string; time: string }]
  back: []
}>()

const getDefaultDate = () => {
  if (props.initialDate) return props.initialDate
  return props.availabilitySnapshot?.today || toISODateString(new Date())
}

const getDefaultTime = () => {
  if (props.initialTime) return props.initialTime
  const now = new Date()
  if (now.getHours() < 23) {
    return `${String(now.getHours() + 1).padStart(2, '0')}:00`
  }
  return now.getMinutes() < 45 ? '23:45' : '23:59'
}

const selectedDate = ref<string | null>(getDefaultDate())
const selectedTime = ref<string | null>(getDefaultTime())
const wrapperRef = ref<HTMLElement | null>(null)

const bookedTimesForSelectedDate = computed<readonly string[]>(() => {
  if (!selectedDate.value || !props.availabilitySnapshot) return []
  return props.availabilitySnapshot.bookedSlotsByDate[selectedDate.value] ?? []
})

const isSlotBooked = computed(() => {
  if (!selectedTime.value) return false
  return bookedTimesForSelectedDate.value.includes(selectedTime.value)
})

const isSlotInPastToday = computed(() => {
  const snap = props.availabilitySnapshot
  if (!snap || !selectedDate.value || !selectedTime.value) return false
  if (selectedDate.value < snap.today) return true
  if (selectedDate.value === snap.today && selectedTime.value <= snap.currentTime) {
    return true
  }
  return false
})

const inlineConflictMessage = computed<string | null>(() => {
  if (isSlotBooked.value) {
    return 'Ushbu sana va vaqt allaqachon band qilingan. Iltimos, boshqa vaqtni tanlang.'
  }
  if (isSlotInPastToday.value) {
    return 'Tanlangan vaqt o‘tib ketgan. Iltimos, hozirgi vaqtdan keyingi vaqtni tanlang.'
  }
  return null
})

const displayError = computed(() => inlineConflictMessage.value || props.errorMessage)

const canConfirm = computed(() =>
  Boolean(
    selectedDate.value &&
      selectedTime.value &&
      !isSlotBooked.value &&
      !isSlotInPastToday.value,
  ),
)

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !wrapperRef.value) return
  gsap.fromTo(
    wrapperRef.value,
    { y: 20, opacity: 0, scale: 0.97 },
    { y: 0, opacity: 1, scale: 1, duration: 0.65, ease: 'power3.out', clearProps: 'transform,opacity' },
  )
})

const handleConfirm = () => {
  if (!selectedDate.value || !selectedTime.value) return
  emit('confirm', {
    date: selectedDate.value,
    time: selectedTime.value,
  })
}
</script>

<template>
  <section
    aria-label="Sana va vaqtni tanlash"
    class="relative z-30 flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#060E1C] px-4 py-7 text-white sm:px-6 md:py-12 lg:px-10"
  >
    <!-- =====================================================================
         AMBIENT MIDNIGHT LANTERN, MOONLIT MOSQUE ARCH & MAHOGANY DESK SCENE
         ===================================================================== -->
    <div class="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      <!-- Midnight sapphire sky backdrop -->
      <div
        class="absolute inset-0 bg-[radial-gradient(ellipse_78%_68%_at_50%_28%,rgba(22,48,92,0.56)_0%,rgba(9,20,38,0.92)_54%,rgba(4,9,18,1)_100%)]"
      />

      <!-- Polished Mahogany Table Surface along Bottom -->
      <div
        class="absolute inset-x-0 bottom-0 h-[27%] bg-[linear-gradient(180deg,rgba(6,14,28,0)_0%,rgba(26,13,7,0.74)_36%,rgba(38,19,9,0.95)_72%,rgba(14,7,4,0.99)_100%)]"
      />
      <!-- Warm Golden Table Glow beneath Card -->
      <div
        class="absolute bottom-[-24px] left-1/2 h-[140px] w-[420px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(245,180,76,0.34)_0%,rgba(180,96,28,0.12)_52%,transparent_76%)] blur-2xl sm:w-[700px]"
      />

      <!-- DESKTOP RIGHT: Moonlit Mosque Arch Window -->
      <div
        class="hidden lg:block absolute top-[2%] right-[1.5%] h-[70%] w-[20%] max-w-[265px] overflow-hidden rounded-t-[135px] border border-[#E5B870]/42 bg-gradient-to-b from-[#081A42] via-[#12306E] to-[#3B3068] shadow-[inset_0_0_32px_rgba(4,9,20,0.85),0_0_38px_rgba(24,62,132,0.35)]"
      >
        <div
          class="absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#E89B54]/45 via-[#7A4A7C]/35 to-transparent"
        />
        <svg class="relative h-full w-full" viewBox="0 0 220 420" fill="none" preserveAspectRatio="xMidYMax slice">
          <circle cx="48" cy="68" r="1.4" fill="#FFF2CC" fill-opacity="0.75" />
          <circle cx="172" cy="96" r="1.2" fill="#FFF2CC" fill-opacity="0.65" />
          <circle cx="154" cy="54" r="1.5" fill="#FFF2CC" fill-opacity="0.7" />
          <path
            d="M126 74 C108 77, 97 93, 100 111 C103 128, 120 139, 138 135 C124 134, 113 123, 112 108 C111 94, 117 81, 126 74 Z"
            fill="#FFF7DC"
          />
          <g fill="#0A1733" fill-opacity="0.88">
            <rect x="34" y="218" width="9" height="150" />
            <path d="M38.5 196 L45 220 H32 Z" />
            <rect x="174" y="226" width="8" height="142" />
            <path d="M178 206 L184 228 H172 Z" />
            <path d="M62 310 C62 262, 154 262, 154 310 Z" />
            <rect x="106" y="248" width="3" height="18" />
            <path d="M40 326 C40 298, 84 298, 84 326 Z" />
            <path d="M132 326 C132 298, 176 298, 176 326 Z" />
            <rect x="18" y="310" width="184" height="110" />
          </g>
          <g fill="#F8C876" fill-opacity="0.62">
            <rect x="82" y="330" width="5" height="9" rx="2.5" />
            <rect x="96" y="330" width="5" height="9" rx="2.5" />
            <rect x="110" y="330" width="5" height="9" rx="2.5" />
            <rect x="124" y="330" width="5" height="9" rx="2.5" />
          </g>
        </svg>
        <div class="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#08101E] to-transparent" />
      </div>

      <!-- DESKTOP LEFT: Warm Glowing Islamic Lantern on Wooden Table -->
      <div
        class="hidden lg:block absolute bottom-[16%] left-[5%] z-0 w-[96px] opacity-92"
      >
        <div
          class="animate-lantern-glow absolute top-[45%] left-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFA93A]/45 blur-2xl"
        />
        <svg class="relative h-auto w-full drop-shadow-[0_12px_20px_rgba(0,0,0,0.85)]" viewBox="0 0 110 180" fill="none">
          <defs>
            <radialGradient id="book-lantern-core" cx="50%" cy="52%" r="52%">
              <stop offset="0%" stop-color="#FFFDF0" />
              <stop offset="42%" stop-color="#FFD478" />
              <stop offset="78%" stop-color="#E88D25" />
              <stop offset="100%" stop-color="#783A0B" />
            </radialGradient>
          </defs>
          <circle cx="55" cy="16" r="9" stroke="#E5B25D" stroke-width="3" />
          <path d="M36 44 C38 26, 72 26, 74 44 Z" fill="#8B561B" stroke="#F4C776" stroke-width="1.6" />
          <path d="M24 54 L36 44 H74 L86 54 Z" fill="#6D4012" stroke="#F4C776" stroke-width="1.5" />
          <rect x="26" y="54" width="58" height="92" rx="4" fill="url(#book-lantern-core)" stroke="#F5CA7A" stroke-width="2" />
          <path d="M45 54 V146 M65 54 V146 M26 84 H84 M26 116 H84" stroke="#7A4412" stroke-width="1.8" stroke-opacity="0.72" />
          <path d="M20 146 H90 L84 162 H26 Z" fill="#5E350E" stroke="#EAB866" stroke-width="1.5" />
          <rect x="16" y="162" width="78" height="8" rx="3" fill="#3C2008" stroke="#D9A04C" stroke-width="1.2" />
        </svg>
      </div>

      <!-- Delicate Pink Rose Petals on Table -->
      <svg
        class="absolute bottom-5 left-[18%] h-6 w-9 opacity-85"
        viewBox="0 0 42 26"
        fill="none"
      >
        <path d="M4 16 C10 4, 28 3, 38 12 C32 22, 16 24, 4 16 Z" fill="#E6527E" fill-opacity="0.88" />
      </svg>
      <svg
        class="absolute bottom-6 right-[16%] h-6 w-10 rotate-12 opacity-85"
        viewBox="0 0 42 26"
        fill="none"
      >
        <path d="M4 14 C12 3, 30 4, 39 14 C31 23, 14 23, 4 14 Z" fill="#E04976" fill-opacity="0.88" />
      </svg>
    </div>

    <!-- =====================================================================
         BOOKING CONTAINER (Borderless on Mobile, Ornate Ogee Frame on Desktop)
         ===================================================================== -->
    <div ref="wrapperRef" class="relative z-10 mx-auto w-full max-w-[440px] md:mt-6 md:max-w-[820px]">
      <!-- DESKTOP ONLY: Top Pointed Islamic Ogee Crest Arch -->
      <div class="hidden md:flex relative z-20 mx-auto -mb-[1px] w-[270px] flex-col items-center">
        <svg
          class="block h-[62px] w-full"
          viewBox="0 0 280 64"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M2 64 C48 62, 82 40, 114 24 C126 18, 134 10, 140 2 C146 10, 154 18, 166 24 C198 40, 232 62, 278 64 Z"
            fill="#0C192F"
          />
          <path
            d="M2 63 C48 61, 82 39, 114 23 C126 17, 134 10, 140 2 C146 10, 154 17, 166 23 C198 39, 232 61, 278 63"
            stroke="#E8BE76"
            stroke-width="1.5"
          />
        </svg>

        <!-- Calendar Emblem & Label inside Desktop Crest -->
        <div class="pointer-events-none absolute inset-x-0 bottom-0.5 flex flex-col items-center">
          <Calendar class="h-5 w-5 text-[#F4D08B]" aria-hidden="true" />
          <p class="mt-1 text-[10.5px] font-semibold tracking-[0.2em] text-[#F2CA82] uppercase">
            Olib ketish vaqti
          </p>
        </div>
      </div>

      <!-- Main Card (Borderless transparent on mobile, ornate framed midnight card on md+) -->
      <div
        class="relative px-0 py-1 md:rounded-[28px] md:border md:border-[#E6BE78]/65 md:bg-gradient-to-b md:from-[#0C192F]/96 md:via-[#081224]/97 md:to-[#060E1C]/98 md:px-8 md:pt-6 md:pb-8 md:shadow-[0_28px_72px_rgba(0,0,0,0.85),0_0_46px_rgba(232,184,104,0.16)] md:backdrop-blur-md lg:px-10"
      >
        <!-- Desktop: Mask top border cleanly under the ogee crest -->
        <div
          class="hidden md:block pointer-events-none absolute -top-px left-1/2 h-[3px] w-[264px] -translate-x-1/2 bg-[#0C192F]"
          aria-hidden="true"
        />

        <!-- Desktop: Delicate Golden Corner Filigree Scrolls (4 corners) -->
        <svg class="hidden md:block pointer-events-none absolute top-2 left-2 h-11 w-11 text-[#E5BC76]/50" viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <path d="M4 28 C4 12, 12 4, 28 4 M9 20 C11 12, 15 9, 24 8" stroke="currentColor" stroke-width="1.15" />
          <circle cx="11" cy="11" r="1.6" fill="currentColor" />
        </svg>
        <svg class="hidden md:block pointer-events-none absolute top-2 right-2 h-11 w-11 -scale-x-100 text-[#E5BC76]/50" viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <path d="M4 28 C4 12, 12 4, 28 4 M9 20 C11 12, 15 9, 24 8" stroke="currentColor" stroke-width="1.15" />
          <circle cx="11" cy="11" r="1.6" fill="currentColor" />
        </svg>
        <svg class="hidden md:block pointer-events-none absolute bottom-2 left-2 h-11 w-11 -scale-y-100 text-[#E5BC76]/50" viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <path d="M4 28 C4 12, 12 4, 28 4 M9 20 C11 12, 15 9, 24 8" stroke="currentColor" stroke-width="1.15" />
          <circle cx="11" cy="11" r="1.6" fill="currentColor" />
        </svg>
        <svg class="hidden md:block pointer-events-none absolute right-2 bottom-2 h-11 w-11 -scale-x-100 -scale-y-100 text-[#E5BC76]/50" viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <path d="M4 28 C4 12, 12 4, 28 4 M9 20 C11 12, 15 9, 24 8" stroke="currentColor" stroke-width="1.15" />
          <circle cx="11" cy="11" r="1.6" fill="currentColor" />
        </svg>

        <!-- Heading + Ornate Divider -->
        <header class="relative z-10 text-center">
          <!-- Mobile Clean Top Label (no outer "uycha" border!) -->
          <div class="mb-2 flex flex-col items-center md:hidden">
            <Calendar class="h-5 w-5 text-[#F4D08B]" aria-hidden="true" />
            <p class="mt-1 text-[10.5px] font-semibold tracking-[0.22em] text-[#F2CA82] uppercase">
              Olib ketish vaqti
            </p>
          </div>

          <h1 class="font-editorial text-[26px] leading-[1.16] font-semibold text-white sm:text-[32px] lg:text-[35px]">
            Buyurtmangizni qachon
            <br />
            olib ketmoqchisiz?
          </h1>

          <div
            class="mx-auto mt-3.5 mb-6 flex w-full max-w-[230px] items-center justify-center sm:max-w-[280px]"
            aria-hidden="true"
          >
            <svg class="h-[14px] w-full" viewBox="0 0 260 14" fill="none">
              <defs>
                <linearGradient id="sched-div-l" x1="0" y1="7" x2="108" y2="7" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stop-color="#E5B870" stop-opacity="0" />
                  <stop offset="100%" stop-color="#FCE2AE" stop-opacity="1" />
                </linearGradient>
                <linearGradient id="sched-div-r" x1="152" y1="7" x2="260" y2="7" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stop-color="#FCE2AE" stop-opacity="1" />
                  <stop offset="100%" stop-color="#E5B870" stop-opacity="0" />
                </linearGradient>
              </defs>
              <line x1="6" y1="7" x2="108" y2="7" stroke="url(#sched-div-l)" stroke-width="1.1" />
              <line x1="152" y1="7" x2="254" y2="7" stroke="url(#sched-div-r)" stroke-width="1.1" />
              <circle cx="115" cy="7" r="1.5" fill="#F0C67F" />
              <circle cx="145" cy="7" r="1.5" fill="#F0C67F" />
              <path d="M122 7 L130 2 L138 7 L130 12 Z" fill="#F8D99B" />
            </svg>
          </div>
        </header>

        <!-- TWO-COLUMN SIDE-BY-SIDE PICKERS ON DESKTOP, STACKED ON MOBILE -->
        <div class="relative z-10 grid grid-cols-1 gap-6 md:grid-cols-2 md:items-stretch lg:gap-8">
          <InvitationDatePicker v-model="selectedDate" />
          <InvitationTimeSlotPicker v-model="selectedTime" />
        </div>

        <!-- Validation / Conflict Error -->
        <p
          v-if="displayError"
          role="alert"
          class="relative z-10 mx-auto mt-5 max-w-[460px] rounded-xl border border-[#F08A6C]/50 bg-[#3B1814]/80 px-4 py-2.5 text-center text-xs text-[#FFD8CC]"
        >
          {{ displayError }}
        </p>

        <!-- Primary Glowing Golden Pill CTA ("Davom ettirish →") -->
        <div class="relative z-10 mt-7 flex justify-center">
          <button
            type="button"
            :disabled="!canConfirm || loading"
            :aria-busy="loading"
            class="welcome-gold-cta welcome-cta-sheen relative inline-flex h-[54px] w-full max-w-[300px] items-center justify-center gap-2.5 overflow-hidden rounded-full px-7 text-[16px] font-semibold tracking-[0.01em] text-white transition-all duration-300 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-45 cursor-pointer sm:h-[56px] sm:max-w-[310px]"
            @click="handleConfirm"
          >
            <CheckCircle2 class="h-5 w-5 shrink-0 text-white" aria-hidden="true" />
            <span class="drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]">
              {{ loading ? 'Tasdiqlanmoqda...' : 'Davom ettirish' }}
            </span>
            <ArrowRight class="h-4.5 w-4.5 shrink-0 text-white" aria-hidden="true" />
          </button>
        </div>

        <!-- Desktop: Bottom Center Pointed Golden Finial Crest -->
        <div
          class="hidden md:block pointer-events-none absolute -bottom-[15px] left-1/2 -translate-x-1/2"
          aria-hidden="true"
        >
          <svg class="h-[16px] w-[72px]" viewBox="0 0 72 16" fill="none">
            <path d="M4 1 C20 2, 30 7, 36 14 C42 7, 52 2, 68 1 Z" fill="#060E1C" />
            <path d="M4 1 C20 2, 30 7, 36 14 C42 7, 52 2, 68 1" stroke="#E8BE76" stroke-width="1.35" />
          </svg>
        </div>
      </div>

      <!-- Clean Subtle Return Link Below -->
      <div class="mt-4 flex justify-center md:mt-6">
        <button
          type="button"
          class="inline-flex min-h-[44px] items-center gap-1.5 px-4 text-xs font-medium text-[#D6C2A0]/85 transition-colors hover:text-[#FFF3D8] cursor-pointer"
          @click="$emit('back')"
        >
          <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kutubxonaga qaytish</span>
        </button>
      </div>
    </div>
  </section>
</template>
