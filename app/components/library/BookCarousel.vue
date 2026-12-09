<script setup lang="ts">
import { ChevronLeft, ChevronRight, BookOpen } from 'lucide-vue-next'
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

const stepBy = (delta: number) => {
  if (totalBooks.value === 0) return
  const next = (props.activeIndex + delta + totalBooks.value) % totalBooks.value
  emit('update:activeIndex', next)
}

const pauseAutoRotate = (resumeAfterMs = 9000) => {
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
  }, 4600)
}

onMounted(() => {
  startAutoRotate()
})

onBeforeUnmount(() => {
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

  const translateX = effectiveOffset * 134
  const translateZ = -absOffset * 110
  const translateY = absOffset * 10
  const rotateY = Math.max(-38, Math.min(38, effectiveOffset * -24))
  const scale = Math.max(0.68, 1 - absOffset * 0.16)
  const opacity = absOffset > 1.85 ? 0.12 : Math.max(0.32, 1 - absOffset * 0.34)
  const zIndex = Math.round(30 - absOffset * 10)

  return {
    transform: `translate3d(${translateX}px, ${translateY}px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
    opacity: String(opacity),
    zIndex,
    filter: absOffset < 0.35 ? 'brightness(1)' : 'brightness(0.7)',
    transition: isDragging.value
      ? 'none'
      : 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1), opacity 600ms ease, filter 600ms ease',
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
    @mouseleave="pauseAutoRotate(3500)"
    @keydown="handleKeydown"
  >
    <!-- 3D Book Stage (touch-pan-y preserves smooth mobile vertical scroll!) -->
    <div
      ref="carouselRef"
      class="relative mx-auto flex h-[300px] sm:h-[346px] w-full max-w-[540px] items-center justify-center overflow-visible perspective-1200 touch-pan-y"
      @touchstart.passive="handleTouchStart"
      @touchmove.passive="handleTouchMove"
      @touchend="handleTouchEnd"
      @touchcancel="handleTouchEnd"
      @mousedown="handleMouseDown"
      @mousemove="handleMouseMove"
      @mouseup="handleMouseUp"
      @mouseleave="handleMouseUp"
    >
      <!-- Ambient pedestal glow under centered book -->
      <div
        class="pointer-events-none absolute bottom-3 left-1/2 h-14 w-60 -translate-x-1/2 rounded-full bg-[#E6A4B4]/22 blur-2xl"
        aria-hidden="true"
      />
      <div
        class="pointer-events-none absolute bottom-1 inset-x-4 mx-auto h-[2px] max-w-[360px] rounded-full bg-gradient-to-r from-transparent via-[#F0C97A]/40 to-transparent"
        aria-hidden="true"
      />

      <div
        v-for="(book, index) in books"
        :key="book.id"
        class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 will-change-transform"
        :style="getBookStyle(index)"
      >
        <LibraryBookCard
          :book="book"
          :is-centered="index === activeIndex"
          @select="handleCardClick($event, index)"
        />
      </div>

      <!-- Touch-friendly Side Arrows -->
      <button
        type="button"
        aria-label="Oldingi kitob"
        class="absolute left-1 sm:left-2 top-1/2 z-40 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#F0C97A]/35 bg-[#191228]/85 text-white backdrop-blur-sm transition-all hover:border-[#F0C97A]/80 hover:bg-[#261B3B] active:scale-95 cursor-pointer"
        @click="handlePrev"
      >
        <ChevronLeft class="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        aria-label="Keyingi kitob"
        class="absolute right-1 sm:right-2 top-1/2 z-40 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#F0C97A]/35 bg-[#191228]/85 text-white backdrop-blur-sm transition-all hover:border-[#F0C97A]/80 hover:bg-[#261B3B] active:scale-95 cursor-pointer"
        @click="handleNext"
      >
        <ChevronRight class="h-5 w-5" aria-hidden="true" />
      </button>
    </div>

    <!-- Active Book Details & Big Animated CTA -->
    <div v-if="activeBook" class="mx-auto mt-5 max-w-[360px] px-4 text-center">
      <Transition
        mode="out-in"
        enter-active-class="transition-all duration-300 ease-out"
        leave-active-class="transition-all duration-200 ease-in"
        enter-from-class="opacity-0 translate-y-1.5"
        leave-to-class="opacity-0 -translate-y-1.5"
      >
        <div :key="activeBook.id">
          <h2 class="font-editorial text-[27px] sm:text-[30px] font-semibold text-white">
            {{ activeBook.title }}
          </h2>
          <p class="mt-2 text-[14.5px] leading-relaxed text-[#E3DAF0]">
            {{ activeBook.description }}
          </p>
        </div>
      </Transition>

      <!-- Large Continuously Animated "Kitobni ochish" Button -->
      <div class="mt-6 flex justify-center">
        <button
          type="button"
          class="cta-animated cta-sheen relative inline-flex min-h-[58px] w-full max-w-[310px] items-center justify-center gap-3 overflow-hidden rounded-full border border-[#FFF1CD]/70 bg-gradient-to-r from-[#F4D48D] via-[#E8BA6A] to-[#E6A4B4] px-8 py-3.5 text-[17px] font-bold tracking-wide text-[#170F22] transition-all duration-300 hover:brightness-105 active:scale-95 cursor-pointer"
          @click="pauseAutoRotate(); $emit('openBook', activeBook)"
        >
          <BookOpen class="h-5 w-5 shrink-0 text-[#231533]" aria-hidden="true" />
          <span>{{ activeBook.delivered ? 'Kitobni ko‘rish' : 'Kitobni ochish' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
