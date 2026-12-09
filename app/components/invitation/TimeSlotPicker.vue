<script setup lang="ts">
import { Clock, ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-vue-next'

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
  <div class="flex h-full w-full flex-col">
    <!-- Section Title Row -->
    <div class="mb-2.5 flex items-center justify-between gap-2">
      <h2 class="font-editorial flex items-center gap-2 text-[16px] font-medium text-[#F5D69B]">
        <Clock class="h-4 w-4 text-[#ECC278]" aria-hidden="true" />
        <span>Vaqtni tanlang</span>
      </h2>
      <span class="text-[10.5px] text-[#A8B7CE]/78 sm:text-[11px]">
        Ayrim vaqtlar band bo‘lishi mumkin
      </span>
    </div>

    <!-- Alarm-Clock Style Scroll Wheel Container -->
    <div
      class="relative flex flex-1 flex-col justify-center overflow-hidden rounded-2xl border border-[#DFB572]/45 bg-[#071122]/88 px-4 py-4 shadow-[inset_0_1px_0_rgba(255,235,190,0.08)]"
      role="group"
      aria-label="Soat va daqiqa tanlash"
    >
      <!-- Column Captions -->
      <div class="mb-2 grid grid-cols-[1fr_auto_1fr] items-center text-center text-[13px] font-medium text-[#E8EFFA]">
        <span>Soat</span>
        <span class="w-8" aria-hidden="true" />
        <span>Daqiqa</span>
      </div>

      <!-- Drum Wheels Stage -->
      <div class="relative grid grid-cols-[1fr_auto_1fr] items-center">
        <!-- Center Glowing Golden Horizontal Pill Band (matching mockup!) -->
        <div
          class="pointer-events-none absolute inset-x-1 top-1/2 z-0 h-[48px] -translate-y-1/2 rounded-full border border-[#FFE5A8]/85 shadow-[0_0_24px_rgba(244,180,78,0.46),inset_0_1px_1px_rgba(255,250,232,0.68),inset_0_-2px_6px_rgba(112,56,12,0.4)]"
          style="
            background:
              radial-gradient(ellipse 65% 120% at 50% 50%, rgba(255, 224, 150, 0.5) 0%, transparent 72%),
              linear-gradient(90deg, rgba(160, 102, 34, 0.72) 0%, rgba(226, 162, 72, 0.84) 50%, rgba(160, 102, 34, 0.72) 100%);
          "
          aria-hidden="true"
        />

        <!-- Top & Bottom Fade Masks -->
        <div
          class="pointer-events-none absolute inset-x-0 top-0 z-10 h-14 bg-gradient-to-b from-[#071122] via-[#071122]/78 to-transparent"
          aria-hidden="true"
        />
        <div
          class="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-14 bg-gradient-to-t from-[#071122] via-[#071122]/78 to-transparent"
          aria-hidden="true"
        />

        <!-- HOURS WHEEL -->
        <div class="relative z-[1] flex flex-col items-center">
          <button
            type="button"
            aria-label="Oldingi soat"
            class="relative z-20 mb-0.5 flex h-7 w-12 items-center justify-center rounded-full text-[#C8D4E6]/85 transition-colors hover:text-[#F8DA9B] active:scale-90 cursor-pointer"
            @click="selectHour(selectedHour - 1)"
          >
            <ChevronUp class="h-4 w-4" aria-hidden="true" />
          </button>

          <div
            ref="hourWheelRef"
            class="alarm-wheel h-[144px] w-full overflow-y-scroll snap-y snap-mandatory"
            @scroll="onHourScroll"
          >
            <div class="h-[48px]" aria-hidden="true" />

            <button
              v-for="(hourLabel, idx) in HOURS"
              :key="hourLabel"
              type="button"
              class="flex h-[48px] w-full snap-center items-center justify-center tabular-nums transition-all duration-150 cursor-pointer"
              :class="
                idx === selectedHour
                  ? 'text-[27px] font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)] scale-105'
                  : Math.abs(idx - selectedHour) === 1
                    ? 'text-[20px] font-medium text-[#C5D2E4]/75'
                    : 'text-[17px] text-[#9EB0CA]/32'
              "
              @click="selectHour(idx)"
            >
              {{ hourLabel }}
            </button>

            <div class="h-[48px]" aria-hidden="true" />
          </div>

          <button
            type="button"
            aria-label="Keyingi soat"
            class="relative z-20 mt-0.5 flex h-7 w-12 items-center justify-center rounded-full text-[#C8D4E6]/85 transition-colors hover:text-[#F8DA9B] active:scale-90 cursor-pointer"
            @click="selectHour(selectedHour + 1)"
          >
            <ChevronDown class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <!-- Center Subtle Golden Up/Down Indicator -->
        <div
          class="relative z-10 flex w-8 items-center justify-center text-[#FFF2CE]/90"
          aria-hidden="true"
        >
          <ChevronsUpDown class="h-4 w-4" />
        </div>

        <!-- MINUTES WHEEL -->
        <div class="relative z-[1] flex flex-col items-center">
          <button
            type="button"
            aria-label="Oldingi daqiqa"
            class="relative z-20 mb-0.5 flex h-7 w-12 items-center justify-center rounded-full text-[#C8D4E6]/85 transition-colors hover:text-[#F8DA9B] active:scale-90 cursor-pointer"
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
                  ? 'text-[27px] font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)] scale-105'
                  : Math.abs(idx - selectedMinute) === 1
                    ? 'text-[20px] font-medium text-[#C5D2E4]/75'
                    : 'text-[17px] text-[#9EB0CA]/32'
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
            class="relative z-20 mt-0.5 flex h-7 w-12 items-center justify-center rounded-full text-[#C8D4E6]/85 transition-colors hover:text-[#F8DA9B] active:scale-90 cursor-pointer"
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
