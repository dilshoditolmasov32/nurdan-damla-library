<script setup lang="ts">
import { Check } from 'lucide-vue-next'
import type { Book } from '~/types/book'

interface Props {
  book: Book
  isCentered: boolean
}

defineProps<Props>()

defineEmits<{
  select: [book: Book]
}>()
</script>

<template>
  <button
    type="button"
    :aria-label="`${book.title}${book.delivered ? ' — Yetkazilgan' : ''}`"
    class="group relative block w-[192px] sm:w-[216px] aspect-[3/4] rounded-2xl text-left transition-shadow duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37] cursor-pointer select-none"
    :class="isCentered ? 'book-shadow ring-1 ring-[#D4AF37]/55' : 'shadow-[0_14px_28px_rgba(0,0,0,0.68)]'"
    @click="$emit('select', book)"
  >
    <!-- Book Cover Image Frame -->
    <div class="relative h-full w-full overflow-hidden rounded-2xl border border-[#D4AF37]/25 bg-[#F2ECE2]">
      <img
        :src="book.cover"
        :alt="book.title"
        loading="eager"
        decoding="async"
        draggable="false"
        class="h-full w-full object-cover transition-transform duration-700 ease-out"
        :class="isCentered ? 'group-hover:scale-[1.03]' : ''"
      />

      <!-- Subtle warm dark-academia edge vignette so light book studio backdrops blend naturally -->
      <div
        class="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_0_24px_rgba(23,18,15,0.28)]"
        aria-hidden="true"
      />

      <!-- Soft golden sheen on active book -->
      <div
        v-if="isCentered"
        class="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#17120F]/10 via-transparent to-[#D4AF37]/10"
        aria-hidden="true"
      />
    </div>

    <!-- Delivered Golden Badge (Book 1 — Hazrati Zaynab) -->
    <div
      v-if="book.delivered"
      class="absolute -top-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded-full border border-[#F6E299]/75 bg-gradient-to-r from-[#2D2014] via-[#3A2815] to-[#291D16] px-2.5 py-1 text-[11px] font-medium tracking-wide text-[#F3D578] shadow-[0_6px_16px_rgba(0,0,0,0.65),0_0_14px_rgba(212,175,55,0.3)]"
    >
      <Check class="h-3 w-3 text-[#D4AF37]" aria-hidden="true" />
      <span>{{ book.deliveredLabel || 'Yetkazilgan ✓' }}</span>
    </div>
  </button>
</template>
