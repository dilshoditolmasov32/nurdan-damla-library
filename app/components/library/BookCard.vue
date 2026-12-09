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
    class="group relative block w-[192px] sm:w-[218px] aspect-[3/4] rounded-2xl text-left transition-shadow duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0C97A] cursor-pointer select-none"
    :class="isCentered ? 'book-shadow ring-2 ring-[#F0C97A]/65' : 'shadow-[0_14px_28px_rgba(5,3,12,0.7)]'"
    @click="$emit('select', book)"
  >
    <!-- Book Cover Image Frame -->
    <div class="relative h-full w-full overflow-hidden rounded-2xl border border-[#F0C97A]/28 bg-[#F9F5F0]">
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
        class="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_0_22px_rgba(15,12,24,0.22)]"
        aria-hidden="true"
      />

      <!-- Soft champagne/rose sheen on active book -->
      <div
        v-if="isCentered"
        class="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#0F0C18]/8 via-transparent to-[#F0C97A]/10"
        aria-hidden="true"
      />
    </div>

    <!-- Delivered Golden Badge (Book 1 — Hazrati Zaynab) -->
    <div
      v-if="book.delivered"
      class="absolute -top-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded-full border border-[#FFF0C4]/75 bg-gradient-to-r from-[#241738] via-[#34204D] to-[#241738] px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#F7DFA5] shadow-[0_6px_18px_rgba(5,3,12,0.7),0_0_14px_rgba(240,201,122,0.35)]"
    >
      <Check class="h-3 w-3 text-[#F0C97A]" aria-hidden="true" />
      <span>{{ book.deliveredLabel || 'Yetkazilgan ✓' }}</span>
    </div>
  </button>
</template>
