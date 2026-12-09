<script setup lang="ts">
import { gsap } from 'gsap'
import { Sparkles, ArrowLeft, ArrowRight } from 'lucide-vue-next'

const emit = defineEmits<{
  continue: []
  back: []
}>()

const containerRef = ref<HTMLElement | null>(null)
const backdropRef = ref<HTMLElement | null>(null)
const bookmarkRef = ref<HTMLElement | null>(null)
const cardRef = ref<HTMLElement | null>(null)

let revealTl: gsap.core.Timeline | null = null

const sparkles = [
  { left: '18%', top: '22%', delay: '0s', size: '5px' },
  { left: '82%', top: '18%', delay: '0.4s', size: '4px' },
  { left: '25%', top: '68%', delay: '0.8s', size: '3.5px' },
  { left: '76%', top: '62%', delay: '0.2s', size: '5px' },
  { left: '50%', top: '14%', delay: '0.6s', size: '4px' },
  { left: '12%', top: '46%', delay: '1.1s', size: '3px' },
  { left: '88%', top: '42%', delay: '0.9s', size: '4px' },
]

onMounted(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReducedMotion) return

  revealTl = gsap.timeline()

  revealTl
    .fromTo(
      backdropRef.value,
      { opacity: 0 },
      { opacity: 1, duration: 0.55, ease: 'power2.out' },
    )
    .fromTo(
      bookmarkRef.value,
      { y: -150, rotate: -10, opacity: 0, scale: 0.85 },
      {
        y: 0,
        rotate: 0,
        opacity: 1,
        scale: 1,
        duration: 1.05,
        ease: 'power3.out',
      },
      '-=0.25',
    )
    .to(
      bookmarkRef.value,
      {
        y: 6,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      },
      '+=0.05',
    )

  gsap.fromTo(
    cardRef.value,
    { y: 28, opacity: 0, scale: 0.96 },
    {
      y: 0,
      opacity: 1,
      scale: 1,
      duration: 0.85,
      delay: 0.6,
      ease: 'power3.out',
    },
  )
})

onBeforeUnmount(() => {
  revealTl?.kill()
})
</script>

<template>
  <section
    ref="containerRef"
    aria-label="Sirli oltin xatcho‘p"
    class="relative z-20 flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 py-16"
  >
    <!-- Dimmed atmospheric backdrop -->
    <div
      ref="backdropRef"
      class="pointer-events-none fixed inset-0 -z-10 bg-[#0D0907]/85 backdrop-blur-[2px]"
      aria-hidden="true"
    />

    <!-- Subtle Golden Sparkles -->
    <div class="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <span
        v-for="(s, idx) in sparkles"
        :key="idx"
        class="animate-shimmer-soft absolute rounded-full bg-[#F5DE91]"
        :style="{
          left: s.left,
          top: s.top,
          width: s.size,
          height: s.size,
          animationDelay: s.delay,
          boxShadow: '0 0 12px 2px rgba(212, 175, 55, 0.75)',
        }"
      />
    </div>

    <!-- Falling Glowing Golden Bookmark Ribbon -->
    <div class="relative mb-5 flex flex-col items-center">
      <!-- Glow behind bookmark -->
      <div
        class="pointer-events-none absolute top-4 h-32 w-24 rounded-full bg-[#D4AF37]/30 blur-2xl"
        aria-hidden="true"
      />

      <div
        ref="bookmarkRef"
        class="relative flex h-[138px] w-[54px] flex-col items-center justify-between pt-3 pb-7 shadow-[0_14px_34px_rgba(212,175,55,0.38)]"
        style="
          background: linear-gradient(180deg, #F8E5A3 0%, #D4AF37 46%, #9E771B 100%);
          clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%);
        "
        aria-hidden="true"
      >
        <!-- Silk tassel eyelet -->
        <span class="h-2.5 w-2.5 rounded-full border border-[#4A350C] bg-[#17120F]" />
        <!-- Engraved emblem -->
        <div class="flex flex-col items-center gap-1 text-[#2A1D0A]">
          <Sparkles class="h-4 w-4" />
          <span class="font-editorial text-[11px] font-bold tracking-[0.2em]">ND</span>
        </div>
        <span class="h-4 w-px bg-[#3D2B0D]/40" />
      </div>
    </div>

    <!-- Parchment Invitation Card -->
    <div
      ref="cardRef"
      class="parchment-surface relative mx-auto w-full max-w-[390px] rounded-2xl border border-[#D4AF37]/55 px-6 py-8 text-center text-[#241912] sm:px-8"
    >
      <!-- Decorative inner corner frame -->
      <div
        class="pointer-events-none absolute inset-3 rounded-xl border border-[#9C762B]/30"
        aria-hidden="true"
      />

      <div class="relative z-10">
        <p class="text-[11px] font-semibold tracking-[0.24em] text-[#8C671E] uppercase">
          Oltin xatcho‘p
        </p>

        <h1 class="mt-3 font-editorial text-[28px] leading-[1.2] font-semibold text-[#1E140E] sm:text-[32px]">
          Siz uchun yana bir kichik syurpriz bor...
        </h1>

        <div class="my-4 flex items-center justify-center gap-2.5" aria-hidden="true">
          <span class="h-px w-10 bg-[#9C762B]/40" />
          <span class="h-1.5 w-1.5 rotate-45 bg-[#B38728]" />
          <span class="h-px w-10 bg-[#9C762B]/40" />
        </div>

        <p class="text-[15px] leading-relaxed text-[#3F2E20]">
          Buyurtmangizni olib ketish uchun o'zingizga qulay vaqtni tanlang.
        </p>

        <div class="mt-7 space-y-3">
          <UiAppButton
            variant="parchment"
            size="lg"
            :full-width="true"
            @click="$emit('continue')"
          >
            <span>Davom etish</span>
            <ArrowRight class="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
          </UiAppButton>

          <button
            type="button"
            class="inline-flex min-h-[44px] items-center justify-center gap-1.5 px-4 text-xs font-medium text-[#6B5030] transition-colors hover:text-[#241912] cursor-pointer"
            @click="$emit('back')"
          >
            <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kutubxonaga qaytish</span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
