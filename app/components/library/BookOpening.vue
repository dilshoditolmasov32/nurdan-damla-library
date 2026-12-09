<script setup lang="ts">
import { gsap } from 'gsap'
import { ArrowLeft, ArrowRight, Gift, Sparkles } from 'lucide-vue-next'
import type { Book } from '~/types/book'

interface Props {
  book: Book
  visitorName: string
}

defineProps<Props>()

const emit = defineEmits<{
  back: []
  openBookmark: []
}>()

const isAnimationDone = ref(false)

const stageRef = ref<HTMLElement | null>(null)
const bookShellRef = ref<HTMLElement | null>(null)
const coverFlapRef = ref<HTMLElement | null>(null)
const turningLeafRef = ref<HTMLElement | null>(null)
const pageShadowSweepRef = ref<HTMLElement | null>(null)

let openTl: gsap.core.Timeline | null = null

onMounted(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (prefersReducedMotion) {
    isAnimationDone.value = true
    return
  }

  openTl = gsap.timeline({
    onComplete: () => {
      isAnimationDone.value = true
    },
  })

  gsap.set('.book-reveal-item', { opacity: 0, y: 12 })

  openTl
    // Step 1: Book rises gracefully from the mahogany library table
    .fromTo(
      bookShellRef.value,
      { scale: 0.86, y: 36, opacity: 0, rotateX: 8 },
      { scale: 1, y: 0, opacity: 1, rotateX: 0, duration: 0.62, ease: 'power3.out' },
    )
    // Step 2: 3D Hardcover front cover turns smoothly open around the spine
    .to(
      coverFlapRef.value,
      {
        rotateY: -172,
        duration: 1.12,
        ease: 'power2.inOut',
      },
      'turn',
    )
    // Step 3: Delicate inner cream parchment leaf glides open right behind the cover
    .to(
      turningLeafRef.value,
      {
        rotateY: -176,
        duration: 1.05,
        ease: 'power2.inOut',
      },
      'turn+=0.22',
    )
    // Soft moving page shadow sweeps across the opened parchment
    .fromTo(
      pageShadowSweepRef.value,
      { opacity: 0.55, xPercent: 0 },
      { opacity: 0, xPercent: -95, duration: 0.95, ease: 'power2.out' },
      'turn+=0.25',
    )
    // Fade out turned flaps cleanly once laid flat
    .to(
      [coverFlapRef.value, turningLeafRef.value],
      {
        opacity: 0,
        duration: 0.35,
        ease: 'power1.out',
      },
      'turn+=1.05',
    )
    // Gently reveal typography & biographical sections on the open pages
    .to(
      '.book-reveal-item',
      {
        opacity: 1,
        y: 0,
        duration: 0.55,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      },
      'turn+=0.62',
    )
})

onBeforeUnmount(() => {
  openTl?.kill()
})

const handleBack = () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReducedMotion || !bookShellRef.value) {
    emit('back')
    return
  }
  gsap.to(bookShellRef.value, {
    scale: 0.93,
    opacity: 0,
    y: 18,
    duration: 0.34,
    ease: 'power2.in',
    onComplete: () => emit('back'),
  })
}

const handleTakeBook = () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReducedMotion || !bookShellRef.value) {
    emit('openBookmark')
    return
  }
  gsap.to(bookShellRef.value, {
    scale: 1.02,
    opacity: 0,
    y: -12,
    duration: 0.32,
    ease: 'power2.in',
    onComplete: () => emit('openBookmark'),
  })
}
</script>

