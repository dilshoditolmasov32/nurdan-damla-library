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
    class="relative z-10 flex min-h-[100dvh] w-full items-center justify-center px-4 py-10 sm:px-6"
  >
    <div
      ref="wrapperRef"
      class="mx-auto w-full max-w-[440px] rounded-3xl border border-[#F0C97A]/32 bg-[#1A1328]/95 px-5 py-7 shadow-[0_24px_60px_rgba(5,3,12,0.75)] sm:px-7 sm:py-8"
    >
      <!-- Header -->
      <header class="text-center">
        <p class="text-[11px] font-semibold tracking-[0.24em] text-[#F0C97A] uppercase">
          Olib ketish vaqti
        </p>
        <h1 class="mt-2 font-editorial text-[26px] leading-[1.2] font-semibold text-white sm:text-[30px]">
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
        class="mt-6 rounded-2xl border border-[#F0C97A]/28 bg-[#120D1E]/90 px-4 py-3.5"
        aria-live="polite"
      >
        <div class="flex items-center justify-between gap-2 text-xs sm:text-sm">
          <span class="text-[#BFB2D1]">Tanlangan vaqt:</span>
          <span
            v-if="selectedDate && selectedTime"
            class="inline-flex items-center gap-1.5 font-semibold text-[#F7DFA5]"
          >
            <CheckCircle2 class="h-4 w-4 text-[#F0C97A] shrink-0" aria-hidden="true" />
            <span>{{ formattedSelectedDate }} · {{ selectedTime }}</span>
          </span>
          <span v-else class="italic text-[#BFB2D1]/65">
            Sana va vaqtni belgilang
          </span>
        </div>
      </div>

      <!-- Validation / Conflict Error -->
      <p
        v-if="errorMessage"
        role="alert"
        class="mt-4 rounded-xl border border-[#E6A4B4]/40 bg-[#3B1A2A]/70 px-3.5 py-2.5 text-center text-xs text-[#FAD0DC]"
      >
        {{ errorMessage }}
      </p>

      <!-- Actions -->
      <div class="mt-6 space-y-2.5">
        <UiAppButton
          variant="gold"
          size="lg"
          :full-width="true"
          :disabled="!canConfirm"
          :loading="loading"
          @click="handleConfirm"
        >
          <Sparkles class="h-4 w-4" aria-hidden="true" />
          <span>Taklifnomani tasdiqlash</span>
        </UiAppButton>

        <button
          type="button"
          class="mx-auto flex min-h-[44px] items-center justify-center gap-1.5 px-4 text-xs text-[#BFB2D1] transition-colors hover:text-white cursor-pointer"
          @click="$emit('back')"
        >
          <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kutubxonaga qaytish</span>
        </button>
      </div>
    </div>
  </section>
</template>
