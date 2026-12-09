<script setup lang="ts">
import { Calendar } from 'lucide-vue-next'
import type { DateAvailability } from '~/types/booking'

interface Props {
  dates: readonly DateAvailability[]
  modelValue: string | null
}

defineProps<Props>()

defineEmits<{
  'update:modelValue': [date: string]
}>()

const getDayNumber = (isoDate: string): string => {
  const parts = isoDate.split('-')
  return String(Number(parts[2] || '1'))
}

const getShortMonth = (formattedDate: string): string => {
  // formattedDate example: "12-Dekabr, 2026"
  const afterDash = formattedDate.split('-')[1] || ''
  return afterDash.split(',')[0]?.slice(0, 3) || ''
}
</script>

<template>
  <div class="w-full">
    <div class="mb-3 flex items-center justify-between">
      <h2 class="flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-[#D4AF37] uppercase">
        <Calendar class="h-3.5 w-3.5" aria-hidden="true" />
        <span>Kunni tanlang</span>
      </h2>
      <span class="text-[11px] text-[#B9A68C]/75">
        Yaqin kunlar
      </span>
    </div>

    <div
      role="radiogroup"
      aria-label="Olib ketish sanasi"
      class="grid grid-cols-4 gap-2 sm:grid-cols-5"
    >
      <button
        v-for="item in dates"
        :key="item.date"
        type="button"
        role="radio"
        :aria-checked="modelValue === item.date"
        :disabled="!item.available"
        :aria-label="`${item.formattedDate}${item.available ? '' : ' — Yopiq'}`"
        class="flex min-h-[68px] flex-col items-center justify-center rounded-2xl border px-1.5 py-2 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
        :class="[
          !item.available
            ? 'cursor-not-allowed border-white/8 bg-[#130E1F]/60 text-[#DDD4E8]/35 line-through'
            : modelValue === item.date
              ? 'cursor-pointer border-[#F0C97A] bg-gradient-to-b from-[#F0C97A]/30 to-[#E6A4B4]/20 text-white shadow-[0_0_18px_rgba(240,201,122,0.28)]'
              : 'cursor-pointer border-[#F0C97A]/22 bg-[#231936]/80 text-white/95 hover:border-[#F0C97A]/65 hover:bg-[#2E2146] active:scale-95',
        ]"
        @click="item.available && $emit('update:modelValue', item.date)"
      >
        <span
          class="text-[10px] font-medium uppercase tracking-wider"
          :class="modelValue === item.date ? 'text-[#F3D578]' : 'text-[#B9A68C]'"
        >
          {{ item.dayLabel }}
        </span>
        <span class="mt-0.5 font-editorial text-2xl leading-none font-semibold">
          {{ getDayNumber(item.date) }}
        </span>
        <span class="mt-0.5 text-[10px] text-[#B9A68C]/80">
          {{ item.available ? getShortMonth(item.formattedDate) : 'Yopiq' }}
        </span>
      </button>
    </div>
  </div>
</template>
