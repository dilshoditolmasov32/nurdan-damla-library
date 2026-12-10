<script setup lang="ts">
import { gsap } from 'gsap'
import { ArrowLeft, BookOpen, Calendar, Clock, ExternalLink, Hash, MapPin, Sparkles, User } from 'lucide-vue-next'
import { formatUzbekDate } from '~/data/availability'
import type { Booking, PickupLocationConfig } from '~/types/booking'

interface Props {
  booking: Booking
  location: PickupLocationConfig
}

const props = defineProps<Props>()

defineEmits<{
  backToLibrary: []
  reschedule: []
}>()

const cardRef = ref<HTMLElement | null>(null)

const formattedBookingDate = computed(() => {
  if (!props.booking.selectedDate) return '—'
  const parts = props.booking.selectedDate.split('-').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return props.booking.selectedDate
  }
  const [year, month, day] = parts as [number, number, number]
  return formatUzbekDate(new Date(year, month - 1, day))
})

const yandexMapHref = computed(() => {
  if (props.location.mapUrl) return props.location.mapUrl
  return `https://yandex.uz/maps/?pt=${props.location.lng},${props.location.lat}&z=16&l=map`
})

let revealCtx: gsap.Context | null = null
const celebrationTimers: ReturnType<typeof setTimeout>[] = []

const CELEBRATION_COLORS = ['#F2C677', '#FFE8B4', '#FFFFFF', '#D49A4C', '#E8A348']

const launchCelebration = async () => {
  if (!import.meta.client) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  try {
    const { confetti } = await import('@tsparticles/confetti')
    await confetti.init()

    // Wave 1: Center festive burst
    void confetti('nurdan-celebration', {
      particleCount: 70,
      spread: 75,
      startVelocity: 38,
      gravity: 0.85,
      scalar: 1.05,
      position: { x: 50, y: 42 },
      colors: CELEBRATION_COLORS,
      shapes: ['circle', 'square', 'star', 'heart'],
      disableForReducedMotion: true,
      zIndex: 60,
    })

    // Wave 2: Twin side cannons
    celebrationTimers.push(
      setTimeout(() => {
        void confetti('nurdan-celebration', {
          particleCount: 40,
          angle: 62,
          spread: 58,
          startVelocity: 42,
          position: { x: 8, y: 65 },
          colors: CELEBRATION_COLORS,
          shapes: ['circle', 'square', 'star', 'heart'],
          disableForReducedMotion: true,
          zIndex: 60,
        })
        void confetti('nurdan-celebration', {
          particleCount: 40,
          angle: 118,
          spread: 58,
          startVelocity: 42,
          position: { x: 92, y: 65 },
          colors: CELEBRATION_COLORS,
          shapes: ['circle', 'square', 'star', 'heart'],
          disableForReducedMotion: true,
          zIndex: 60,
        })
      }, 340),
    )

    // Wave 3: Soft congratulatory star & heart shower
    celebrationTimers.push(
      setTimeout(() => {
        void confetti('nurdan-celebration', {
          particleCount: 45,
          spread: 110,
          startVelocity: 24,
          gravity: 0.65,
          scalar: 0.95,
          position: { x: 50, y: 22 },
          colors: ['#F2C677', '#FFFFFF', '#FFE8B4', '#D49A4C'],
          shapes: ['star', 'heart', 'circle'],
          disableForReducedMotion: true,
          zIndex: 60,
        })
      }, 820),
    )
  } catch {
    // Gracefully skip if canvas cannot initialize
  }
}

onMounted(() => {
  void launchCelebration()

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !cardRef.value) return

  revealCtx = gsap.context(() => {
    const tl = gsap.timeline()
    tl.fromTo(
      cardRef.value,
      { y: 26, scale: 0.96, opacity: 0 },
      { y: 0, scale: 1, opacity: 1, duration: 0.78, ease: 'power3.out', clearProps: 'transform,opacity' },
    ).from(
      '.invite-detail',
      {
        y: 12,
        opacity: 0,
        stagger: 0.08,
        duration: 0.48,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      },
      '-=0.35',
    )
  }, cardRef.value)
})

onBeforeUnmount(() => {
  revealCtx?.revert()
  for (const timer of celebrationTimers) {
    clearTimeout(timer)
  }
  celebrationTimers.length = 0
})
</script>

