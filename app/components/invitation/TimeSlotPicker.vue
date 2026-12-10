<script setup lang="ts">
import { Clock, ChevronsUpDown } from 'lucide-vue-next'

interface Props {
  modelValue: string | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [time: string]
}>()

const ITEM_HEIGHT = 44
const COPIES = 5
const MID_COPY = 2

const HOURS_BASE = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
const MINUTES_BASE = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'))

const HOURS_LOOP = Array.from({ length: 24 * COPIES }, (_, idx) => ({
  key: `h-${idx}`,
  index: idx,
  value: idx % 24,
  label: HOURS_BASE[idx % 24]!,
}))

const MINUTES_LOOP = Array.from({ length: 60 * COPIES }, (_, idx) => ({
  key: `m-${idx}`,
  index: idx,
  value: idx % 60,
  label: MINUTES_BASE[idx % 60]!,
}))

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

// Continuous fractional scroll indices for buttery 3D drum curvature
const hourFloat = ref(MID_COPY * 24 + initial.hour)
const minuteFloat = ref(MID_COPY * 60 + initial.minute)

const hourWheelRef = ref<HTMLElement | null>(null)
const minuteWheelRef = ref<HTMLElement | null>(null)

let hourRaf: number | null = null
let minuteRaf: number | null = null
let hourIdleTimer: ReturnType<typeof setTimeout> | null = null
let minuteIdleTimer: ReturnType<typeof setTimeout> | null = null

const emitFormatted = () => {
  const hh = String(selectedHour.value).padStart(2, '0')
  const mm = String(selectedMinute.value).padStart(2, '0')
  emit('update:modelValue', `${hh}:${mm}`)
}

const recenterIfNeeded = (
  el: HTMLElement | null,
  baseLen: number,
  floatRef: Ref<number>,
) => {
  if (!el) return
  const currentIdx = Math.round(el.scrollTop / ITEM_HEIGHT)
  const minSafe = baseLen
  const maxSafe = baseLen * (COPIES - 1) - 1
  if (currentIdx < minSafe || currentIdx > maxSafe) {
    const targetIdx = MID_COPY * baseLen + ((currentIdx % baseLen) + baseLen) % baseLen
    el.scrollTop = targetIdx * ITEM_HEIGHT
    floatRef.value = targetIdx
  }
}

const onHourScroll = () => {
  if (hourRaf !== null) return
  hourRaf = requestAnimationFrame(() => {
    hourRaf = null
    const el = hourWheelRef.value
    if (!el) return
    const exact = el.scrollTop / ITEM_HEIGHT
    hourFloat.value = exact
    const nextVal = ((Math.round(exact) % 24) + 24) % 24
    if (nextVal !== selectedHour.value) {
      selectedHour.value = nextVal
      emitFormatted()
    }
    if (hourIdleTimer) clearTimeout(hourIdleTimer)
    hourIdleTimer = setTimeout(() => {
      recenterIfNeeded(hourWheelRef.value, 24, hourFloat)
    }, 280)
  })
}

const onMinuteScroll = () => {
  if (minuteRaf !== null) return
  minuteRaf = requestAnimationFrame(() => {
    minuteRaf = null
    const el = minuteWheelRef.value
    if (!el) return
    const exact = el.scrollTop / ITEM_HEIGHT
    minuteFloat.value = exact
    const nextVal = ((Math.round(exact) % 60) + 60) % 60
    if (nextVal !== selectedMinute.value) {
      selectedMinute.value = nextVal
      emitFormatted()
    }
    if (minuteIdleTimer) clearTimeout(minuteIdleTimer)
    minuteIdleTimer = setTimeout(() => {
      recenterIfNeeded(minuteWheelRef.value, 60, minuteFloat)
    }, 280)
  })
}

const tapHourItem = (loopIdx: number) => {
  const el = hourWheelRef.value
  if (!el) return
  el.scrollTo({
    top: loopIdx * ITEM_HEIGHT,
    behavior: 'smooth',
  })
}

