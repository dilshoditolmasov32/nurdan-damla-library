<script setup lang="ts">
import { Clock, ChevronUp, ChevronDown } from 'lucide-vue-next'

interface Props {
  modelValue: string | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [time: string]
}>()

const ITEM_HEIGHT = 48
const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'))

const parseInitial = () => {
  if (props.modelValue && /^\d{2}:\d{2}$/.test(props.modelValue)) {
    const [h, m] = props.modelValue.split(':').map(Number)
    return {
      hour: Math.max(0, Math.min(23, h ?? 14)),
      minute: Math.max(0, Math.min(59, m ?? 0)),
    }
  }
  return { hour: 14, minute: 0 }
}

const initial = parseInitial()
const selectedHour = ref(initial.hour)
const selectedMinute = ref(initial.minute)

const hourWheelRef = ref<HTMLElement | null>(null)
const minuteWheelRef = ref<HTMLElement | null>(null)

let hourScrollTimer: ReturnType<typeof setTimeout> | null = null
let minuteScrollTimer: ReturnType<typeof setTimeout> | null = null

const emitFormatted = () => {
  const hh = String(selectedHour.value).padStart(2, '0')
  const mm = String(selectedMinute.value).padStart(2, '0')
  emit('update:modelValue', `${hh}:${mm}`)
}

const scrollWheelTo = (el: HTMLElement | null, index: number, smooth = true) => {
  if (!el) return
  el.scrollTo({
    top: index * ITEM_HEIGHT,
    behavior: smooth ? 'smooth' : 'auto',
  })
}

const selectHour = (idx: number, smooth = true) => {
  const clamped = ((idx % 24) + 24) % 24
  selectedHour.value = clamped
  scrollWheelTo(hourWheelRef.value, clamped, smooth)
  emitFormatted()
}

const selectMinute = (idx: number, smooth = true) => {
  const clamped = ((idx % 60) + 60) % 60
  selectedMinute.value = clamped
  scrollWheelTo(minuteWheelRef.value, clamped, smooth)
  emitFormatted()
}

const onHourScroll = () => {
  if (!hourWheelRef.value) return
  const rawIndex = Math.round(hourWheelRef.value.scrollTop / ITEM_HEIGHT)
  const clamped = Math.max(0, Math.min(23, rawIndex))
  if (clamped !== selectedHour.value) {
    selectedHour.value = clamped
    emitFormatted()
  }
  if (hourScrollTimer) clearTimeout(hourScrollTimer)
  hourScrollTimer = setTimeout(() => {
    scrollWheelTo(hourWheelRef.value, selectedHour.value, true)
  }, 110)
}

const onMinuteScroll = () => {
  if (!minuteWheelRef.value) return
  const rawIndex = Math.round(minuteWheelRef.value.scrollTop / ITEM_HEIGHT)
  const clamped = Math.max(0, Math.min(59, rawIndex))
  if (clamped !== selectedMinute.value) {
    selectedMinute.value = clamped
    emitFormatted()
  }
  if (minuteScrollTimer) clearTimeout(minuteScrollTimer)
  minuteScrollTimer = setTimeout(() => {
    scrollWheelTo(minuteWheelRef.value, selectedMinute.value, true)
  }, 110)
}

onMounted(() => {
  nextTick(() => {
    scrollWheelTo(hourWheelRef.value, selectedHour.value, false)
    scrollWheelTo(minuteWheelRef.value, selectedMinute.value, false)
    emitFormatted()
  })
})

onBeforeUnmount(() => {
  if (hourScrollTimer) clearTimeout(hourScrollTimer)
  if (minuteScrollTimer) clearTimeout(minuteScrollTimer)
})
</script>

