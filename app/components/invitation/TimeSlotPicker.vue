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
            ? 'cursor-not-allowed border-white/8 bg-[#120D1D]/65 text-[#DDD4E8]/35'
            : modelValue === slot.time
              ? 'cursor-pointer border-[#FFF0C4] bg-gradient-to-r from-[#F3D28B] via-[#E8BA6A] to-[#E6A4B4] font-semibold text-[#170F22] shadow-[0_6px_18px_rgba(240,201,122,0.34)]'
              : 'cursor-pointer border-[#F0C97A]/25 bg-[#231936]/80 font-medium text-white hover:border-[#F0C97A]/65 hover:bg-[#2E2146] active:scale-95',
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
