<script setup lang="ts">
import { Clock } from 'lucide-vue-next'
import type { TimeSlot } from '~/types/booking'

interface Props {
  slots: readonly TimeSlot[]
  modelValue: string | null
}

defineProps<Props>()

defineEmits<{
  'update:modelValue': [time: string]
}>()
</script>

<template>
  <div class="w-full">
    <div class="mb-3 flex items-center justify-between">
      <h2 class="flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-[#D4AF37] uppercase">
        <Clock class="h-3.5 w-3.5" aria-hidden="true" />
        <span>Vaqtni tanlang</span>
      </h2>
      <div class="flex items-center gap-3 text-[11px] text-[#B9A68C]">
        <span class="inline-flex items-center gap-1">
          <span class="h-2 w-2 rounded-full bg-[#D4AF37]" />
          Bo‘sh
        </span>
        <span class="inline-flex items-center gap-1 opacity-55">
          <span class="h-2 w-2 rounded-full bg-[#B9A68C]/40" />
          Band
        </span>
      </div>
    </div>

    <div
      role="radiogroup"
      aria-label="Olib ketish vaqti"
      class="grid grid-cols-3 gap-2.5 sm:grid-cols-4"
    >
      <button
        v-for="slot in slots"
        :key="slot.time"
        type="button"
        role="radio"
        :aria-checked="modelValue === slot.time"
        :disabled="!slot.available"
        :aria-label="`${slot.time}${slot.available ? ' — Bo‘sh' : ' — Band'}`"
        class="flex min-h-[48px] flex-col items-center justify-center rounded-xl border px-3 py-2 text-sm transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
        :class="[
          !slot.available
            ? 'cursor-not-allowed border-[#F4E9D5]/8 bg-[#18110E]/60 text-[#B9A68C]/35'
            : modelValue === slot.time
              ? 'cursor-pointer border-[#F1D274] bg-gradient-to-b from-[#E0BD56] to-[#B88F22] font-semibold text-[#17120F] shadow-[0_6px_18px_rgba(212,175,55,0.32)]'
              : 'cursor-pointer border-[#D4AF37]/25 bg-[#291D16]/80 font-medium text-[#F4E9D5] hover:border-[#D4AF37]/65 hover:bg-[#33241B] active:scale-95',
        ]"
        @click="slot.available && $emit('update:modelValue', slot.time)"
      >
        <span class="tabular-nums">{{ slot.time }}</span>
        <span
          v-if="!slot.available"
          class="text-[9.5px] uppercase tracking-wider text-[#B9A68C]/45"
        >
          Band
        </span>
      </button>
    </div>
  </div>
</template>
