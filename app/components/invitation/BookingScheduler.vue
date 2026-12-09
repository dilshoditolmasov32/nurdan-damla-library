<script setup lang="ts">
import { gsap } from 'gsap'
import { ArrowLeft, CheckCircle2, Sparkles } from 'lucide-vue-next'
import type { DateAvailability } from '~/types/booking'

interface Props {
  availability: readonly DateAvailability[]
  loading?: boolean
  errorMessage?: string | null
  initialDate?: string | null
  initialTime?: string | null
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  errorMessage: null,
  initialDate: null,
  initialTime: null,
})

const emit = defineEmits<{
  confirm: [payload: { date: string; time: string }]
  back: []
}>()

const selectedDate = ref<string | null>(props.initialDate)
const selectedTime = ref<string | null>(props.initialTime)
const wrapperRef = ref<HTMLElement | null>(null)

// Auto-pick the first available date if none chosen yet
watch(
  () => props.availability,
  (list) => {
    if (!selectedDate.value && list.length > 0) {
      const firstOpen = list.find((d) => d.available)
      if (firstOpen) {
        selectedDate.value = firstOpen.date
      }
    }
  },
  { immediate: true },
)

const activeDateObj = computed<DateAvailability | null>(() => {
  if (!selectedDate.value) return null
  return props.availability.find((d) => d.date === selectedDate.value) ?? null
})

// Reset time if newly chosen date doesn't have the previously selected slot available
watch(selectedDate, () => {
  if (!selectedTime.value || !activeDateObj.value) return
  const matching = activeDateObj.value.slots.find(
    (s) => s.time === selectedTime.value && s.available,
  )
  if (!matching) {
    selectedTime.value = null
  }
})

const canConfirm = computed(() => Boolean(selectedDate.value && selectedTime.value))

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !wrapperRef.value) return
  gsap.fromTo(
    wrapperRef.value,
    { y: 20, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' },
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
    class="relative z-10 flex min-h-[100dvh] w-full items-center justify-center px-4 py-16 sm:px-6"
  >
    <div
      ref="wrapperRef"
      class="mx-auto w-full max-w-[440px] rounded-3xl border border-[#F0C97A]/32 bg-[#1A1328]/95 px-5 py-7 shadow-[0_24px_60px_rgba(5,3,12,0.75)] sm:px-7 sm:py-8"
    >
      <!-- Header -->
      <header class="text-center">
        <p class="text-[11px] font-medium tracking-[0.24em] text-[#D4AF37]/85 uppercase">
          Olib ketish vaqti
        </p>
        <h1 class="mt-2 font-editorial text-[27px] leading-[1.2] font-medium text-[#F4E9D5] sm:text-[31px]">
          Buyurtmangizni qachon olib ketmoqchisiz?
        </h1>
      </header>

      <!-- Date Picker -->
      <div class="mt-6">
        <InvitationDatePicker
          v-model="selectedDate"
          :dates="availability"
        />
      </div>

      <!-- Time Slot Picker -->
      <div v-if="activeDateObj" class="mt-6">
        <InvitationTimeSlotPicker
          v-model="selectedTime"
          :slots="activeDateObj.slots"
        />
      </div>

      <!-- Selected Summary Box -->
      <div
        class="mt-6 rounded-2xl border border-[#F0C97A]/28 bg-[#120D1E]/90 px-4 py-3.5"
        aria-live="polite"
      >
        <div class="flex items-center justify-between gap-2 text-xs">
          <span class="text-[#B9A68C]">Tanlangan vaqt:</span>
          <span
            v-if="activeDateObj && selectedTime"
            class="inline-flex items-center gap-1.5 font-medium text-[#F3D578]"
          >
            <CheckCircle2 class="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
            <span>{{ activeDateObj.formattedDate }} · {{ selectedTime }}</span>
          </span>
          <span v-else class="italic text-[#B9A68C]/65">
            Sana va vaqtni belgilang
          </span>
        </div>
      </div>

      <!-- Validation / Conflict Error -->
      <p
        v-if="errorMessage"
        role="alert"
        class="mt-4 rounded-xl border border-[#E8A598]/35 bg-[#3B1E1A]/65 px-3.5 py-2.5 text-center text-xs text-[#F2BEB4]"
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
          class="mx-auto flex min-h-[44px] items-center justify-center gap-1.5 px-4 text-xs text-[#B9A68C] transition-colors hover:text-[#F4E9D5] cursor-pointer"
          @click="$emit('back')"
        >
          <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
          <span>Orqaga qaytish</span>
        </button>
      </div>
    </div>
  </section>
</template>
