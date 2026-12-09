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

const isReaderVisible = ref(false)
const isIntroDone = ref(false)

const virtualBookWrapRef = ref<HTMLElement | null>(null)
const virtualBookBodyRef = ref<HTMLElement | null>(null)
const coverFlapRef = ref<HTMLElement | null>(null)
const leafOneRef = ref<HTMLElement | null>(null)
const leafTwoRef = ref<HTMLElement | null>(null)
const coverSheenRef = ref<HTMLElement | null>(null)
const readerShellRef = ref<HTMLElement | null>(null)

let openTl: gsap.core.Timeline | null = null

onMounted(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (prefersReducedMotion) {
    isIntroDone.value = true
    isReaderVisible.value = true
    return
  }

  openTl = gsap.timeline()

  // Initial 3D virtual book closed state
  gsap.set(virtualBookBodyRef.value, { scale: 0.84, y: 34, rotateY: -14, rotateX: 6, opacity: 0 })
  gsap.set([coverFlapRef.value, leafOneRef.value, leafTwoRef.value], { rotateY: 0 })

  openTl
    // 1. Real closed 3D virtual book gracefully floats into view
    .to(virtualBookBodyRef.value, {
      scale: 1,
      y: 0,
      rotateY: 0,
      rotateX: 0,
      opacity: 1,
      duration: 0.72,
      ease: 'power3.out',
    })
    // Subtle light glint sweeping across the book cover so it feels tactile & real
    .fromTo(
      coverSheenRef.value,
      { xPercent: -130, opacity: 0.5 },
      { xPercent: 180, opacity: 0, duration: 0.8, ease: 'power2.inOut' },
      '-=0.35',
    )
    // 2. Deliberate pause so user admires the full closed virtual book, then slowly turn the hardcover open
    .to(
      coverFlapRef.value,
      {
        rotateY: -172,
        duration: 1.25,
        ease: 'power2.inOut',
      },
      '+=0.12',
    )
    // Subtle organic shift of the book as cover opens
    .to(
      virtualBookBodyRef.value,
      {
        x: 12,
        scale: 1.03,
        duration: 1.25,
        ease: 'power2.inOut',
      },
      '<',
    )
    // 3. First inner parchment page turns slowly & smoothly
    .to(
      leafOneRef.value,
      {
        rotateY: -174,
        duration: 1.05,
        ease: 'power2.inOut',
      },
      '-=0.62',
    )
    // 4. Second inner parchment page glides over as we transition into the readable biography spread
    .to(
      leafTwoRef.value,
      {
        rotateY: -176,
        duration: 0.98,
        ease: 'power2.inOut',
      },
      '-=0.58',
    )
    // 5. Seamlessly dissolve virtual book into the full readable biography page
    .to(
      virtualBookWrapRef.value,
      {
        opacity: 0,
        scale: 1.08,
        duration: 0.5,
        ease: 'power2.inOut',
        onStart: () => {
          isReaderVisible.value = true
          nextTick(() => {
            if (!readerShellRef.value) return
            gsap.fromTo(
              readerShellRef.value,
              { opacity: 0, scale: 0.95, y: 14 },
              {
                opacity: 1,
                scale: 1,
                y: 0,
                duration: 0.65,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
              },
            )
            gsap.fromTo(
              '.book-reveal-item',
              { opacity: 0, y: 10 },
              {
                opacity: 1,
                y: 0,
                duration: 0.55,
                stagger: 0.06,
                delay: 0.12,
                ease: 'power2.out',
                clearProps: 'transform,opacity',
              },
            )
          })
        },
        onComplete: () => {
          isIntroDone.value = true
        },
      },
      '-=0.45',
    )
})

onBeforeUnmount(() => {
  openTl?.kill()
})

