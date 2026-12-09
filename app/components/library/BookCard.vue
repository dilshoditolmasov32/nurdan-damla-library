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
    class="group relative block w-[192px] sm:w-[218px] aspect-[3/4] rounded-2xl text-left transition-shadow duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F73028] cursor-pointer select-none"
    :class="isCentered ? 'book-shadow ring-2 ring-[#F73028]' : 'shadow-[0_14px_28px_rgba(12,2,3,0.72)]'"
    @click="$emit('select', book)"
  >
    <!-- Book Cover Image Frame -->
    <div class="relative h-full w-full overflow-hidden rounded-2xl border border-[#F73028]/35 bg-[#FFF9F8]">
      <img
        :src="book.cover"
        :alt="book.title"
        loading="eager"
        decoding="async"
        draggable="false"
        class="h-full w-full object-cover transition-transform duration-700 ease-out"
        :class="isCentered ? 'group-hover:scale-[1.03]' : ''"
      />

      <!-- Subtle edge vignette -->
      <div
        class="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_0_20px_rgba(22,7,8,0.2)]"
        aria-hidden="true"
      />

      <!-- Soft crimson sheen on active book -->
      <div
        v-if="isCentered"
        class="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#160708]/8 via-transparent to-[#F73028]/10"
        aria-hidden="true"
      />
    </div>

    <!-- Delivered Crimson Badge (Book 1 — Hazrati Zaynab) -->
    <div
      v-if="book.delivered"
      class="absolute -top-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded-full border border-[#FF9B96]/75 bg-gradient-to-r from-[#F73028] to-[#C81B14] px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white shadow-[0_6px_18px_rgba(12,2,3,0.7),0_0_16px_rgba(247,48,40,0.5)]"
    >
      <Check class="h-3 w-3 text-white" aria-hidden="true" />
      <span>{{ book.deliveredLabel || 'Yetkazilgan ✓' }}</span>
    </div>
  </button>
</template>
