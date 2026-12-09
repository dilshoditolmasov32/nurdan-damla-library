<script setup lang="ts">
import { gsap } from 'gsap'
import { ArrowLeft, CheckCircle2, Sparkles } from 'lucide-vue-next'
import { formatUzbekDate, toISODateString } from '~/data/availability'
import type { DateAvailability } from '~/types/booking'

interface Props {
  availability?: readonly DateAvailability[]
  loading?: boolean
  errorMessage?: string | null
  initialDate?: string | null
  initialTime?: string | null
}

const props = withDefaults(defineProps<Props>(), {
  availability: () => [],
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
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  return toISODateString(tomorrow)
}

const selectedDate = ref<string | null>(getDefaultDate())
const selectedTime = ref<string | null>(props.initialTime || '14:00')
const wrapperRef = ref<HTMLElement | null>(null)

const formattedSelectedDate = computed(() => {
  if (!selectedDate.value) return ''
  const parts = selectedDate.value.split('-').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) return selectedDate.value
  const [year, month, day] = parts as [number, number, number]
  return formatUzbekDate(new Date(year, month - 1, day))
})

const canConfirm = computed(() => Boolean(selectedDate.value && selectedTime.value))

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !wrapperRef.value) return
  gsap.fromTo(
    wrapperRef.value,
    { y: 18, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' },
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
    class="relative z-30 flex min-h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#060E1C] px-4 py-10 text-white sm:px-6"
  >
    <!-- Cohesive Midnight & Warm Golden Lantern Backdrop -->
    <div class="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div
        class="absolute inset-0 bg-[radial-gradient(ellipse_78%_68%_at_50%_26%,rgba(22,48,92,0.56)_0%,rgba(9,20,38,0.92)_54%,rgba(4,9,18,1)_100%)]"
      />
      <div
        class="absolute top-[42%] left-1/2 h-[360px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E8A348]/16 blur-[110px]"
      />
      <div
        class="absolute inset-x-0 bottom-0 h-[26%] bg-[linear-gradient(180deg,rgba(6,14,28,0)_0%,rgba(26,13,7,0.72)_45%,rgba(14,7,4,0.98)_100%)]"
      />
    </div>

    <div
      ref="wrapperRef"
      class="relative z-10 mx-auto w-full max-w-[460px] rounded-3xl border border-[#E5BC7C]/40 bg-gradient-to-b from-[#0E1D34]/95 to-[#081222]/96 px-5 py-7 shadow-[0_28px_70px_rgba(0,0,0,0.82),0_0_42px_rgba(232,184,104,0.14)] backdrop-blur-md sm:px-7 sm:py-8"
    >
      <!-- Header -->
      <header class="text-center">
        <p class="text-[11px] font-semibold tracking-[0.22em] text-[#ECC47E] uppercase">
          Olib ketish vaqti
        </p>
        <h1 class="mt-2 font-editorial welcome-gold-title text-[26px] leading-[1.18] font-semibold sm:text-[31px]">
          Buyurtmangizni qachon olib ketmoqchisiz?
        </h1>
      </header>

      <!-- Full Monthly Calendar Date Picker -->
      <div class="mt-6">
        <InvitationDatePicker v-model="selectedDate" />
      </div>

      <!-- Alarm-Clock Scroll Wheel Time Picker -->
      <div class="mt-6">
        <InvitationTimeSlotPicker v-model="selectedTime" />
      </div>

      <!-- Selected Summary Box -->
      <div
        class="mt-6 rounded-2xl border border-[#E5BC7C]/35 bg-[#071120]/90 px-4 py-3.5"
        aria-live="polite"
      >
        <div class="flex items-center justify-between gap-2 text-xs sm:text-sm">
          <span class="text-[#C8D4E6]">Tanlangan vaqt:</span>
          <span
            v-if="selectedDate && selectedTime"
            class="inline-flex items-center gap-1.5 font-semibold text-[#FCE9C3]"
          >
            <CheckCircle2 class="h-4 w-4 text-[#F0C274] shrink-0" aria-hidden="true" />
            <span>{{ formattedSelectedDate }} · {{ selectedTime }}</span>
          </span>
          <span v-else class="italic text-[#B6C3D8]/65">
            Sana va vaqtni belgilang
          </span>
        </div>
      </div>

      <!-- Validation / Conflict Error -->
      <p
        v-if="errorMessage"
        role="alert"
        class="mt-4 rounded-xl border border-[#F08A6C]/50 bg-[#3B1814]/80 px-3.5 py-2.5 text-center text-xs text-[#FFD8CC]"
      >
        {{ errorMessage }}
      </p>

      <!-- Actions -->
      <div class="mt-6 space-y-3">
        <button
          type="button"
          :disabled="!canConfirm || loading"
          :aria-busy="loading"
          class="welcome-gold-cta welcome-cta-sheen relative flex h-[56px] w-full items-center justify-center gap-2.5 overflow-hidden rounded-full px-6 text-[16px] font-semibold text-white transition-all duration-300 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-45 cursor-pointer"
          @click="handleConfirm"
        >
          <Sparkles class="h-4.5 w-4.5 shrink-0 text-white" aria-hidden="true" />
          <span class="drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]">
            {{ loading ? 'Tasdiqlanmoqda...' : 'Taklifnomani tasdiqlash' }}
          </span>
        </button>

        <button
          type="button"
          class="mx-auto flex min-h-[44px] items-center justify-center gap-1.5 px-4 text-xs font-medium text-[#D6C2A0] transition-colors hover:text-[#FFF3D8] cursor-pointer"
          @click="$emit('back')"
        >
          <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kutubxonaga qaytish</span>
        </button>
      </div>
    </div>
  </section>
</template>
