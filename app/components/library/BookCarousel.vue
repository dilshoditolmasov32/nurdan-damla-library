<script setup lang="ts">
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import type { Book } from '~/types/book'

interface Props {
  books: readonly Book[]
  activeIndex: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:activeIndex': [index: number]
  openBook: [book: Book]
}>()

const carouselRef = ref<HTMLElement | null>(null)
const isDragging = ref(false)
const dragOffsetX = ref(0)
const isUserInteracting = ref(false)
const viewportWidth = ref(1280)

let pointerStartX = 0
let pointerStartY = 0
let pointerLockedAxis: 'x' | 'y' | null = null
let suppressNextClick = false
let autoRotateTimer: ReturnType<typeof setInterval> | null = null
let resumeAutoTimer: ReturnType<typeof setTimeout> | null = null

const totalBooks = computed(() => props.books.length)

const activeBook = computed<Book | null>(() => {
  if (props.books.length === 0) return null
  return props.books[props.activeIndex] ?? props.books[0] ?? null
})

const updateViewport = () => {
  if (import.meta.client) {
    viewportWidth.value = window.innerWidth
  }
}

const stepBy = (delta: number) => {
  if (totalBooks.value === 0) return
  const next = (props.activeIndex + delta + totalBooks.value) % totalBooks.value
  emit('update:activeIndex', next)
}

const selectIndex = (idx: number) => {
  pauseAutoRotate()
  emit('update:activeIndex', idx)
}

const pauseAutoRotate = (resumeAfterMs = 9500) => {
  isUserInteracting.value = true
  if (autoRotateTimer) {
    clearInterval(autoRotateTimer)
    autoRotateTimer = null
  }
  if (resumeAutoTimer) {
    clearTimeout(resumeAutoTimer)
    resumeAutoTimer = null
  }
  if (resumeAfterMs > 0) {
    resumeAutoTimer = setTimeout(() => {
      isUserInteracting.value = false
      startAutoRotate()
    }, resumeAfterMs)
  }
}

const startAutoRotate = () => {
  if (!import.meta.client) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  if (autoRotateTimer || isUserInteracting.value || totalBooks.value <= 1) return

  autoRotateTimer = setInterval(() => {
    if (!isUserInteracting.value && !isDragging.value) {
      stepBy(1)
    }
  }, 5200)
}

onMounted(() => {
  updateViewport()
  window.addEventListener('resize', updateViewport, { passive: true })
  startAutoRotate()
})

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('resize', updateViewport)
  }
  if (autoRotateTimer) clearInterval(autoRotateTimer)
  if (resumeAutoTimer) clearTimeout(resumeAutoTimer)
})

const getCircularOffset = (index: number): number => {
  const n = totalBooks.value
  if (n === 0) return 0
  let diff = index - props.activeIndex
  const half = Math.floor(n / 2)
  if (diff > half) diff -= n
  if (diff < -half) diff += n
  return diff
}

