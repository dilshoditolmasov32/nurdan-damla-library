<script setup lang="ts">
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { UZ_MONTHS, toISODateString } from '~/data/availability'

interface Props {
  modelValue: string | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [date: string]
}>()

const WEEKDAYS = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'] as const

const today = new Date()
today.setHours(0, 0, 0, 0)
const todayISO = toISODateString(today)

const getInitialMonth = () => {
  if (props.modelValue) {
    const parts = props.modelValue.split('-').map(Number)
    if (parts.length === 3 && !parts.some(Number.isNaN)) {
      return { year: parts[0] as number, month: (parts[1] as number) - 1 }
    }
  }
  return { year: today.getFullYear(), month: today.getMonth() }
}

const init = getInitialMonth()
const viewYear = ref(init.year)
const viewMonth = ref(init.month)

const monthTitle = computed(() => `${UZ_MONTHS[viewMonth.value]} ${viewYear.value}`)

const canGoPrevMonth = computed(() => {
  return (
    viewYear.value > today.getFullYear() ||
    (viewYear.value === today.getFullYear() && viewMonth.value > today.getMonth())
  )
})

const prevMonth = () => {
  if (!canGoPrevMonth.value) return
  if (viewMonth.value === 0) {
    viewMonth.value = 11
    viewYear.value -= 1
  } else {
    viewMonth.value -= 1
  }
}

const nextMonth = () => {
  if (viewMonth.value === 11) {
    viewMonth.value = 0
    viewYear.value += 1
  } else {
    viewMonth.value += 1
  }
}

interface CalendarCell {
  key: string
  day: number | null
  iso: string | null
  isPast: boolean
  isToday: boolean
}

const calendarCells = computed<CalendarCell[]>(() => {
  const firstDay = new Date(viewYear.value, viewMonth.value, 1)
  const daysInMonth = new Date(viewYear.value, viewMonth.value + 1, 0).getDate()
  // Convert JS Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const leadingEmpty = (firstDay.getDay() + 6) % 7

  const cells: CalendarCell[] = []
  for (let i = 0; i < leadingEmpty; i++) {
    cells.push({ key: `empty-${i}`, day: null, iso: null, isPast: true, isToday: false })
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateObj = new Date(viewYear.value, viewMonth.value, d)
    dateObj.setHours(0, 0, 0, 0)
    const iso = toISODateString(dateObj)
    cells.push({
      key: iso,
      day: d,
      iso,
      isPast: dateObj.getTime() < today.getTime(),
      isToday: iso === todayISO,
    })
  }

  return cells
})
</script>

<template>
  <div class="flex h-full w-full flex-col">
    <!-- Section Title -->
    <div class="mb-2.5 flex items-center justify-between">
      <h2 class="font-editorial flex items-center gap-2 text-[16px] font-medium text-[#F5D69B]">
        <Calendar class="h-4 w-4 text-[#ECC278]" aria-hidden="true" />
        <span>Sanani tanlang</span>
      </h2>
    </div>

    <!-- Ornate Midnight-Gold Calendar Card -->
    <div
      class="relative flex flex-1 flex-col justify-between overflow-hidden rounded-2xl border border-[#DFB572]/45 bg-[#071122]/88 p-4 shadow-[inset_0_1px_0_rgba(255,235,190,0.08)]"
    >
      <!-- Subtle Golden Bottom Corner Filigree Accents -->
      <svg
        class="pointer-events-none absolute bottom-1 left-1 h-10 w-10 text-[#DFB572]/35"
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
      >
        <path d="M4 16 C4 30, 10 36, 24 36 M8 26 C12 31, 18 33, 28 33" stroke="currentColor" stroke-width="1" />
        <circle cx="9" cy="31" r="1.5" fill="currentColor" />
      </svg>
      <svg
        class="pointer-events-none absolute right-1 bottom-1 h-10 w-10 -scale-x-100 text-[#DFB572]/35"
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
      >
        <path d="M4 16 C4 30, 10 36, 24 36 M8 26 C12 31, 18 33, 28 33" stroke="currentColor" stroke-width="1" />
        <circle cx="9" cy="31" r="1.5" fill="currentColor" />
      </svg>

      <!-- Month Navigation Header -->
      <div class="relative z-10 mb-3 flex items-center justify-between">
        <button
          type="button"
          :disabled="!canGoPrevMonth"
          aria-label="Oldingi oy"
          class="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5BC7C]/60 bg-[#0D1A30] text-[#F6D699] transition-all hover:border-[#FFE5A8] hover:bg-[#172B4C] active:scale-95 disabled:pointer-events-none disabled:opacity-30 cursor-pointer"
          @click="prevMonth"
        >
          <ChevronLeft class="h-4 w-4" aria-hidden="true" />
        </button>

        <span class="font-editorial text-[16.5px] font-semibold tracking-wide text-[#FAF1E2]">
          {{ monthTitle }}
        </span>

        <button
          type="button"
          aria-label="Keyingi oy"
          class="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5BC7C]/60 bg-[#0D1A30] text-[#F6D699] transition-all hover:border-[#FFE5A8] hover:bg-[#172B4C] active:scale-95 cursor-pointer"
          @click="nextMonth"
        >
          <ChevronRight class="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <!-- Weekday Labels -->
      <div class="relative z-10 mb-1.5 grid grid-cols-7 text-center">
        <span
          v-for="wd in WEEKDAYS"
          :key="wd"
          class="py-1 text-[11px] font-medium tracking-wide text-[#C3CFE2]/80"
        >
          {{ wd }}
        </span>
      </div>

      <!-- Days Grid -->
      <div
        role="grid"
        aria-label="Oylik kalendar"
        class="relative z-10 grid grid-cols-7 gap-y-1 gap-x-1"
      >
        <template v-for="cell in calendarCells" :key="cell.key">
          <div v-if="cell.day === null" class="h-9" aria-hidden="true" />

          <button
            v-else
            type="button"
            :disabled="cell.isPast"
            :aria-pressed="modelValue === cell.iso"
            :aria-label="`${cell.day} ${monthTitle}`"
            class="relative mx-auto flex h-9 w-9 items-center justify-center rounded-full text-[13.5px] font-medium tabular-nums transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#F2C677]"
            :class="[
              cell.isPast
                ? 'cursor-not-allowed text-[#8FA2BF]/30'
                : modelValue === cell.iso
                  ? 'cursor-pointer border border-[#FFE8B2]/90 bg-gradient-to-b from-[#FFE39E] via-[#E4A143] to-[#B86E1D] font-bold text-white shadow-[0_0_18px_rgba(244,180,78,0.62)] scale-[1.06]'
                  : cell.isToday
                    ? 'cursor-pointer border border-[#E5BC7C]/70 bg-[#10203A]/75 text-[#FCEBD0] hover:border-[#FFE3A4]'
                    : 'cursor-pointer text-[#EEF3FA]/92 hover:bg-[#142644] active:scale-95',
            ]"
            @click="cell.iso && !cell.isPast && emit('update:modelValue', cell.iso)"
          >
            {{ cell.day }}
          </button>
        </template>
      </div>
    </div>
  </div>
</template>
