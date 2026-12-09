<script setup lang="ts">
import { CheckCircle2 } from 'lucide-vue-next'
import type { Book } from '~/types/book'

interface Props {
  book: Book
  isCentered: boolean
}

const props = defineProps<Props>()

defineEmits<{
  select: [book: Book]
}>()

const badgeLabel = computed(() => {
  const raw = props.book.deliveredLabel || 'Yetkazilgan'
  return raw.replace(/\s*✓$/, '').trim()
})
</script>

<template>
  <button
    type="button"
    :aria-label="`${book.title}${book.delivered ? ' — ' + badgeLabel : ''}`"
    class="group relative block w-[156px] sm:w-[190px] lg:w-[216px] aspect-[3/4.08] rounded-xl text-left transition-shadow duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0C882] cursor-pointer select-none"
    :class="isCentered ? 'library-book-active-glow' : 'library-book-side-shadow'"
    @click="$emit('select', book)"
  >
    <!-- Book Cover Image Frame (cropped cleanly to fill edge-to-edge without studio margin) -->
    <div
      class="relative h-full w-full overflow-hidden rounded-xl border bg-[#FBF7F0]"
      :class="isCentered ? 'border-[#FFE8B4]/85' : 'border-[#E6BE7C]/35'"
    >
      <img
        :src="book.cover"
        :alt="book.title"
        loading="eager"
        decoding="async"
        draggable="false"
        class="h-full w-full scale-[1.22] object-cover object-[51%_48%] transition-transform duration-700 ease-out"
        :class="isCentered ? 'group-hover:scale-[1.26]' : ''"
      />

      <!-- Realistic book spine crease & warm highlight along left edge -->
      <div
        class="pointer-events-none absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-black/26 via-white/22 to-transparent"
        aria-hidden="true"
      />

      <!-- Subtle warm golden rim light on centered book -->
      <div
        v-if="isCentered"
        class="pointer-events-none absolute inset-0 rounded-xl shadow-[inset_0_0_18px_rgba(255,232,174,0.34)]"
        aria-hidden="true"
      />
      <div
        v-else
        class="pointer-events-none absolute inset-0 rounded-xl bg-[#071020]/14 shadow-[inset_0_0_16px_rgba(4,8,16,0.35)]"
        aria-hidden="true"
      />
    </div>

    <!-- Emerald Green Pill Badge (Book 1 — Hazrati Zaynab) -->
    <div
      v-if="book.delivered"
      class="absolute -top-3 right-2 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#A8F5B2]/75 bg-gradient-to-r from-[#2D8D3D] via-[#1F702F] to-[#175724] px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.02em] text-white shadow-[0_6px_18px_rgba(0,0,0,0.55),0_0_18px_rgba(46,176,78,0.48)] sm:px-3 sm:text-[11.5px]"
    >
      <CheckCircle2 class="h-3.5 w-3.5 shrink-0 text-[#DCFFE1]" aria-hidden="true" />
      <span>{{ badgeLabel }}</span>
    </div>
  </button>
</template>