const getBookStyle = (index: number) => {
  const offset = getCircularOffset(index)
  const dragRatio = dragOffsetX.value / 190
  const effectiveOffset = offset + dragRatio
  const absOffset = Math.abs(effectiveOffset)
  const sign = effectiveOffset >= 0 ? 1 : -1

  // Responsive spacing so all 5 books remain crisply visible in a royal symmetric arc
  const isMobile = viewportWidth.value < 640
  const isTablet = viewportWidth.value >= 640 && viewportWidth.value < 1024

  const step1 = isMobile ? 96 : isTablet ? 132 : 164
  const step2 = isMobile ? 154 : isTablet ? 226 : 286

  let translateX = 0
  if (absOffset <= 1) {
    translateX = effectiveOffset * step1
  } else {
    translateX = sign * (step1 + (absOffset - 1) * (step2 - step1))
  }

  const translateZ = -absOffset * (isMobile ? 54 : 74)
  const translateY = -10 + absOffset * (isMobile ? 12 : 13)
  const rotateY = Math.max(-18, Math.min(18, effectiveOffset * -8.5))
  const scale = isMobile
    ? Math.max(0.62, 1 - absOffset * 0.19)
    : Math.max(0.66, 1 - absOffset * 0.165)
  const opacity = absOffset > 2.25 ? 0 : Math.max(0.84, 1 - absOffset * 0.08)
  const brightness = absOffset < 0.35 ? 1.02 : Math.max(0.74, 0.94 - absOffset * 0.09)
  const zIndex = Math.round(30 - absOffset * 10)

  return {
    transform: `translate3d(${translateX}px, ${translateY}px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
    opacity: String(opacity),
    zIndex,
    filter: `brightness(${brightness})`,
    transition: isDragging.value
      ? 'none'
      : 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1), opacity 520ms ease, filter 520ms ease',
  }
}

const handleCardClick = (book: Book, index: number) => {
  if (suppressNextClick) {
    suppressNextClick = false
    return
  }
  pauseAutoRotate()
  if (index === props.activeIndex) {
    emit('openBook', book)
  } else {
    emit('update:activeIndex', index)
  }
}

const handlePrev = () => {
  pauseAutoRotate()
  stepBy(-1)
}

const handleNext = () => {
  pauseAutoRotate()
  stepBy(1)
}

const handleTouchStart = (e: TouchEvent) => {
  const touch = e.touches[0]
  if (!touch) return
  pauseAutoRotate()
  pointerStartX = touch.clientX
  pointerStartY = touch.clientY
  pointerLockedAxis = null
  isDragging.value = true
  dragOffsetX.value = 0
}

const handleTouchMove = (e: TouchEvent) => {
  if (!isDragging.value) return
  const touch = e.touches[0]
  if (!touch) return
  const dx = touch.clientX - pointerStartX
  const dy = touch.clientY - pointerStartY

  if (!pointerLockedAxis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
    pointerLockedAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
  }

  if (pointerLockedAxis === 'x') {
    dragOffsetX.value = Math.max(-160, Math.min(160, dx))
  }
}

const handleTouchEnd = () => {
  if (!isDragging.value) return
  const finalDx = dragOffsetX.value
  isDragging.value = false
  dragOffsetX.value = 0

  if (pointerLockedAxis === 'x' && Math.abs(finalDx) > 14) {
    suppressNextClick = true
    setTimeout(() => {
      suppressNextClick = false
    }, 120)
  }
  if (pointerLockedAxis === 'x' && Math.abs(finalDx) > 40) {
    stepBy(finalDx < 0 ? 1 : -1)
  }
  pointerLockedAxis = null
}

const handleMouseDown = (e: MouseEvent) => {
  pauseAutoRotate()
  pointerStartX = e.clientX
  isDragging.value = true
  dragOffsetX.value = 0
}

const handleMouseMove = (e: MouseEvent) => {
  if (!isDragging.value) return
  const dx = e.clientX - pointerStartX
  dragOffsetX.value = Math.max(-160, Math.min(160, dx))
}

const handleMouseUp = () => {
  if (!isDragging.value) return
  const finalDx = dragOffsetX.value
  isDragging.value = false
  dragOffsetX.value = 0
  if (Math.abs(finalDx) > 12) {
    suppressNextClick = true
    setTimeout(() => {
      suppressNextClick = false
    }, 120)
  }
  if (Math.abs(finalDx) > 45) {
    stepBy(finalDx < 0 ? 1 : -1)
  }
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'ArrowLeft') {
    e.preventDefault()
    handlePrev()
  } else if (e.key === 'ArrowRight') {
    e.preventDefault()
    handleNext()
  } else if ((e.key === 'Enter' || e.key === ' ') && activeBook.value) {
    e.preventDefault()
    emit('openBook', activeBook.value)
  }
}
</script>

<template>
  <div
    class="relative w-full select-none"
    role="region"
    aria-roledescription="carousel"
    aria-label="Sehrli kutubxona kitoblari"
    tabindex="0"
    @mouseenter="pauseAutoRotate(0)"
    @mouseleave="pauseAutoRotate(4000)"
    @keydown="handleKeydown"
  >
    <!-- 3D 5-Book Showcase Stage + Glowing Carved Golden Pedestal -->
    <div
      ref="carouselRef"
      class="relative mx-auto flex h-[282px] w-full max-w-[840px] items-center justify-center overflow-visible perspective-1200 touch-pan-y sm:h-[346px] lg:h-[382px]"
      @touchstart.passive="handleTouchStart"
      @touchmove.passive="handleTouchMove"
      @touchend="handleTouchEnd"
      @touchcancel="handleTouchEnd"
      @mousedown="handleMouseDown"
      @mousemove="handleMouseMove"
      @mouseup="handleMouseUp"
      @mouseleave="handleMouseUp"
    >
      <!-- Ambient warm lantern aura behind centered book -->
      <div
        class="pointer-events-none absolute top-[44%] left-1/2 h-[220px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F1B252]/24 blur-[62px] sm:h-[280px] sm:w-[360px]"
        aria-hidden="true"
      />

      <!-- CARVED GLOWING GOLDEN ROUND PEDESTAL -->
      <div
        class="pointer-events-none absolute bottom-1 left-1/2 z-0 w-[308px] -translate-x-1/2 sm:bottom-2 sm:w-[470px] lg:bottom-2 lg:w-[590px]"
        aria-hidden="true"
      >
        <!-- Floor light pool under pedestal -->
        <div
          class="absolute -inset-x-8 -bottom-5 h-16 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(242,174,76,0.44)_0%,rgba(196,112,32,0.16)_52%,transparent_76%)] blur-xl"
        />

        <!-- Carved 3D Pedestal SVG -->
        <svg
          class="relative block h-auto w-full drop-shadow-[0_14px_24px_rgba(0,0,0,0.85)]"
          viewBox="0 0 600 108"
          fill="none"
        >
          <defs>
            <linearGradient id="pedestal-top-surface" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#8B561B" />
              <stop offset="48%" stop-color="#D99B44" />
              <stop offset="100%" stop-color="#FFF0BE" />
            </linearGradient>
            <linearGradient id="pedestal-rim-glow" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#D4923C" />
              <stop offset="28%" stop-color="#FFEBB4" />
              <stop offset="50%" stop-color="#FFF8DE" />
              <stop offset="72%" stop-color="#FFEBB4" />
              <stop offset="100%" stop-color="#D4923C" />
            </linearGradient>
            <linearGradient id="pedestal-skirt" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#221107" />
              <stop offset="18%" stop-color="#5B3314" />
              <stop offset="50%" stop-color="#8A5422" />
              <stop offset="82%" stop-color="#5B3314" />
              <stop offset="100%" stop-color="#221107" />
            </linearGradient>
            <radialGradient id="pedestal-center-bloom" cx="50%" cy="46%" r="48%">
              <stop offset="0%" stop-color="#FFF4CC" stop-opacity="0.9" />
              <stop offset="45%" stop-color="#F2B454" stop-opacity="0.45" />
              <stop offset="100%" stop-color="#6B3C12" stop-opacity="0" />
            </radialGradient>
            <pattern id="pedestal-filigree" width="32" height="28" patternUnits="userSpaceOnUse">
              <path
                d="M16 3 L28 14 L16 25 L4 14 Z"
                stroke="#F2C679"
                stroke-width="1"
                stroke-opacity="0.42"
                fill="none"
              />
              <circle cx="16" cy="14" r="2.5" stroke="#FFE3A2" stroke-width="0.8" stroke-opacity="0.45" />
            </pattern>
            <clipPath id="pedestal-skirt-clip">
              <path d="M24 38 L24 72 C24 91, 148 103, 300 103 C452 103, 576 91, 576 72 L576 38 C576 57, 452 69, 300 69 C148 69, 24 57, 24 38 Z" />
            </clipPath>
          </defs>

          <!-- Cylindrical Carved Base Skirt -->
          <path
            d="M24 38 L24 72 C24 91, 148 103, 300 103 C452 103, 576 91, 576 72 L576 38 C576 57, 452 69, 300 69 C148 69, 24 57, 24 38 Z"
            fill="url(#pedestal-skirt)"
          />
          <!-- Carved Islamic Geometric Pattern on Skirt -->
          <rect
            x="24"
            y="38"
            width="552"
            height="68"
            fill="url(#pedestal-filigree)"
            clip-path="url(#pedestal-skirt-clip)"
          />
          <!-- Bottom Bronze Molding Rim -->
          <path
            d="M24 72 C24 91, 148 103, 300 103 C452 103, 576 91, 576 72"
            stroke="#D69C4C"
            stroke-width="2"
            stroke-opacity="0.65"
          />

          <!-- Top Glowing Oval Stage Surface -->
          <ellipse
            cx="300"
            cy="38"
            rx="276"
            ry="30"
            fill="url(#pedestal-top-surface)"
          />
          <!-- Warm golden inner reflection directly under center book -->
          <ellipse
            cx="300"
            cy="38"
            rx="252"
            ry="24"
            fill="url(#pedestal-center-bloom)"
          />
          <!-- Bright Luminous Top Outer Rim -->
          <ellipse
            cx="300"
            cy="38"
            rx="276"
            ry="30"
            stroke="url(#pedestal-rim-glow)"
            stroke-width="3"
          />
          <!-- Inner subtle recessed golden ring -->
          <ellipse
            cx="300"
            cy="38"
            rx="256"
            ry="25"
            stroke="#FFF2C6"
            stroke-width="0.9"
            stroke-opacity="0.45"
          />
        </svg>

        <!-- Glowing Front-Center Golden Star Diamond Crest (Desktop & Mobile accent) -->
        <div class="absolute -bottom-1.5 left-1/2 -translate-x-1/2">
          <svg class="h-4 w-4 text-[#FFE4A4] drop-shadow-[0_0_8px_rgba(255,222,140,0.9)]" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 1 L12.5 7.5 L19 10 L12.5 12.5 L10 19 L7.5 12.5 L1 10 L7.5 7.5 Z" />
          </svg>
        </div>
      </div>

      <!-- 5 INTERACTIVE 3D BOOKS -->
      <div
        v-for="(book, index) in books"
        :key="book.id"
        class="absolute top-[46%] left-1/2 -translate-x-1/2 -translate-y-1/2 will-change-transform"
        :style="getBookStyle(index)"
      >
        <LibraryBookCard
          :book="book"
          :is-centered="index === activeIndex"
          @select="handleCardClick($event, index)"
        />
      </div>

      <!-- Touch-friendly Golden Side Navigation Arrows -->
      <button
        type="button"
        aria-label="Oldingi kitob"
        class="absolute left-1 bottom-4 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-[#E5BC7C]/70 bg-[#081326]/78 text-[#F8DA9D] shadow-[0_6px_20px_rgba(0,0,0,0.65)] backdrop-blur-sm transition-all duration-300 hover:border-[#FFE7B0] hover:bg-[#142542] hover:text-white hover:shadow-[0_0_20px_rgba(242,190,104,0.36)] active:scale-95 cursor-pointer sm:left-3 sm:top-[46%] sm:bottom-auto sm:h-11 sm:w-11 sm:-translate-y-1/2 lg:left-2"
        @click="handlePrev"
      >
        <ChevronLeft class="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        aria-label="Keyingi kitob"
        class="absolute right-1 bottom-4 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-[#E5BC7C]/70 bg-[#081326]/78 text-[#F8DA9D] shadow-[0_6px_20px_rgba(0,0,0,0.65)] backdrop-blur-sm transition-all duration-300 hover:border-[#FFE7B0] hover:bg-[#142542] hover:text-white hover:shadow-[0_0_20px_rgba(242,190,104,0.36)] active:scale-95 cursor-pointer sm:right-3 sm:top-[46%] sm:bottom-auto sm:h-11 sm:w-11 sm:-translate-y-1/2 lg:right-2"
        @click="handleNext"
      >
        <ChevronRight class="h-5 w-5" aria-hidden="true" />
      </button>
    </div>

    <!-- Mobile / Tablet 5-Book Indicator Dots (matching mobile mockup) -->
    <div
      class="mt-3.5 flex items-center justify-center gap-2.5 lg:hidden"
      role="tablist"
      aria-label="Kitoblarni tanlash"
    >
      <button
        v-for="(book, idx) in books"
        :key="book.id"
        type="button"
        role="tab"
        :aria-selected="idx === activeIndex"
        :aria-label="`${book.title} kitobini tanlash`"
        class="h-2.5 w-2.5 rounded-full transition-all duration-300 cursor-pointer"
        :class="
          idx === activeIndex
            ? 'scale-110 bg-[#FCE2A6] shadow-[0_0_12px_rgba(252,226,166,0.9)]'
            : 'bg-[#C49758]/35 hover:bg-[#E5BC7C]/65'
        "
        @click="selectIndex(idx)"
      />
    </div>

    <!-- Active Book Title (Flanked by Golden Leaves) + Description + Glowing Golden CTA -->
    <div v-if="activeBook" class="mx-auto mt-4 max-w-[430px] px-4 text-center lg:mt-4">
      <Transition
        mode="out-in"
        enter-active-class="transition-all duration-300 ease-out"
        leave-active-class="transition-all duration-200 ease-in"
        enter-from-class="opacity-0 translate-y-1.5"
        leave-to-class="opacity-0 -translate-y-1.5"
      >
        <div :key="activeBook.id">
          <!-- Title with Golden Laurel Leaves on Left & Right -->
          <div class="inline-flex items-center justify-center gap-3">
            <!-- Left Golden Leaf Sprig -->
            <svg
              class="h-5 w-6 shrink-0 text-[#E8BC72]"
              viewBox="0 0 28 20"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M25 16 C18 15, 11 11, 5 4 C12 4, 19 8, 25 16 Z"
                fill="currentColor"
                fill-opacity="0.88"
              />
              <path
                d="M20 17 C14 18, 8 16, 2 12 C8 11, 15 12, 20 17 Z"
                fill="#F7D796"
                fill-opacity="0.72"
              />
            </svg>

            <h2 class="font-editorial text-[26px] leading-tight font-semibold text-white sm:text-[32px]">
              {{ activeBook.title }}
            </h2>

            <!-- Right Mirrored Golden Leaf Sprig -->
            <svg
              class="h-5 w-6 shrink-0 -scale-x-100 text-[#E8BC72]"
              viewBox="0 0 28 20"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M25 16 C18 15, 11 11, 5 4 C12 4, 19 8, 25 16 Z"
                fill="currentColor"
                fill-opacity="0.88"
              />
              <path
                d="M20 17 C14 18, 8 16, 2 12 C8 11, 15 12, 20 17 Z"
                fill="#F7D796"
                fill-opacity="0.72"
              />
            </svg>
          </div>

          <p class="mx-auto mt-2 max-w-[380px] text-[14.5px] leading-[1.6] text-[#DCE4F0]/90 sm:text-[15.5px]">
            {{ activeBook.description }}
          </p>
        </div>
      </Transition>

      <!-- Glowing Golden Pill CTA Button -->
      <div class="mt-5 flex justify-center sm:mt-6">
        <button
          type="button"
          class="welcome-gold-cta welcome-cta-sheen relative inline-flex h-[56px] w-full max-w-[330px] items-center justify-center gap-3 overflow-hidden rounded-full px-7 text-[16.5px] font-semibold tracking-[0.01em] text-white transition-all duration-300 active:scale-[0.985] cursor-pointer sm:h-[58px] sm:max-w-[340px]"
          @click="pauseAutoRotate(); $emit('openBook', activeBook)"
        >
          <BookOpen
            class="h-5 w-5 shrink-0 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]"
            aria-hidden="true"
          />
          <span class="drop-shadow-[0_1px_2px_rgba(0,0,0,0.32)]">
            {{ activeBook.delivered ? 'Kitobni ko‘rish' : 'Kitobni ochish' }}
          </span>
          <ArrowRight
            class="h-4.5 w-4.5 shrink-0 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]"
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  </div>
</template>
