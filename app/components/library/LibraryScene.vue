<script setup lang="ts">
import { gsap } from 'gsap'
import { Bookmark, Sparkles, CalendarCheck } from 'lucide-vue-next'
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
      y: 18,
      opacity: 0,
      duration: 0.85,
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
    class="relative z-10 flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden px-3 pt-16 pb-24 sm:px-6 sm:pt-18 sm:pb-24"
  >
    <!-- Subtle architectural library arch & warm lamp backdrop -->
    <div
      class="pointer-events-none absolute top-0 left-1/2 -z-10 h-[380px] w-[min(92vw,520px)] -translate-x-1/2 rounded-b-full border-x border-b border-[#D4AF37]/12 bg-gradient-to-b from-[#291D16]/45 via-[#1F1611]/25 to-transparent"
      aria-hidden="true"
    />

    <!-- Top Personalized Header -->
    <header class="library-fade-up mx-auto w-full max-w-md px-3 text-center">
      <p class="text-[11px] font-medium tracking-[0.26em] text-[#D4AF37]/80 uppercase">
        Nurdan Damla · Sehrli Kutubxona
      </p>
      <h1 class="mt-2 font-editorial text-[30px] leading-[1.15] font-medium text-[#F4E9D5] sm:text-[38px]">
        Xush kelibsiz, <span class="gold-foil-text">{{ visitorName }}</span>!
      </h1>
      <p class="mx-auto mt-2 max-w-[330px] text-[13.5px] leading-relaxed text-[#B9A68C] sm:text-sm">
        Bu kichik kutubxonada siz uchun bir nechta hikoyalar yashiringan.
      </p>
    </header>

    <!-- Interactive 5-Book Circular Carousel -->
    <div class="library-fade-up my-auto py-3">
      <LibraryBookCarousel
        :books="books"
        :active-index="activeIndex"
        @update:active-index="$emit('update:activeIndex', $event)"
        @open-book="$emit('openBook', $event)"
      />
    </div>

    <!-- Independent Secret Golden Bookmark Entry -->
    <footer class="library-fade-up mx-auto mt-2 w-full max-w-[380px] px-2">
      <!-- If visitor already has a confirmed invitation, offer quick access -->
      <button
        v-if="currentBooking?.status === 'confirmed'"
        type="button"
        class="group relative flex min-h-[60px] w-full items-center justify-between gap-3 overflow-hidden rounded-2xl border border-[#D4AF37]/55 bg-gradient-to-r from-[#2D2014]/95 via-[#3B2A17]/90 to-[#291D16]/95 px-4 py-3 text-left shadow-[0_10px_28px_rgba(0,0,0,0.55),0_0_22px_rgba(212,175,55,0.18)] transition-all duration-300 hover:border-[#E8C868] active:scale-[0.985] cursor-pointer"
        @click="$emit('viewInvitation')"
      >
        <div class="flex items-center gap-3">
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#E8C868]">
            <CalendarCheck class="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p class="font-editorial text-lg leading-tight font-medium text-[#F4E9D5]">
              Oltin taklifnomangiz tayyor
            </p>
            <p class="text-xs text-[#D4AF37]/90">
              {{ currentBooking.selectedDate }} · {{ currentBooking.selectedTime }}
            </p>
          </div>
        </div>
        <Sparkles class="h-4 w-4 shrink-0 text-[#D4AF37] transition-transform duration-300 group-hover:scale-110" aria-hidden="true" />
      </button>

      <!-- Default Mysterious Golden Bookmark Card -->
      <button
        v-else
        type="button"
        class="group relative flex min-h-[62px] w-full items-center justify-between gap-3 overflow-hidden rounded-2xl border border-[#D4AF37]/45 bg-gradient-to-r from-[#261B13]/95 via-[#332315]/90 to-[#231811]/95 px-4 py-3 text-left shadow-[0_12px_30px_rgba(0,0,0,0.6),0_0_24px_rgba(212,175,55,0.14)] transition-all duration-300 hover:border-[#D4AF37]/85 hover:shadow-[0_12px_32px_rgba(0,0,0,0.65),0_0_32px_rgba(212,175,55,0.28)] active:scale-[0.985] cursor-pointer"
        @click="$emit('openBookmark')"
      >
        <!-- Soft shimmer accent -->
        <div
          class="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-[#D4AF37]/15 blur-xl transition-opacity duration-500 group-hover:opacity-100"
          aria-hidden="true"
        />

        <div class="flex items-center gap-3.5">
          <div
            class="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/55 bg-gradient-to-b from-[#D4AF37]/25 to-[#8C6A1B]/15 text-[#F1D274] shadow-[inset_0_1px_4px_rgba(255,240,190,0.25)]"
          >
            <Bookmark class="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p class="flex items-center gap-1.5 text-[10px] font-medium tracking-[0.2em] text-[#D4AF37] uppercase">
              <span>Sirli xatcho‘p</span>
            </p>
            <p class="mt-0.5 font-editorial text-[19px] leading-tight font-medium text-[#F4E9D5]">
              {{
                currentBooking?.response === 'declined'
                  ? 'Sovg‘a taklifiga qaytish'
                  : 'Oltin xatcho‘pni oching'
              }}
            </p>
          </div>
        </div>

        <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 text-[#E7C664] transition-transform duration-300 group-hover:translate-x-0.5">
          <Sparkles class="h-4 w-4" aria-hidden="true" />
        </span>
      </button>
    </footer>
  </section>
</template>