<template>
  <section
    ref="stageRef"
    aria-label="Kitob sahifasi va buyuk siymo haqida ma’lumot"
    class="relative z-30 flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#060E1C] px-3.5 py-7 text-white sm:px-6 sm:py-10 lg:px-10"
  >
    <!-- =====================================================================
         COHESIVE MIDNIGHT ARCHWAY & WARM LANTERN-LIT LIBRARY BACKDROP
         ===================================================================== -->
    <div class="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div
        class="absolute inset-0 bg-[radial-gradient(ellipse_78%_68%_at_50%_28%,rgba(22,48,92,0.56)_0%,rgba(9,20,38,0.92)_54%,rgba(4,9,18,1)_100%)]"
      />
      <!-- Warm lantern halo behind open book -->
      <div
        class="absolute top-[46%] left-1/2 h-[380px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E8A348]/20 blur-[110px] lg:h-[500px] lg:w-[760px]"
      />
      <!-- Polished dark mahogany table plane along bottom -->
      <div
        class="absolute inset-x-0 bottom-0 h-[28%] bg-[linear-gradient(180deg,rgba(6,14,28,0)_0%,rgba(26,13,7,0.72)_38%,rgba(36,18,9,0.95)_75%,rgba(14,7,4,0.99)_100%)]"
      />
      <!-- Luminous Golden Islamic Ogee Archway -->
      <svg
        class="absolute inset-x-0 top-0 mx-auto h-[74%] w-full max-w-[1180px] opacity-65"
        viewBox="0 0 1180 620"
        fill="none"
        preserveAspectRatio="xMidYMin slice"
      >
        <defs>
          <linearGradient id="open-arch-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#C88A38" stop-opacity="0.2" />
            <stop offset="50%" stop-color="#FFE6AE" stop-opacity="0.85" />
            <stop offset="100%" stop-color="#C88A38" stop-opacity="0.2" />
          </linearGradient>
        </defs>
        <path
          d="M120 620 V240 C120 150, 200 96, 332 64 C444 38, 530 20, 590 4 C650 20, 736 38, 848 64 C980 96, 1060 150, 1060 240 V620"
          stroke="url(#open-arch-gold)"
          stroke-width="2.5"
        />
        <path
          d="M146 620 V248 C146 168, 220 116, 344 86 C450 60, 532 42, 590 26 C648 42, 730 60, 836 86 C960 116, 1034 168, 1034 248 V620"
          stroke="url(#open-arch-gold)"
          stroke-width="1"
          stroke-opacity="0.5"
        />
      </svg>
    </div>

    <!-- =====================================================================
         3D OPEN BOOK SPREAD CONTAINER
         ===================================================================== -->
    <div
      ref="bookShellRef"
      class="book-open-perspective relative z-10 mx-auto w-full max-w-[460px] lg:max-w-[920px]"
    >
      <!-- Subtle Dark-Walnut & Gold Hardcover Outer Rim Behind Pages -->
      <div
        class="relative rounded-[22px] border border-[#D9A75A]/45 bg-gradient-to-br from-[#2B170B] via-[#1C0F07] to-[#120904] p-1.5 shadow-[0_32px_80px_rgba(0,0,0,0.85),0_0_52px_rgba(232,178,86,0.2)] sm:p-2.5"
      >
        <!-- OPEN IVORY PARCHMENT BOOK SPREAD -->
        <article
          class="book-parchment-gold book-page-stack-right relative overflow-hidden rounded-[16px] border border-[#CFA058]/50 text-[#26180E]"
        >
          <!-- Left Spine Shadow on Mobile -->
          <div
            class="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-[#5A3412]/22 via-[#8C5B26]/8 to-transparent lg:hidden"
            aria-hidden="true"
          />

          <!-- Center Spine Gutter Shadow on Desktop Two-Page Spread -->
          <div
            class="book-gutter-shadow pointer-events-none hidden lg:block absolute inset-y-0 left-1/2 z-10 w-16 -translate-x-1/2"
            aria-hidden="true"
          />

          <!-- Inner Gilded Hairline Frame -->
          <div
            class="pointer-events-none absolute inset-2.5 rounded-[12px] border border-[#C69244]/30 sm:inset-3.5"
            aria-hidden="true"
          />

          <!-- Moving Page Shadow Sweep during Opening Animation -->
          <div
            v-if="!isAnimationDone"
            ref="pageShadowSweepRef"
            class="pointer-events-none absolute inset-0 z-20 bg-gradient-to-r from-[#2A1506]/45 via-[#2A1506]/18 to-transparent"
            aria-hidden="true"
          />

          <!-- TWO-PAGE SPREAD GRID (1 column mobile, balanced 2-page open book desktop) -->
          <div class="relative z-10 grid grid-cols-1 lg:grid-cols-2 lg:items-center">
            <!-- ==================== LEFT PAGE: COVER & FIGURE IDENTITY ==================== -->
            <div
              class="flex flex-col justify-center p-5 pb-3 sm:p-7 sm:pb-4 lg:items-center lg:p-10 lg:pr-12 lg:text-center"
            >
              <div class="book-reveal-item flex items-start gap-4 lg:flex-col lg:items-center lg:gap-4">
                <div
                  class="relative h-[96px] w-[72px] shrink-0 overflow-hidden rounded-lg border border-[#C89444]/65 bg-[#FBF6EC] shadow-[0_10px_22px_rgba(38,24,14,0.25)] sm:h-[112px] sm:w-[84px] lg:h-[215px] lg:w-[162px] lg:rounded-xl"
                >
                  <img
                    :src="book.cover"
                    :alt="book.title"
                    class="h-full w-full scale-[1.22] object-cover object-[51%_48%]"
                  />
                </div>

                <div class="min-w-0 flex-1 lg:flex-initial">
                  <h1 class="font-editorial text-[26px] leading-[1.12] font-bold text-[#1F1209] sm:text-[31px] lg:text-[34px]">
                    {{ book.title }}
                  </h1>
                  <p class="mt-1 text-[13px] font-semibold text-[#7A4D18] sm:text-[14px]">
                    {{ book.biography.fullName }}
                  </p>
                  <p class="mt-1 text-[12px] leading-snug text-[#6A4C32] sm:text-[12.5px]">
                    {{ book.biography.era }}
                  </p>
                </div>
              </div>

              <!-- Ornate Gold Divider -->
              <div
                class="book-reveal-item mt-4 flex w-full items-center gap-2.5 lg:my-5 lg:max-w-[260px]"
                aria-hidden="true"
              >
                <span class="h-px flex-1 bg-gradient-to-r from-[#C89444]/55 to-transparent" />
                <Sparkles class="h-3.5 w-3.5 text-[#B67A28]" />
                <span class="h-px flex-1 bg-gradient-to-l from-[#C89444]/55 to-transparent" />
              </div>

              <!-- Desktop Left-Page Quote -->
              <blockquote
                class="book-reveal-item hidden lg:block rounded-xl border-l-[3px] border-[#C68A35] bg-gradient-to-r from-[#F3E1BD]/72 to-[#FAF1DC]/45 px-4 py-3 text-left font-editorial text-[16px] leading-snug italic text-[#38210E]"
              >
                {{ book.biography.legacyQuote }}
              </blockquote>
            </div>

            <!-- ==================== RIGHT PAGE: BIOGRAPHICAL STORY ==================== -->
            <div
              class="flex flex-col justify-center p-5 pt-2 sm:p-7 sm:pt-3 lg:p-10 lg:pl-12"
            >
              <div class="book-gold-scroll lg:max-h-[450px] lg:overflow-y-auto lg:pr-1.5">
                <div class="book-reveal-item flex items-center gap-2">
                  <span class="h-1.5 w-1.5 rotate-45 bg-[#C28430]" aria-hidden="true" />
                  <h2 class="font-editorial text-[21px] font-semibold text-[#1F1209] sm:text-[23px]">
                    Buyuk siymo hayoti va ibrati
                  </h2>
                </div>

                <div class="book-reveal-item mt-3 space-y-3 text-[14.2px] leading-[1.74] text-[#332013] sm:text-[14.8px]">
                  <p v-for="(paragraph, pIdx) in book.biography.story" :key="pIdx">
                    {{ paragraph }}
                  </p>
                </div>

                <!-- Mobile Quote right below story -->
                <blockquote
                  class="book-reveal-item lg:hidden mt-4 rounded-xl border-l-[3px] border-[#C68A35] bg-gradient-to-r from-[#F3E1BD]/72 to-[#FAF1DC]/45 px-4 py-3 font-editorial text-[15.5px] leading-snug italic text-[#38210E] sm:text-[16.5px]"
                >
                  {{ book.biography.legacyQuote }}
                </blockquote>
              </div>
            </div>
          </div>

          <!-- ==================== 3D SMOOTH TURNING PAPER LEAF OVERLAY ==================== -->
          <div
            v-if="!isAnimationDone"
            ref="turningLeafRef"
            aria-hidden="true"
            class="pointer-events-none absolute inset-0 z-30 origin-left rounded-[16px] border border-[#D8B474]/60 bg-gradient-to-r from-[#F2E2C2] via-[#FDF6E7] to-[#EFE0C0] shadow-[14px_0_32px_rgba(0,0,0,0.34)] preserve-3d lg:left-1/2 lg:w-1/2"
          />
        </article>

        <!-- ==================== 3D SMOOTH OPENING HARDCOVER FLAP ==================== -->
        <div
          v-if="!isAnimationDone"
          ref="coverFlapRef"
          aria-hidden="true"
          class="pointer-events-none absolute inset-1.5 z-40 origin-left rounded-[16px] preserve-3d sm:inset-2.5 lg:left-1/2 lg:right-2.5"
        >
          <!-- Front Face of Hardcover (Luxury Framed Collector Cover — never crops or stretches!) -->
          <div
            class="backface-hidden absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-[16px] border-2 border-[#E6BE78]/75 bg-gradient-to-br from-[#102240] via-[#0A162B] to-[#060E1C] p-6 shadow-[0_24px_54px_rgba(0,0,0,0.85)] sm:p-8"
          >
            <!-- Left Book Spine Ridges & Gold Foil Binding Line -->
            <div class="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-black/55 via-[#E5BC7C]/15 to-transparent" />
            <div class="pointer-events-none absolute inset-y-3 left-6 w-px bg-[#E5BC7C]/35" />
            <!-- Inner Ornate Gold Cover Frame -->
            <div class="pointer-events-none absolute inset-3 rounded-[11px] border border-[#E5BC7C]/35" />

            <!-- Crisp Exact-Aspect Book Cover Artwork (zero cut-off on any mobile/desktop height) -->
            <div
              class="relative z-10 w-[72%] max-w-[235px] aspect-[3/4.08] overflow-hidden rounded-xl border border-[#FFE4A8]/75 bg-[#FBF6EC] shadow-[0_18px_38px_rgba(0,0,0,0.72),0_0_28px_rgba(235,184,96,0.28)]"
            >
              <img
                :src="book.cover"
                :alt="book.title"
                class="h-full w-full scale-[1.22] object-cover object-[51%_48%]"
              />
              <div class="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/25 via-white/20 to-transparent" />
            </div>

            <!-- Subtle Gold Foil Title Caption on Cover -->
            <p class="relative z-10 mt-5 font-editorial text-lg font-semibold tracking-wide text-[#F6D596]">
              {{ book.title }}
            </p>
            <p class="relative z-10 mt-0.5 text-[11px] tracking-[0.22em] text-[#D8C29E]/80 uppercase">
              Nurdan Damla
            </p>
          </div>

          <!-- Back Face of Hardcover (Royal Navy & Gold Endpaper visible past 90deg) -->
          <div
            class="backface-hidden absolute inset-0 flex items-center justify-center rounded-[16px] border border-[#E5B870]/55 bg-gradient-to-br from-[#0F203B] via-[#091426] to-[#060D1A] p-6"
            style="transform: rotateY(180deg);"
          >
            <div class="flex h-full w-full items-center justify-center rounded-xl border border-[#E5B870]/35">
              <span class="font-editorial text-xl tracking-[0.18em] text-[#E8BE78]/75 uppercase">
                Nurdan Damla
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- =====================================================================
           ACTION CONTROLS BELOW OPEN BOOK
           ===================================================================== -->
      <div
        class="mt-6 flex w-full flex-col-reverse items-center justify-between gap-3 sm:flex-row sm:gap-4"
      >
        <button
          type="button"
          class="inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-full border border-[#E5BC7C]/60 bg-[#0B172B]/82 px-6 text-[14.5px] font-medium text-[#FCEBD0] shadow-[0_10px_26px_rgba(0,0,0,0.5)] backdrop-blur-sm transition-all duration-300 hover:border-[#F8D99B] hover:bg-[#142542] active:scale-[0.98] cursor-pointer sm:w-auto sm:min-w-[205px]"
          @click="handleBack"
        >
          <ArrowLeft class="h-4 w-4 text-[#F0C882]" aria-hidden="true" />
          <span>Javonga qaytish</span>
        </button>

        <button
          type="button"
          class="welcome-gold-cta welcome-cta-sheen relative inline-flex h-[56px] w-full items-center justify-center gap-2.5 overflow-hidden rounded-full px-8 text-[16.5px] font-semibold tracking-[0.01em] text-white transition-all duration-300 active:scale-[0.985] cursor-pointer sm:w-auto sm:min-w-[270px]"
          @click="handleTakeBook"
        >
          <Gift class="h-5 w-5 shrink-0 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]" aria-hidden="true" />
          <span class="drop-shadow-[0_1px_2px_rgba(0,0,0,0.32)]">Kitobni olish</span>
          <ArrowRight class="h-4.5 w-4.5 shrink-0 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]" aria-hidden="true" />
        </button>
      </div>
    </div>
  </section>
</template>