const tapMinuteItem = (loopIdx: number) => {
  const el = minuteWheelRef.value
  if (!el) return
  el.scrollTo({
    top: loopIdx * ITEM_HEIGHT,
    behavior: 'smooth',
  })
}

// Smooth continuous 3D drum item styling (no discrete jumps!)
const getDrumItemStyle = (loopIdx: number, floatPos: number) => {
  const dist = loopIdx - floatPos
  const absDist = Math.abs(dist)
  if (absDist > 3.2) {
    return {
      opacity: '0',
      transform: 'scale(0.74)',
    }
  }
  const scale = Math.max(0.76, 1.08 - absDist * 0.14)
  const opacity = Math.max(0.14, 1 - absDist * 0.34)
  const rotateX = Math.max(-52, Math.min(52, dist * -22))
  return {
    opacity: opacity.toFixed(3),
    transform: `perspective(360px) rotateX(${rotateX.toFixed(1)}deg) scale(${scale.toFixed(3)})`,
  }
}

// Mouse drag support for desktop users (native touch handles mobile directly!)
const createDesktopDrag = (wheelRef: Ref<HTMLElement | null>) => {
  let active = false
  let startY = 0
  let startScrollTop = 0

  const onMouseDown = (e: MouseEvent) => {
    const el = wheelRef.value
    if (!el) return
    active = true
    startY = e.clientY
    startScrollTop = el.scrollTop
    el.style.scrollSnapType = 'none'
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
  }

  const onMouseMove = (e: MouseEvent) => {
    if (!active || !wheelRef.value) return
    const dy = e.clientY - startY
    wheelRef.value.scrollTop = startScrollTop - dy
  }

  const onMouseUp = () => {
    if (!active) return
    active = false
    window.removeEventListener('mousemove', onMouseMove)
    window.removeEventListener('mouseup', onMouseUp)
    const el = wheelRef.value
    if (!el) return
    const snappedIdx = Math.round(el.scrollTop / ITEM_HEIGHT)
    el.style.scrollSnapType = 'y mandatory'
    el.scrollTo({
      top: snappedIdx * ITEM_HEIGHT,
      behavior: 'smooth',
    })
  }

  return { onMouseDown }
}

const hourDrag = createDesktopDrag(hourWheelRef)
const minuteDrag = createDesktopDrag(minuteWheelRef)

onMounted(() => {
  nextTick(() => {
    if (hourWheelRef.value) {
      const startIdx = MID_COPY * 24 + selectedHour.value
      hourWheelRef.value.scrollTop = startIdx * ITEM_HEIGHT
      hourFloat.value = startIdx
    }
    if (minuteWheelRef.value) {
      const startIdx = MID_COPY * 60 + selectedMinute.value
      minuteWheelRef.value.scrollTop = startIdx * ITEM_HEIGHT
      minuteFloat.value = startIdx
    }
    emitFormatted()
  })
})

