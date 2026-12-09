<script setup lang="ts">
import { gsap } from 'gsap'
import type { Book } from '~/types/book'
import type { Booking } from '~/types/booking'

interface Props {
  visitorName: string
  books: readonly Book[]
  activeIndex: number
  currentBooking: Booking | null
}

defineProps<Props>()

defineEmits<{
  'update:activeIndex': [index: number]
  openBook: [book: Book]
  openBookmark: []
  viewInvitation: []
}>()

const sceneRef = ref<HTMLElement | null>(null)
let sceneCtx: gsap.Context | null = null

onMounted(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReducedMotion || !sceneRef.value) return

  sceneCtx = gsap.context(() => {
    gsap.from('.library-fade-up', {
      y: 16,
      opacity: 0,
      duration: 0.8,
      stagger: 0.12,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    })
  }, sceneRef.value)
})

onBeforeUnmount(() => {
  sceneCtx?.revert()
})
</script>

<template>
  <section
    ref="sceneRef"
    aria-label="Sehrli kutubxona"
    class="relative z-10 flex min-h-[100dvh] w-full flex-col justify-center gap-5 overflow-x-clip px-3 py-10 sm:px-6 sm:py-12"
  >
    <!-- Soft romantic midnight-plum arch glow backdrop -->
    <div
      class="pointer-events-none absolute top-0 left-1/2 -z-10 h-[380px] w-[min(92vw,520px)] -translate-x-1/2 rounded-b-full border-x border-b border-[#E6A4B4]/16 bg-gradient-to-b from-[#25193A]/50 via-[#19112A]/25 to-transparent"
      aria-hidden="true"
    />

    <!-- Top Personalized Header -->
    <header class="library-fade-up mx-auto w-full max-w-md px-3 text-center">
      <h1 class="font-editorial text-[32px] leading-[1.16] font-semibold text-white sm:text-[40px]">
        Xush kelibsiz, <span class="gold-foil-text">{{ visitorName }}</span>!
      </h1>
      <p class="mx-auto mt-2.5 max-w-[340px] text-[14.5px] leading-relaxed text-[#DDD4E8] sm:text-[15.5px]">
        Bu kichik kutubxonada siz uchun bir nechta hikoyalar yashiringan.
      </p>
    </header>

    <!-- Interactive 5-Book Circular Carousel -->
    <div class="library-fade-up py-1">
      <LibraryBookCarousel
        :books="books"
        :active-index="activeIndex"
        @update:active-index="$emit('update:activeIndex', $event)"
        @open-book="$emit('openBook', $event)"
      />
    </div>
  </section>
</template>
