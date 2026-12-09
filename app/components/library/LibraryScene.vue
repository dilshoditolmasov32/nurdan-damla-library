<script setup lang="ts">
import { gsap } from 'gsap'
import { CalendarCheck, ArrowRight } from 'lucide-vue-next'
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
    class="relative z-30 flex min-h-[100dvh] w-full flex-col justify-center overflow-hidden bg-[#060E1C] px-3 py-8 text-white sm:px-6 sm:py-10 lg:py-9"
  >
    <!-- =====================================================================
         AMBIENT MIDNIGHT ARCHWAY, MOONLIT MOSQUE & LANTERN-LIT FLOOR SCENE
         ===================================================================== -->
    <div class="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      <!-- Midnight sapphire radial sky backdrop -->
      <div
        class="absolute inset-0 bg-[radial-gradient(ellipse_78%_68%_at_50%_30%,rgba(22,48,92,0.58)_0%,rgba(9,20,38,0.9)_52%,rgba(4,9,18,1)_100%)]"
      />

      <!-- Polished Dark Mahogany Floor / Table Surface along Bottom -->
      <div
        class="absolute inset-x-0 bottom-0 h-[30%] bg-[linear-gradient(180deg,rgba(6,14,28,0)_0%,rgba(26,13,7,0.72)_34%,rgba(36,18,9,0.95)_70%,rgba(14,7,4,0.99)_100%)]"
      />
      <!-- Warm golden floor reflection centered beneath the CTA -->
      <div
        class="absolute bottom-[-24px] left-1/2 h-[140px] w-[420px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(245,180,76,0.34)_0%,rgba(180,96,28,0.12)_52%,transparent_76%)] blur-2xl sm:w-[680px]"
      />

      <!-- DESKTOP LEFT: Carved Wooden Mashrabiya Lattice Window with Warm Glow -->
      <div class="hidden lg:block absolute top-0 bottom-[24%] left-0 w-[16%] overflow-hidden opacity-80">
        <div
          class="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_50%,rgba(242,172,72,0.22)_0%,rgba(46,24,10,0.45)_55%,transparent_100%)]"
        />
        <svg class="h-full w-full opacity-[0.22]" viewBox="0 0 180 620" fill="none" preserveAspectRatio="none">
          <defs>
            <pattern id="lib-lattice-left" width="38" height="38" patternUnits="userSpaceOnUse">
              <path d="M19 0 L38 19 L19 38 L0 19 Z" stroke="#F0C274" stroke-width="1" />
              <circle cx="19" cy="19" r="5.5" stroke="#F0C274" stroke-width="0.75" />
            </pattern>
            <linearGradient id="lib-fade-l" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="white" stop-opacity="0.95" />
              <stop offset="100%" stop-color="white" stop-opacity="0" />
            </linearGradient>
            <mask id="lib-mask-l">
              <rect width="180" height="620" fill="url(#lib-fade-l)" />
            </mask>
          </defs>
          <rect width="180" height="620" fill="url(#lib-lattice-left)" mask="url(#lib-mask-l)" />
        </svg>
      </div>

      <!-- DESKTOP RIGHT: Moonlit Arched Window with Crescent Moon & Mosque Silhouette -->
      <div
        class="hidden lg:block absolute top-[5%] right-[1.5%] h-[68%] w-[19%] max-w-[260px] overflow-hidden rounded-t-[130px] border border-[#E5B870]/40 bg-gradient-to-b from-[#081A42] via-[#12306E] to-[#3B3068] shadow-[inset_0_0_32px_rgba(4,9,20,0.85),0_0_38px_rgba(24,62,132,0.35)]"
      >
        <!-- Warm twilight horizon inside window -->
        <div
          class="absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#E89B54]/45 via-[#7A4A7C]/35 to-transparent"
        />
        <!-- Crisp Crescent Moon & Stars + Distant Mosque Silhouette SVG -->
        <svg class="relative h-full w-full" viewBox="0 0 220 420" fill="none" preserveAspectRatio="xMidYMax slice">
          <!-- Twinkling tiny stars -->
          <circle cx="48" cy="68" r="1.4" fill="#FFF2CC" fill-opacity="0.75" />
          <circle cx="172" cy="96" r="1.2" fill="#FFF2CC" fill-opacity="0.65" />
          <circle cx="64" cy="142" r="1" fill="#FFF2CC" fill-opacity="0.55" />
          <circle cx="154" cy="54" r="1.5" fill="#FFF2CC" fill-opacity="0.7" />
          <!-- Luminous Crescent Moon -->
          <path
            d="M126 74 C108 77, 97 93, 100 111 C103 128, 120 139, 138 135 C124 134, 113 123, 112 108 C111 94, 117 81, 126 74 Z"
            fill="#FFF7DC"
            class="drop-shadow-[0_0_12px_rgba(255,244,200,0.9)]"
          />
          <!-- Distant Mosque Domes & Minarets Silhouette -->
          <g fill="#0A1733" fill-opacity="0.88">
            <!-- Left minaret -->
            <rect x="34" y="218" width="9" height="150" />
            <path d="M38.5 196 L45 220 H32 Z" />
            <!-- Right minaret -->
            <rect x="174" y="226" width="8" height="142" />
            <path d="M178 206 L184 228 H172 Z" />
            <!-- Central grand dome -->
            <path d="M62 310 C62 262, 154 262, 154 310 Z" />
            <rect x="106" y="248" width="3" height="18" />
            <!-- Side smaller domes -->
            <path d="M40 326 C40 298, 84 298, 84 326 Z" />
            <path d="M132 326 C132 298, 176 298, 176 326 Z" />
            <!-- Mosque base -->
            <rect x="18" y="310" width="184" height="110" />
          </g>
          <!-- Warm golden lit windows on mosque -->
          <g fill="#F8C876" fill-opacity="0.62">
            <rect x="82" y="330" width="5" height="9" rx="2.5" />
            <rect x="96" y="330" width="5" height="9" rx="2.5" />
            <rect x="110" y="330" width="5" height="9" rx="2.5" />
            <rect x="124" y="330" width="5" height="9" rx="2.5" />
          </g>
        </svg>
        <!-- Soft fade at bottom of window into floor -->
        <div class="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#08101E] to-transparent" />
      </div>

      <!-- MOBILE UPPER-RIGHT SUBTLE CRESCENT MOON & MOSQUE SILHOUETTE INSIDE MAIN ARCH -->
      <svg
        class="lg:hidden absolute top-[12%] right-[5%] h-[190px] w-[135px] opacity-55"
        viewBox="0 0 140 200"
        fill="none"
      >
        <path
          d="M84 24 C70 27, 61 40, 64 54 C67 68, 80 76, 94 73 C83 72, 74 63, 73 51 C72 40, 77 30, 84 24 Z"
          fill="#FFF4CE"
        />
        <g fill="#0A1B3D" fill-opacity="0.85">
          <rect x="26" y="108" width="6" height="92" />
          <path d="M29 94 L33 110 H25 Z" />
          <path d="M44 162 C44 128, 108 128, 108 162 Z" />
          <rect x="114" y="114" width="6" height="86" />
          <path d="M117 100 L121 116 H113 Z" />
          <rect x="18" y="160" width="110" height="40" />
        </g>
      </svg>

      <!-- GRAND LUMINOUS GOLDEN ISLAMIC OGEE ARCHWAY FRAMING CENTER STAGE -->
      <svg
        class="absolute inset-x-0 top-0 mx-auto h-[78%] w-full max-w-[1160px] opacity-90"
        viewBox="0 0 1160 660"
        fill="none"
        preserveAspectRatio="xMidYMin slice"
      >
        <defs>
          <linearGradient id="grand-arch-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#C88A38" stop-opacity="0.3" />
            <stop offset="22%" stop-color="#F7D28B" stop-opacity="0.88" />
            <stop offset="50%" stop-color="#FFE9B5" stop-opacity="0.95" />
            <stop offset="78%" stop-color="#F7D28B" stop-opacity="0.88" />
            <stop offset="100%" stop-color="#C88A38" stop-opacity="0.3" />
          </linearGradient>
          <linearGradient id="pillar-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#E7B76A" stop-opacity="0.58" />
            <stop offset="72%" stop-color="#B97B30" stop-opacity="0.34" />
            <stop offset="100%" stop-color="#4A280E" stop-opacity="0" />
          </linearGradient>
        </defs>

        <!-- Glowing Main Ogee Arch Contour -->
        <path
          d="M150 660 V260 C150 165, 224 108, 344 74 C446 46, 524 26, 580 6 C636 26, 714 46, 816 74 C936 108, 1010 165, 1010 260 V660"
          stroke="url(#grand-arch-gold)"
          stroke-width="3.2"
          class="drop-shadow-[0_0_16px_rgba(244,188,88,0.65)]"
        />
        <!-- Secondary Inner Delicate Arch Line -->
        <path
          d="M174 660 V268 C174 182, 242 128, 356 96 C452 68, 526 50, 580 30 C634 50, 708 68, 804 96 C918 128, 986 182, 986 268 V660"
          stroke="url(#grand-arch-gold)"
          stroke-width="1.2"
          stroke-opacity="0.55"
        />
        <!-- Subtle Pillar Highlights -->
        <rect x="132" y="250" width="18" height="410" fill="url(#pillar-fade)" opacity="0.32" />
        <rect x="1010" y="250" width="18" height="410" fill="url(#pillar-fade)" opacity="0.32" />
      </svg>

      <!-- GLOWING GOLDEN ISLAMIC LANTERN ON LEFT FLOOR (Desktop & Mobile) -->
      <div
        class="absolute bottom-[13%] left-[2%] z-0 w-[68px] opacity-90 sm:bottom-[14%] sm:left-[4%] sm:w-[88px] lg:bottom-[17%] lg:left-[7%] lg:w-[104px]"
      >
        <!-- Warm flickering lantern halo -->
        <div
          class="animate-lantern-glow absolute top-[45%] left-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFA93A]/45 blur-2xl sm:h-32 sm:w-32"
        />
        <svg class="relative h-auto w-full drop-shadow-[0_12px_20px_rgba(0,0,0,0.85)]" viewBox="0 0 110 180" fill="none">
          <defs>
            <radialGradient id="lantern-core" cx="50%" cy="52%" r="52%">
              <stop offset="0%" stop-color="#FFFDF0" />
              <stop offset="42%" stop-color="#FFD478" />
              <stop offset="78%" stop-color="#E88D25" />
              <stop offset="100%" stop-color="#783A0B" />
            </radialGradient>
          </defs>
          <!-- Top hanging ring -->
          <circle cx="55" cy="16" r="9" stroke="#E5B25D" stroke-width="3" />
          <!-- Dome cap -->
          <path d="M36 44 C38 26, 72 26, 74 44 Z" fill="#8B561B" stroke="#F4C776" stroke-width="1.6" />
          <!-- Upper crown -->
          <path d="M24 54 L36 44 H74 L86 54 Z" fill="#6D4012" stroke="#F4C776" stroke-width="1.5" />
          <!-- Glowing glass lantern body -->
          <rect x="26" y="54" width="58" height="92" rx="4" fill="url(#lantern-core)" stroke="#F5CA7A" stroke-width="2" />
          <!-- Filigree iron lattice bars over glass -->
          <path d="M45 54 V146 M65 54 V146 M26 84 H84 M26 116 H84" stroke="#7A4412" stroke-width="1.8" stroke-opacity="0.72" />
          <path d="M45 70 C50 60, 60 60, 65 70 V146 H45 Z" stroke="#8C4F16" stroke-width="1.4" stroke-opacity="0.65" />
          <!-- Base pedestal -->
          <path d="M20 146 H90 L84 162 H26 Z" fill="#5E350E" stroke="#EAB866" stroke-width="1.5" />
          <rect x="16" y="162" width="78" height="8" rx="3" fill="#3C2008" stroke="#D9A04C" stroke-width="1.2" />
        </svg>
      </div>

      <!-- Delicate Pink Rose Petals on Wooden Floor (Bottom Left & Bottom Right) -->
      <svg
        class="absolute bottom-5 left-[22%] h-6 w-9 opacity-85 sm:bottom-7 sm:left-[24%]"
        viewBox="0 0 42 26"
        fill="none"
      >
        <path
          d="M4 16 C10 4, 28 3, 38 12 C32 22, 16 24, 4 16 Z"
          fill="url(#petal-grad-1)"
        />
        <defs>
          <linearGradient id="petal-grad-1" x1="4" y1="6" x2="38" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FFA5C0" />
            <stop offset="65%" stop-color="#E6527E" />
            <stop offset="100%" stop-color="#9A2049" />
          </linearGradient>
        </defs>
      </svg>

      <svg
        class="absolute bottom-8 right-[14%] h-6 w-10 rotate-12 opacity-85 sm:bottom-9 sm:right-[18%]"
        viewBox="0 0 42 26"
        fill="none"
      >
        <path
          d="M4 14 C12 3, 30 4, 39 14 C31 23, 14 23, 4 14 Z"
          fill="url(#petal-grad-2)"
        />
        <defs>
          <linearGradient id="petal-grad-2" x1="4" y1="6" x2="38" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FFB2C9" />
            <stop offset="65%" stop-color="#E04976" />
            <stop offset="100%" stop-color="#8C1D42" />
          </linearGradient>
        </defs>
      </svg>
    </div>

    <!-- =====================================================================
         FOREGROUND INTERACTIVE LIBRARY CONTENT
         ===================================================================== -->
    <div class="relative z-10 mx-auto flex w-full max-w-[1040px] flex-col items-center">
      <!-- Top Personalized Header -->
      <header class="library-fade-up mx-auto w-full max-w-[540px] px-3 text-center">
        <h1 class="font-editorial text-[34px] leading-[1.12] font-semibold tracking-[0.01em] text-white sm:text-[44px] lg:text-[48px]">
          <span class="block">Xush kelibsiz,</span>
          <span class="welcome-gold-title block">{{ visitorName }}!</span>
        </h1>

        <!-- Ornate Golden Diamond Flourish Divider -->
        <div
          class="mx-auto mt-2.5 mb-2.5 flex w-full max-w-[200px] items-center justify-center sm:max-w-[240px]"
          aria-hidden="true"
        >
          <svg class="h-[16px] w-full" viewBox="0 0 240 16" fill="none">
            <defs>
              <linearGradient id="lib-div-l" x1="0" y1="8" x2="94" y2="8" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#E5B870" stop-opacity="0" />
                <stop offset="100%" stop-color="#FCE2AE" stop-opacity="1" />
              </linearGradient>
              <linearGradient id="lib-div-r" x1="146" y1="8" x2="240" y2="8" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#FCE2AE" stop-opacity="1" />
                <stop offset="100%" stop-color="#E5B870" stop-opacity="0" />
              </linearGradient>
            </defs>
            <line x1="8" y1="8" x2="94" y2="8" stroke="url(#lib-div-l)" stroke-width="1.1" />
            <line x1="146" y1="8" x2="232" y2="8" stroke="url(#lib-div-r)" stroke-width="1.1" />
            <circle cx="101" cy="8" r="1.6" fill="#F0C67F" />
            <circle cx="139" cy="8" r="1.6" fill="#F0C67F" />
            <path d="M111 8 L120 2 L129 8 L120 14 Z" fill="#F8D99B" />
          </svg>
        </div>

        <p class="mx-auto max-w-[330px] text-[14px] leading-[1.58] text-[#E4ECF7]/90 sm:max-w-[420px] sm:text-[15.5px]">
          Bu kichik kutubxonada siz uchun bir nechta hikoyalar yashiringan.
        </p>
      </header>

      <!-- Interactive 5-Book Carousel on Glowing Carved Golden Pedestal -->
      <div class="library-fade-up mt-3 w-full sm:mt-4">
        <LibraryBookCarousel
          :books="books"
          :active-index="activeIndex"
          @update:active-index="$emit('update:activeIndex', $event)"
          @open-book="$emit('openBook', $event)"
        />
      </div>

      <!-- Subtle Quick Access Pill for Existing Invitation (when already booked) -->
      <div v-if="currentBooking" class="library-fade-up mt-4">
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-full border border-[#E5BC7C]/50 bg-[#0A1527]/78 px-4 py-2 text-xs font-medium text-[#FCE7BE] backdrop-blur-sm transition hover:border-[#F8D89A] hover:bg-[#142540] cursor-pointer"
          @click="$emit('viewInvitation')"
        >
          <CalendarCheck class="h-3.5 w-3.5 text-[#F2C77E]" aria-hidden="true" />
          <span>Mening taklifnomam</span>
          <ArrowRight class="h-3.5 w-3.5 text-[#F2C77E]" aria-hidden="true" />
        </button>
      </div>
    </div>
  </section>
</template>
