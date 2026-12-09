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
  <div class="w-full">
    <div class="mb-3 flex items-center justify-between">
      <h2 class="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#FF7E78] uppercase">
        <Calendar class="h-3.5 w-3.5 text-[#F73028]" aria-hidden="true" />
        <span>Sanani tanlang</span>
      </h2>
    </div>

    <div class="rounded-2xl border border-[#F73028]/35 bg-[#1D0809]/92 p-3.5 sm:p-4">
      <!-- Month Navigation Header -->
      <div class="mb-3 flex items-center justify-between">
        <button
          type="button"
          :disabled="!canGoPrevMonth"
          aria-label="Oldingi oy"
          class="flex h-10 w-10 items-center justify-center rounded-full border border-[#F73028]/35 bg-[#2E0E10] text-white transition-all hover:border-[#F73028] hover:bg-[#F73028] active:scale-95 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
          @click="prevMonth"
        >
          <ChevronLeft class="h-4 w-4" aria-hidden="true" />
        </button>

        <span class="font-editorial text-lg font-semibold text-white">
          {{ monthTitle }}
        </span>

        <button
          type="button"
          aria-label="Keyingi oy"
          class="flex h-10 w-10 items-center justify-center rounded-full border border-[#F73028]/35 bg-[#2E0E10] text-white transition-all hover:border-[#F73028] hover:bg-[#F73028] active:scale-95 cursor-pointer"
          @click="nextMonth"
        >
          <ChevronRight class="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <!-- Weekday Labels -->
      <div class="mb-1.5 grid grid-cols-7 text-center">
        <span
          v-for="wd in WEEKDAYS"
          :key="wd"
          class="py-1 text-[11px] font-medium tracking-wide text-[#EABAB7]"
        >
          {{ wd }}
        </span>
      </div>

      <!-- Days Grid -->
      <div
        role="grid"
        aria-label="Oylik kalendar"
        class="grid grid-cols-7 gap-1"
      >
        <template v-for="cell in calendarCells" :key="cell.key">
          <div v-if="cell.day === null" class="h-10" aria-hidden="true" />

          <button
            v-else
            type="button"
            :disabled="cell.isPast"
            :aria-pressed="modelValue === cell.iso"
            :aria-label="`${cell.day} ${monthTitle}`"
            class="relative flex h-10 w-full items-center justify-center rounded-xl text-sm font-medium tabular-nums transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#F73028]"
            :class="[
              cell.isPast
                ? 'cursor-not-allowed text-[#F4D5D3]/25'
                : modelValue === cell.iso
                  ? 'cursor-pointer bg-gradient-to-br from-[#FF4C44] via-[#F73028] to-[#C81B14] font-bold text-white shadow-[0_6px_18px_rgba(247,48,40,0.5)] scale-[1.04]'
                  : cell.isToday
                    ? 'cursor-pointer border border-[#F73028]/75 bg-[#331012] text-white hover:bg-[#461518]'
                    : 'cursor-pointer text-white/92 hover:bg-[#351113] active:scale-95',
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