const handleBack = () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReducedMotion || !readerShellRef.value) {
    emit('back')
    return
  }
  gsap.to(readerShellRef.value, {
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
  if (prefersReducedMotion || !readerShellRef.value) {
    emit('openBookmark')
    return
  }
  gsap.to(readerShellRef.value, {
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
      <!-- Warm lantern halo behind book -->
      <div
        class="absolute top-[46%] left-1/2 h-[380px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E8A348]/22 blur-[110px] lg:h-[500px] lg:w-[760px]"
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
         STAGE 1: REALISTIC 3D VIRTUAL BOOK (FULL PHYSICAL BOOK OPENING & TURNING PAGES)
         ===================================================================== -->
    <div
      v-if="!isIntroDone"
      ref="virtualBookWrapRef"
      class="book-open-perspective fixed inset-0 z-40 flex flex-col items-center justify-center px-6 will-change-transform"
      aria-hidden="true"
    >
      <!-- Ambient warm table light directly under the floating virtual book -->
      <div
        class="pointer-events-none absolute top-[54%] left-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F0B454]/26 blur-[80px]"
      />

      <!-- TRUE PHYSICAL 3:4.08 VIRTUAL HARDCOVER BOOK -->
      <div
        ref="virtualBookBodyRef"
        class="preserve-3d relative w-[264px] aspect-[3/4.08] will-change-transform sm:w-[310px] lg:w-[348px]"
      >
        <!-- Soft Ground Contact Shadow beneath the Book -->
        <div
          class="pointer-events-none absolute -inset-x-6 -bottom-7 h-10 rounded-full bg-black/75 blur-2xl"
        />

        <!-- Realistic Layered Cream Paper Block Thickness on Right Side -->
        <div
          class="absolute inset-y-[5px] -right-[11px] w-[14px] rounded-r-md border-y border-r border-[#C8AA74]/70"
          style="
            background: repeating-linear-gradient(
              90deg,
              #FAF1DF 0px,
              #FAF1DF 1.5px,
              #D8C094 1.5px,
              #D8C094 3px
            );
            box-shadow: 6px 10px 22px rgba(0, 0, 0, 0.65);
          "
        />

        <!-- BASE OPEN PARCHMENT PAGE (Revealed after Cover & Pages Turn) -->
        <div
          class="book-parchment-gold absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-r-[14px] rounded-l-[5px] border border-[#D4A75E]/65 px-6 text-center text-[#28180D]"
        >
          <div class="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-[#5A3412]/28 via-[#8C5B26]/10 to-transparent" />
          <div class="pointer-events-none absolute inset-3 rounded-[9px] border border-[#C69244]/35" />

          <Sparkles class="h-5 w-5 text-[#B67A28]" />
          <p class="mt-3 text-[10.5px] font-bold tracking-[0.22em] text-[#9A6620] uppercase">
            Nurdan Damla
          </p>
          <p class="mt-2 font-editorial text-[26px] leading-tight font-bold text-[#1F1209]">
            {{ book.title }}
          </p>
          <p class="mt-1.5 text-[12.5px] text-[#6E4D2D]">
            {{ book.subtitle }}
          </p>
          <div class="mt-4 h-px w-20 bg-gradient-to-r from-transparent via-[#C69244]/70 to-transparent" />
          <p class="mt-4 line-clamp-3 text-[12px] leading-relaxed italic text-[#5B3D22]">
            {{ book.biography.legacyQuote }}
          </p>
        </div>

        <!-- TURNING PARCHMENT LEAF #2 (Second delicate page turn) -->
        <div
          ref="leafTwoRef"
          class="preserve-3d absolute inset-0 z-10 origin-left will-change-transform"
        >
          <!-- Front of Leaf 2 -->
          <div
            class="backface-hidden absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-r-[14px] rounded-l-[5px] border border-[#D8B474]/65 bg-gradient-to-br from-[#FFFDF8] via-[#FAF0DC] to-[#EFE0C2] px-6 text-center shadow-[10px_0_24px_rgba(0,0,0,0.28)]"
          >
            <div class="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-[#5A3412]/22 to-transparent" />
            <div class="pointer-events-none absolute inset-3 rounded-[9px] border border-[#C69244]/28" />
            <p class="font-editorial text-[15px] italic text-[#7B5224]">
              «Buyuk siymo hayoti va ibrati»
            </p>
            <div class="mt-4 space-y-2.5 w-3/4 opacity-45">
              <div class="h-1.5 w-full rounded-full bg-[#B68642]/50" />
              <div class="h-1.5 w-5/6 mx-auto rounded-full bg-[#B68642]/45" />
              <div class="h-1.5 w-11/12 mx-auto rounded-full bg-[#B68642]/40" />
              <div class="h-1.5 w-2/3 mx-auto rounded-full bg-[#B68642]/35" />
            </div>
          </div>
          <!-- Back of Leaf 2 -->
          <div
            class="backface-hidden absolute inset-0 rounded-l-[14px] rounded-r-[5px] border border-[#D8B474]/55 bg-gradient-to-bl from-[#F8EDD8] to-[#EBDCBC]"
            style="transform: rotateY(180deg);"
          />
        </div>

        <!-- TURNING PARCHMENT LEAF #1 (First title-page turn right behind hardcover) -->
        <div
          ref="leafOneRef"
          class="preserve-3d absolute inset-0 z-20 origin-left will-change-transform"
        >
          <!-- Front of Leaf 1 (Classic Book Half-Title Page) -->
          <div
            class="backface-hidden absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-r-[14px] rounded-l-[5px] border border-[#D8B474]/70 bg-gradient-to-br from-[#FFFDF7] via-[#FBF2E0] to-[#EFE1C4] px-6 text-center shadow-[12px_0_28px_rgba(0,0,0,0.34)]"
          >
            <div class="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-[#5A3412]/24 to-transparent" />
            <div class="pointer-events-none absolute inset-3.5 rounded-[9px] border border-[#C69244]/35" />
            <span class="text-[10px] font-bold tracking-[0.26em] text-[#9A6620] uppercase">
              Nurdan Damla
            </span>
            <p class="mt-2.5 font-editorial text-[24px] font-bold text-[#221309]">
              {{ book.title }}
            </p>
            <div class="my-3 flex items-center gap-2">
              <span class="h-px w-8 bg-[#C69244]/55" />
              <span class="h-1.5 w-1.5 rotate-45 bg-[#C28430]" />
              <span class="h-px w-8 bg-[#C69244]/55" />
            </div>
            <p class="text-[12px] italic text-[#724E2A]">
              {{ book.subtitle }}
            </p>
          </div>
          <!-- Back of Leaf 1 -->
          <div
            class="backface-hidden absolute inset-0 rounded-l-[14px] rounded-r-[5px] border border-[#D8B474]/55 bg-gradient-to-bl from-[#F8EDD8] to-[#EBDCBC]"
            style="transform: rotateY(180deg);"
          />
        </div>

        <!-- REAL 3D FRONT HARDCOVER (100% FULL ACTUAL BOOK COVER — ZERO EXTRA CARD!) -->
        <div
          ref="coverFlapRef"
          class="preserve-3d absolute inset-0 z-30 origin-left will-change-transform"
        >
          <!-- Front Face: Full Crisp Physical Book Cover -->
          <div
            class="backface-hidden absolute inset-0 overflow-hidden rounded-r-[14px] rounded-l-[5px] border border-[#FFE5AE]/80 bg-[#FBF6EC] shadow-[0_24px_54px_rgba(0,0,0,0.82),0_0_38px_rgba(240,184,88,0.32)]"
          >
            <img
              :src="book.cover"
              :alt="book.title"
              class="h-full w-full scale-[1.22] object-cover object-[51%_48%]"
            />
            <!-- Realistic Hardcover Spine Hinge Crease along Left Edge -->
            <div
              class="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/32 via-white/25 to-transparent"
            />
            <div
              class="pointer-events-none absolute inset-y-0 left-[14px] w-px bg-black/15"
            />
            <!-- Sweeping Glossy Light Sheen on Cover -->
            <div
              ref="coverSheenRef"
              class="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent"
            />
          </div>

          <!-- Back Face of Hardcover (Warm Cream & Gold Inside Cover Endpaper) -->
          <div
            class="backface-hidden absolute inset-0 flex items-center justify-center rounded-l-[14px] rounded-r-[5px] border border-[#D8B474]/65 bg-gradient-to-br from-[#F4E6C8] via-[#EBD8B2] to-[#DEC595] p-5 shadow-inner"
            style="transform: rotateY(180deg);"
          >
            <div class="flex h-full w-full items-center justify-center rounded-lg border border-[#B8863B]/40">
              <span class="font-editorial text-sm tracking-[0.22em] text-[#8A5D24]/75 uppercase">
                Nurdan Damla
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Subtle whisper caption beneath the opening virtual book -->
      <p class="mt-9 font-editorial text-[15px] tracking-wide text-[#F5D9A4]/90 sm:text-[16px]">
        Kitob sahifalari ochilmoqda...
      </p>
    </div>

    <!-- =====================================================================
         STAGE 2: READABLE OPEN PARCHMENT BIOGRAPHY SPREAD
         ===================================================================== -->
    <div
      v-if="isReaderVisible"
      ref="readerShellRef"
      class="relative z-10 mx-auto w-full max-w-[460px] lg:max-w-[920px]"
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
        </article>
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