onBeforeUnmount(() => {
  if (hourRaf !== null) cancelAnimationFrame(hourRaf)
  if (minuteRaf !== null) cancelAnimationFrame(minuteRaf)
  if (hourIdleTimer) clearTimeout(hourIdleTimer)
  if (minuteIdleTimer) clearTimeout(minuteIdleTimer)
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

    <!-- Native Phone Alarm-Clock Style 3D Drum Picker -->
    <div
      class="relative flex flex-1 flex-col justify-center overflow-hidden rounded-2xl border border-[#DFB572]/45 bg-[#071122]/88 px-3 py-3.5 shadow-[inset_0_1px_0_rgba(255,235,190,0.08)] sm:px-4"
      role="group"
      aria-label="Soat va daqiqa tanlash"
    >
      <!-- Column Captions -->
      <div class="mb-1.5 grid grid-cols-[1fr_auto_1fr] items-center text-center text-[12.5px] font-medium text-[#DCE5F4]/90">
        <span>Soat</span>
        <span class="w-8" aria-hidden="true" />
        <span>Daqiqa</span>
      </div>

      <!-- 5-Row 3D Cylinder Wheel Stage (220px = 5 × 44px) -->
      <div class="relative grid grid-cols-[1fr_auto_1fr] items-center">
        <!-- Center Glowing Golden Horizontal Pill Band -->
        <div
          class="pointer-events-none absolute inset-x-1 top-1/2 z-0 h-[44px] -translate-y-1/2 rounded-full border border-[#FFE5A8]/85 shadow-[0_0_24px_rgba(244,180,78,0.46),inset_0_1px_1px_rgba(255,250,232,0.68),inset_0_-2px_6px_rgba(112,56,12,0.4)]"
          style="
            background:
              radial-gradient(ellipse 65% 120% at 50% 50%, rgba(255, 224, 150, 0.5) 0%, transparent 72%),
              linear-gradient(90deg, rgba(160, 102, 34, 0.72) 0%, rgba(226, 162, 72, 0.84) 50%, rgba(160, 102, 34, 0.72) 100%);
          "
          aria-hidden="true"
        />

        <!-- Smooth Top & Bottom Cylinder Shadow Masks -->
        <div
          class="pointer-events-none absolute inset-x-0 top-0 z-10 h-[72px] bg-gradient-to-b from-[#071122] via-[#071122]/70 to-transparent"
          aria-hidden="true"
        />
        <div
          class="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[72px] bg-gradient-to-t from-[#071122] via-[#071122]/70 to-transparent"
          aria-hidden="true"
        />

        <!-- HOURS DRUM -->
        <div
          ref="hourWheelRef"
          class="alarm-wheel relative z-[1] h-[220px] w-full overflow-y-scroll snap-y snap-mandatory select-none cursor-grab active:cursor-grabbing"
          aria-label="Soat"
          @scroll.passive="onHourScroll"
          @mousedown="hourDrag.onMouseDown"
        >
          <div class="h-[88px]" aria-hidden="true" />

          <button
            v-for="item in HOURS_LOOP"
            :key="item.key"
            type="button"
            class="flex h-[44px] w-full snap-center items-center justify-center text-[25px] font-semibold tabular-nums text-white will-change-transform cursor-pointer"
            :class="Math.abs(item.index - hourFloat) < 0.45 ? 'font-bold drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]' : 'text-[#D3DEEE]'"
            :style="getDrumItemStyle(item.index, hourFloat)"
            @click="tapHourItem(item.index)"
          >
            {{ item.label }}
          </button>

          <div class="h-[88px]" aria-hidden="true" />
        </div>

        <!-- Center Subtle Golden Up/Down Indicator -->
        <div
          class="pointer-events-none relative z-10 flex w-8 items-center justify-center text-[#FFF2CE]/90"
          aria-hidden="true"
        >
          <ChevronsUpDown class="h-4 w-4" />
        </div>

        <!-- MINUTES DRUM -->
        <div
          ref="minuteWheelRef"
          class="alarm-wheel relative z-[1] h-[220px] w-full overflow-y-scroll snap-y snap-mandatory select-none cursor-grab active:cursor-grabbing"
          aria-label="Daqiqa"
          @scroll.passive="onMinuteScroll"
          @mousedown="minuteDrag.onMouseDown"
        >
          <div class="h-[88px]" aria-hidden="true" />

          <button
            v-for="item in MINUTES_LOOP"
            :key="item.key"
            type="button"
            class="flex h-[44px] w-full snap-center items-center justify-center text-[25px] font-semibold tabular-nums text-white will-change-transform cursor-pointer"
            :class="Math.abs(item.index - minuteFloat) < 0.45 ? 'font-bold drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]' : 'text-[#D3DEEE]'"
            :style="getDrumItemStyle(item.index, minuteFloat)"
            @click="tapMinuteItem(item.index)"
          >
            {{ item.label }}
          </button>

          <div class="h-[88px]" aria-hidden="true" />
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
  overscroll-behavior-y: contain;
  touch-action: pan-y;
}

.alarm-wheel::-webkit-scrollbar {
  display: none;
}
</style>