<template>
  <section
    aria-label="Rasmiy oltin taklifnoma"
    class="relative z-30 flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#060E1C] px-4 py-8 text-white sm:px-6 md:py-12 lg:px-10"
  >
    <!-- =====================================================================
         AMBIENT MIDNIGHT LANTERN, MOONLIT MOSQUE ARCH & MAHOGANY TABLE SCENE
         ===================================================================== -->
    <div class="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div
        class="absolute inset-0 bg-[radial-gradient(ellipse_78%_68%_at_50%_28%,rgba(22,48,92,0.56)_0%,rgba(9,20,38,0.92)_54%,rgba(4,9,18,1)_100%)]"
      />

      <!-- Warm golden ambient halo behind invitation -->
      <div
        class="absolute top-[44%] left-1/2 h-[380px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E8A348]/18 blur-[110px] md:w-[700px]"
      />

      <!-- Polished Mahogany Table Surface along Bottom -->
      <div
        class="absolute inset-x-0 bottom-0 h-[27%] bg-[linear-gradient(180deg,rgba(6,14,28,0)_0%,rgba(26,13,7,0.74)_36%,rgba(38,19,9,0.95)_72%,rgba(14,7,4,0.99)_100%)]"
      />
      <div
        class="absolute bottom-[-24px] left-1/2 h-[140px] w-[420px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(245,180,76,0.34)_0%,rgba(180,96,28,0.12)_52%,transparent_76%)] blur-2xl sm:w-[720px]"
      />

      <!-- DESKTOP RIGHT: Moonlit Mosque Arch Window -->
      <div
        class="hidden lg:block absolute top-[2%] right-[1.5%] h-[70%] w-[20%] max-w-[265px] overflow-hidden rounded-t-[135px] border border-[#E5B870]/42 bg-gradient-to-b from-[#081A42] via-[#12306E] to-[#3B3068] shadow-[inset_0_0_32px_rgba(4,9,20,0.85),0_0_38px_rgba(24,62,132,0.35)]"
      >
        <div
          class="absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#E89B54]/45 via-[#7A4A7C]/35 to-transparent"
        />
        <svg class="relative h-full w-full" viewBox="0 0 220 420" fill="none" preserveAspectRatio="xMidYMax slice">
          <circle cx="48" cy="68" r="1.4" fill="#FFF2CC" fill-opacity="0.75" />
          <circle cx="172" cy="96" r="1.2" fill="#FFF2CC" fill-opacity="0.65" />
          <circle cx="154" cy="54" r="1.5" fill="#FFF2CC" fill-opacity="0.7" />
          <path
            d="M126 74 C108 77, 97 93, 100 111 C103 128, 120 139, 138 135 C124 134, 113 123, 112 108 C111 94, 117 81, 126 74 Z"
            fill="#FFF7DC"
          />
          <g fill="#0A1733" fill-opacity="0.88">
            <rect x="34" y="218" width="9" height="150" />
            <path d="M38.5 196 L45 220 H32 Z" />
            <rect x="174" y="226" width="8" height="142" />
            <path d="M178 206 L184 228 H172 Z" />
            <path d="M62 310 C62 262, 154 262, 154 310 Z" />
            <rect x="106" y="248" width="3" height="18" />
            <path d="M40 326 C40 298, 84 298, 84 326 Z" />
            <path d="M132 326 C132 298, 176 298, 176 326 Z" />
            <rect x="18" y="310" width="184" height="110" />
          </g>
          <g fill="#F8C876" fill-opacity="0.62">
            <rect x="82" y="330" width="5" height="9" rx="2.5" />
            <rect x="96" y="330" width="5" height="9" rx="2.5" />
            <rect x="110" y="330" width="5" height="9" rx="2.5" />
            <rect x="124" y="330" width="5" height="9" rx="2.5" />
          </g>
        </svg>
        <div class="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#08101E] to-transparent" />
      </div>

      <!-- DESKTOP LEFT: Warm Glowing Islamic Lantern on Wooden Table -->
      <div
        class="hidden lg:block absolute bottom-[16%] left-[5%] z-0 w-[96px] opacity-92"
      >
        <div
          class="animate-lantern-glow absolute top-[45%] left-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFA93A]/45 blur-2xl"
        />
        <svg class="relative h-auto w-full drop-shadow-[0_12px_20px_rgba(0,0,0,0.85)]" viewBox="0 0 110 180" fill="none">
          <defs>
            <radialGradient id="invite-lantern-core" cx="50%" cy="52%" r="52%">
              <stop offset="0%" stop-color="#FFFDF0" />
              <stop offset="42%" stop-color="#FFD478" />
              <stop offset="78%" stop-color="#E88D25" />
              <stop offset="100%" stop-color="#783A0B" />
            </radialGradient>
          </defs>
          <circle cx="55" cy="16" r="9" stroke="#E5B25D" stroke-width="3" />
          <path d="M36 44 C38 26, 72 26, 74 44 Z" fill="#8B561B" stroke="#F4C776" stroke-width="1.6" />
          <path d="M24 54 L36 44 H74 L86 54 Z" fill="#6D4012" stroke="#F4C776" stroke-width="1.5" />
          <rect x="26" y="54" width="58" height="92" rx="4" fill="url(#invite-lantern-core)" stroke="#F5CA7A" stroke-width="2" />
          <path d="M45 54 V146 M65 54 V146 M26 84 H84 M26 116 H84" stroke="#7A4412" stroke-width="1.8" stroke-opacity="0.72" />
          <path d="M20 146 H90 L84 162 H26 Z" fill="#5E350E" stroke="#EAB866" stroke-width="1.5" />
          <rect x="16" y="162" width="78" height="8" rx="3" fill="#3C2008" stroke="#D9A04C" stroke-width="1.2" />
        </svg>
      </div>

      <!-- Delicate Pink Rose Petals on Table -->
      <svg class="absolute bottom-5 left-[18%] h-6 w-9 opacity-85" viewBox="0 0 42 26" fill="none">
        <path d="M4 16 C10 4, 28 3, 38 12 C32 22, 16 24, 4 16 Z" fill="#E6527E" fill-opacity="0.88" />
      </svg>
      <svg class="absolute bottom-6 right-[16%] h-6 w-10 rotate-12 opacity-85" viewBox="0 0 42 26" fill="none">
        <path d="M4 14 C12 3, 30 4, 39 14 C31 23, 14 23, 4 14 Z" fill="#E04976" fill-opacity="0.88" />
      </svg>
    </div>

    <!-- =====================================================================
         INVITATION CONTAINER (Borderless on Mobile, Ornate Ogee Frame on Desktop)
         ===================================================================== -->
    <article
      ref="cardRef"
      class="relative z-10 mx-auto w-full max-w-[440px] md:mt-6 md:max-w-[860px]"
    >
      <!-- DESKTOP ONLY: Top Pointed Islamic Ogee Crest Arch -->
      <div class="hidden md:flex relative z-20 mx-auto -mb-[1px] w-[290px] flex-col items-center">
        <svg
          class="block h-[66px] w-full"
          viewBox="0 0 290 66"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M2 66 C50 64, 86 42, 118 24 C131 18, 139 10, 145 2 C151 10, 159 18, 172 24 C204 42, 240 64, 288 66 Z"
            fill="#0C192F"
          />
          <path
            d="M2 65 C50 63, 86 41, 118 23 C131 17, 139 10, 145 2 C151 10, 159 17, 172 23 C204 41, 240 63, 288 65"
            stroke="#E8BE76"
            stroke-width="1.5"
          />
        </svg>

        <div class="pointer-events-none absolute inset-x-0 bottom-0.5 flex flex-col items-center">
          <Sparkles class="h-5 w-5 text-[#F4D08B]" aria-hidden="true" />
          <p class="mt-1 text-[10.5px] font-semibold tracking-[0.22em] text-[#F2CA82] uppercase">
            Rasmiy taklifnoma
          </p>
        </div>
      </div>

      <!-- Main Invitation Card (Borderless on mobile, ornate midnight-gold frame on md+) -->
      <div
        class="relative px-0 py-1 md:rounded-[28px] md:border md:border-[#E6BE78]/65 md:bg-gradient-to-b md:from-[#0C192F]/96 md:via-[#081224]/97 md:to-[#060E1C]/98 md:px-8 md:pt-6 md:pb-8 md:shadow-[0_28px_72px_rgba(0,0,0,0.85),0_0_46px_rgba(232,184,104,0.16)] md:backdrop-blur-md lg:px-10"
      >
        <!-- Desktop: Mask top border cleanly under ogee crest -->
        <div
          class="hidden md:block pointer-events-none absolute -top-px left-1/2 h-[3px] w-[284px] -translate-x-1/2 bg-[#0C192F]"
          aria-hidden="true"
        />

        <!-- Desktop: 4 Corner Golden Filigree Scrolls -->
        <svg class="hidden md:block pointer-events-none absolute top-2 left-2 h-11 w-11 text-[#E5BC76]/50" viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <path d="M4 28 C4 12, 12 4, 28 4 M9 20 C11 12, 15 9, 24 8" stroke="currentColor" stroke-width="1.15" />
          <circle cx="11" cy="11" r="1.6" fill="currentColor" />
        </svg>
        <svg class="hidden md:block pointer-events-none absolute top-2 right-2 h-11 w-11 -scale-x-100 text-[#E5BC76]/50" viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <path d="M4 28 C4 12, 12 4, 28 4 M9 20 C11 12, 15 9, 24 8" stroke="currentColor" stroke-width="1.15" />
          <circle cx="11" cy="11" r="1.6" fill="currentColor" />
        </svg>
        <svg class="hidden md:block pointer-events-none absolute bottom-2 left-2 h-11 w-11 -scale-y-100 text-[#E5BC76]/50" viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <path d="M4 28 C4 12, 12 4, 28 4 M9 20 C11 12, 15 9, 24 8" stroke="currentColor" stroke-width="1.15" />
          <circle cx="11" cy="11" r="1.6" fill="currentColor" />
        </svg>
        <svg class="hidden md:block pointer-events-none absolute right-2 bottom-2 h-11 w-11 -scale-x-100 -scale-y-100 text-[#E5BC76]/50" viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <path d="M4 28 C4 12, 12 4, 28 4 M9 20 C11 12, 15 9, 24 8" stroke="currentColor" stroke-width="1.15" />
          <circle cx="11" cy="11" r="1.6" fill="currentColor" />
        </svg>

        <!-- HEADER: Headline + Ornate Divider -->
        <header class="relative z-10 flex flex-col items-center text-center">
          <p class="md:hidden text-[10.5px] font-semibold tracking-[0.24em] text-[#F2CA82] uppercase">
            Nurdan Damla · Rasmiy taklifnoma
          </p>

          <h1 class="mt-1.5 font-editorial welcome-gold-title text-[30px] leading-[1.12] font-semibold sm:text-[36px] lg:text-[40px]">
            Buyurtmangiz tayyor!
          </h1>

          <!-- Dynamic Server-Generated Order Number Pill -->
          <div
            v-if="booking.orderNumber"
            class="invite-detail mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#E5BC7C]/55 bg-[#0C1A32]/85 px-4 py-1 text-[12px] font-semibold tracking-[0.14em] text-[#FCE4AE] shadow-[0_0_18px_rgba(232,188,120,0.16)]"
          >
            <Hash class="h-3.5 w-3.5 text-[#F2C77E]" aria-hidden="true" />
            <span class="tabular-nums">{{ booking.orderNumber }}</span>
          </div>

          <div
            class="mx-auto mt-3 mb-5 flex w-full max-w-[230px] items-center justify-center sm:max-w-[280px]"
            aria-hidden="true"
          >
            <svg class="h-[14px] w-full" viewBox="0 0 260 14" fill="none">
              <defs>
                <linearGradient id="inv-div-l" x1="0" y1="7" x2="108" y2="7" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stop-color="#E5B870" stop-opacity="0" />
                  <stop offset="100%" stop-color="#FCE2AE" stop-opacity="1" />
                </linearGradient>
                <linearGradient id="inv-div-r" x1="152" y1="7" x2="260" y2="7" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stop-color="#FCE2AE" stop-opacity="1" />
                  <stop offset="100%" stop-color="#E5B870" stop-opacity="0" />
                </linearGradient>
              </defs>
              <line x1="6" y1="7" x2="108" y2="7" stroke="url(#inv-div-l)" stroke-width="1.1" />
              <line x1="152" y1="7" x2="254" y2="7" stroke="url(#inv-div-r)" stroke-width="1.1" />
              <circle cx="115" cy="7" r="1.5" fill="#F0C67F" />
              <circle cx="145" cy="7" r="1.5" fill="#F0C67F" />
              <path d="M122 7 L130 2 L138 7 L130 12 Z" fill="#F8D99B" />
            </svg>
          </div>
        </header>

        <!-- BODY: 2-COLUMN SPREAD ON DESKTOP, CLEAN VERTICAL FLOW ON MOBILE -->
        <div class="relative z-10 grid grid-cols-1 items-center gap-5 md:grid-cols-12 md:gap-7 lg:gap-9">
          <!-- LEFT: Seamless Blended New 5-Book Collection Gift Showcase -->
          <div class="invite-detail relative flex flex-col items-center md:col-span-5">
            <div
              class="pointer-events-none absolute inset-x-6 bottom-2 h-16 rounded-full bg-[#EB9E44]/28 blur-2xl"
              aria-hidden="true"
            />
            <div class="relative w-full max-w-[300px] md:max-w-full">
              <img
                src="/images/books/nurdan-damla-kitobi-tuplami-new.webp"
                alt="Nurdan Damla 5 talik kitoblar to‘plami"
                loading="eager"
                decoding="async"
                class="welcome-hero-mask block aspect-[1/0.88] w-full object-cover object-center select-none"
              />
            </div>
            <span
              class="mt-1 inline-flex items-center rounded-full border border-[#DFB574]/45 bg-[#0A1527]/78 px-3.5 py-1 text-[10.5px] font-medium tracking-[0.16em] text-[#F4D9A8] uppercase"
            >
              Nurdan Damla · 5 talik to‘plam
            </span>
          </div>

          <!-- RIGHT: Gilded Midnight Invitation Details & Actions -->
          <div class="flex flex-col md:col-span-7">
            <dl
              class="relative overflow-hidden rounded-2xl border border-[#DFB572]/45 bg-[#071122]/88 p-4 text-left shadow-[inset_0_1px_0_rgba(255,235,190,0.08)] sm:p-5"
            >
              <!-- Guest Name & Order Number -->
              <div class="invite-detail flex items-start justify-between gap-3">
                <div class="flex items-start gap-3 min-w-0">
                  <div class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5BC7C]/40 bg-[#0E1E38]">
                    <User class="h-4 w-4 text-[#F2C77E]" aria-hidden="true" />
                  </div>
                  <div class="min-w-0">
                    <dt class="text-[10.5px] font-semibold tracking-[0.16em] text-[#B8C7DD]/80 uppercase">
                      Hurmatli mehmon
                    </dt>
                    <dd class="font-editorial welcome-gold-title mt-0.5 text-[22px] leading-tight font-semibold">
                      {{ booking.visitorName }}
                    </dd>
                  </div>
                </div>
              </div>

              <div class="my-3 h-px bg-gradient-to-r from-[#E5BC7C]/10 via-[#E5BC7C]/30 to-[#E5BC7C]/10" aria-hidden="true" />

              <!-- Selected Book -->
              <div class="invite-detail flex items-start gap-3">
                <div class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5BC7C]/40 bg-[#0E1E38]">
                  <BookOpen class="h-4 w-4 text-[#F2C77E]" aria-hidden="true" />
                </div>
                <div class="min-w-0">
                  <dt class="text-[10.5px] font-semibold tracking-[0.16em] text-[#B8C7DD]/80 uppercase">
                    Tanlangan kitob
                  </dt>
                  <dd class="mt-0.5 text-[15px] font-semibold text-[#FAF1E2]">
                    {{ booking.bookName }}
                  </dd>
                </div>
              </div>

              <div class="my-3 h-px bg-gradient-to-r from-[#E5BC7C]/10 via-[#E5BC7C]/30 to-[#E5BC7C]/10" aria-hidden="true" />

              <!-- Date & Time Side-by-Side Tiles -->
              <div class="grid grid-cols-2 gap-3">
                <div class="invite-detail rounded-xl border border-[#DFB572]/28 bg-[#0B182E]/85 px-3.5 py-2.5">
                  <dt class="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.14em] text-[#ECC47E] uppercase">
                    <Calendar class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Sana</span>
                  </dt>
                  <dd class="mt-1 text-[13.5px] font-semibold text-[#FAF1E2] sm:text-[14.5px]">
                    {{ formattedBookingDate }}
                  </dd>
                </div>

                <div class="invite-detail rounded-xl border border-[#DFB572]/28 bg-[#0B182E]/85 px-3.5 py-2.5">
                  <dt class="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.14em] text-[#ECC47E] uppercase">
                    <Clock class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Vaqt</span>
                  </dt>
                  <dd class="mt-1 text-[15px] font-bold tabular-nums text-[#FAF1E2] sm:text-[16px]">
                    {{ booking.selectedTime || '—' }}
                  </dd>
                </div>
              </div>

              <div class="my-3 h-px bg-gradient-to-r from-[#E5BC7C]/10 via-[#E5BC7C]/30 to-[#E5BC7C]/10" aria-hidden="true" />

              <!-- Pickup Address (from real server order) -->
              <div class="invite-detail flex items-start gap-3">
                <div class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5BC7C]/40 bg-[#0E1E38]">
                  <MapPin class="h-4 w-4 text-[#F2C77E]" aria-hidden="true" />
                </div>
                <div class="min-w-0">
                  <dt class="text-[10.5px] font-semibold tracking-[0.16em] text-[#B8C7DD]/80 uppercase">
                    Olib ketish manzili
                  </dt>
                  <dd class="mt-0.5 text-[14px] leading-snug font-semibold text-[#FAF1E2]">
                    {{ booking.pickupLocation || location.name }}
                  </dd>
                  <dd v-if="!booking.pickupLocation && location.address" class="mt-0.5 text-[12.5px] leading-relaxed text-[#C4D1E4]/85">
                    {{ location.address }}
                  </dd>
                  <dd v-if="location.note" class="mt-1 text-[11.5px] italic text-[#ECC47E]/90">
                    {{ location.note }}
                  </dd>
                </div>
              </div>
            </dl>

            <!-- Glowing Golden Primary Map CTA -->
            <div class="invite-detail mt-5">
              <a
                :href="yandexMapHref"
                target="_blank"
                rel="noopener noreferrer"
                class="welcome-gold-cta welcome-cta-sheen relative flex h-[54px] w-full items-center justify-center gap-2.5 overflow-hidden rounded-full px-6 text-[16px] font-semibold tracking-[0.01em] text-white transition-all duration-300 active:scale-[0.985] sm:h-[56px]"
              >
                <MapPin class="h-4.5 w-4.5 shrink-0 text-white" aria-hidden="true" />
                <span class="drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]">Yo‘nalishni ko‘rish</span>
                <ExternalLink class="h-4 w-4 shrink-0 text-white" aria-hidden="true" />
              </a>

              <!-- Bottom Actions Row -->
              <div class="mt-3 flex items-center justify-between gap-2 px-1">
                <button
                  type="button"
                  class="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-[#D6C2A0]/88 transition-colors hover:text-[#FFF3D8] cursor-pointer"
                  @click="$emit('backToLibrary')"
                >
                  <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Kutubxonaga qaytish</span>
                </button>

                <button
                  type="button"
                  class="inline-flex min-h-[44px] items-center text-xs font-semibold text-[#F2CA82] underline decoration-[#E5BC7C]/55 underline-offset-4 transition-colors hover:text-[#FFF3D8] cursor-pointer"
                  @click="$emit('reschedule')"
                >
                  Vaqtni o‘zgartirish
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Desktop: Bottom Center Pointed Golden Finial Crest -->
        <div
          class="hidden md:block pointer-events-none absolute -bottom-[15px] left-1/2 -translate-x-1/2"
          aria-hidden="true"
        >
          <svg class="h-[16px] w-[72px]" viewBox="0 0 72 16" fill="none">
            <path d="M4 1 C20 2, 30 7, 36 14 C42 7, 52 2, 68 1 Z" fill="#060E1C" />
            <path d="M4 1 C20 2, 30 7, 36 14 C42 7, 52 2, 68 1" stroke="#E8BE76" stroke-width="1.35" />
          </svg>
        </div>
      </div>
    </article>
  </section>
</template>