<template>
  <div class="w-full">
    <div class="mb-3 flex items-center justify-between">
      <h2 class="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#F0C97A] uppercase">
        <Clock class="h-3.5 w-3.5" aria-hidden="true" />
        <span>Vaqtni tanlang</span>
      </h2>
      <span class="text-[11px] text-[#BFB2D1]">
        Aylantirib belgilang
      </span>
    </div>

    <!-- Alarm-Clock Style Scroll Wheel Container -->
    <div
      class="relative overflow-hidden rounded-2xl border border-[#F0C97A]/28 bg-[#150F23]/95 px-4 py-3"
      role="group"
      aria-label="Budilnik uslubida soat va daqiqa tanlash"
    >
      <!-- Column captions -->
      <div class="mb-1 grid grid-cols-[1fr_auto_1fr] items-center text-center text-[10.5px] font-semibold tracking-[0.18em] text-[#BFB2D1] uppercase">
        <span>Soat</span>
        <span class="w-7" aria-hidden="true" />
        <span>Daqiqa</span>
      </div>

      <!-- Drum Wheels Stage (5 rows visible = 240px) -->
      <div class="relative grid grid-cols-[1fr_auto_1fr] items-center">
        <!-- Center Glowing Selection Band -->
        <div
          class="pointer-events-none absolute inset-x-1 top-1/2 z-0 h-[48px] -translate-y-1/2 rounded-xl border border-[#F0C97A]/50 bg-gradient-to-r from-[#F0C97A]/14 via-[#E6A4B4]/14 to-[#F0C97A]/14 shadow-[inset_0_0_16px_rgba(240,201,122,0.12)]"
          aria-hidden="true"
        />

        <!-- Top & Bottom Fade Masks -->
        <div
          class="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 bg-gradient-to-b from-[#150F23] via-[#150F23]/80 to-transparent"
          aria-hidden="true"
        />
        <div
          class="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-gradient-to-t from-[#150F23] via-[#150F23]/80 to-transparent"
          aria-hidden="true"
        />

        <!-- HOURS WHEEL -->
        <div class="relative z-[1] flex flex-col items-center">
          <button
            type="button"
            aria-label="Oldingi soat"
            class="relative z-20 mb-0.5 flex h-7 w-12 items-center justify-center rounded-full text-[#BFB2D1] transition-colors hover:text-[#F0C97A] active:scale-90 cursor-pointer"
            @click="selectHour(selectedHour - 1)"
          >
            <ChevronUp class="h-4 w-4" aria-hidden="true" />
          </button>

          <div
            ref="hourWheelRef"
            class="alarm-wheel h-[144px] w-full overflow-y-scroll snap-y snap-mandatory"
            @scroll="onHourScroll"
          >
            <!-- Top spacer (1 row = 48px) -->
            <div class="h-[48px]" aria-hidden="true" />

            <button
              v-for="(hourLabel, idx) in HOURS"
              :key="hourLabel"
              type="button"
              class="flex h-[48px] w-full snap-center items-center justify-center tabular-nums transition-all duration-150 cursor-pointer"
              :class="
                idx === selectedHour
                  ? 'text-[30px] font-bold text-white scale-105'
                  : Math.abs(idx - selectedHour) === 1
                    ? 'text-[22px] font-medium text-[#BFB2D1]/70'
                    : 'text-[18px] text-[#BFB2D1]/30'
              "
              @click="selectHour(idx)"
            >
              {{ hourLabel }}
            </button>

            <!-- Bottom spacer (1 row = 48px) -->
            <div class="h-[48px]" aria-hidden="true" />
          </div>

          <button
            type="button"
            aria-label="Keyingi soat"
            class="relative z-20 mt-0.5 flex h-7 w-12 items-center justify-center rounded-full text-[#BFB2D1] transition-colors hover:text-[#F0C97A] active:scale-90 cursor-pointer"
            @click="selectHour(selectedHour + 1)"
          >
            <ChevronDown class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <!-- Center Glowing Colon -->
        <div
          class="relative z-10 flex w-7 items-center justify-center text-[30px] font-bold text-[#F0C97A]"
          aria-hidden="true"
        >
          :
        </div>

        <!-- MINUTES WHEEL -->
        <div class="relative z-[1] flex flex-col items-center">
          <button
            type="button"
            aria-label="Oldingi daqiqa"
            class="relative z-20 mb-0.5 flex h-7 w-12 items-center justify-center rounded-full text-[#BFB2D1] transition-colors hover:text-[#F0C97A] active:scale-90 cursor-pointer"
            @click="selectMinute(selectedMinute - 1)"
          >
            <ChevronUp class="h-4 w-4" aria-hidden="true" />
          </button>

          <div
            ref="minuteWheelRef"
            class="alarm-wheel h-[144px] w-full overflow-y-scroll snap-y snap-mandatory"
            @scroll="onMinuteScroll"
          >
            <div class="h-[48px]" aria-hidden="true" />

            <button
              v-for="(minLabel, idx) in MINUTES"
              :key="minLabel"
              type="button"
              class="flex h-[48px] w-full snap-center items-center justify-center tabular-nums transition-all duration-150 cursor-pointer"
              :class="
                idx === selectedMinute
                  ? 'text-[30px] font-bold text-white scale-105'
                  : Math.abs(idx - selectedMinute) === 1
                    ? 'text-[22px] font-medium text-[#BFB2D1]/70'
                    : 'text-[18px] text-[#BFB2D1]/30'
              "
              @click="selectMinute(idx)"
            >
              {{ minLabel }}
            </button>

            <div class="h-[48px]" aria-hidden="true" />
          </div>

          <button
            type="button"
            aria-label="Keyingi daqiqa"
            class="relative z-20 mt-0.5 flex h-7 w-12 items-center justify-center rounded-full text-[#BFB2D1] transition-colors hover:text-[#F0C97A] active:scale-90 cursor-pointer"
            @click="selectMinute(selectedMinute + 1)"
          >
            <ChevronDown class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.alarm-wheel {
  scrollbar-width: none;
  -ms-overflow-style: none;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
}

.alarm-wheel::-webkit-scrollbar {
  display: none;
}
</style>
