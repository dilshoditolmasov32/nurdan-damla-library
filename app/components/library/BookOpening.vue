<script setup lang="ts">
import { gsap } from 'gsap'
import { ArrowLeft, ChevronRight, ChevronLeft, Check, Sparkles } from 'lucide-vue-next'
import type { Book } from '~/types/book'

interface Props {
  book: Book
  visitorName: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  back: []
  openBookmark: []
}>()

const currentPageIndex = ref(0)
const isCoverOpened = ref(false)

const stageRef = ref<HTMLElement | null>(null)
const coverFlapRef = ref<HTMLElement | null>(null)
const bookShellRef = ref<HTMLElement | null>(null)
const pageContentRef = ref<HTMLElement | null>(null)

let openTl: gsap.core.Timeline | null = null

const totalPages = computed(() => Math.max(1, props.book.pages.length))
const hasMultiplePages = computed(() => totalPages.value > 1)
const hasNextPage = computed(() => currentPageIndex.value < totalPages.value - 1)
const hasPrevPage = computed(() => currentPageIndex.value > 0)

const currentPage = computed(() => {
  return (
    props.book.pages[currentPageIndex.value] ?? {
      heading: props.book.title,
      content: props.book.message,
      footnote: 'Nurdan Damla',
    }
  )
})

onMounted(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (prefersReducedMotion) {
    isCoverOpened.value = true
    return
  }

  openTl = gsap.timeline()

  openTl
    .fromTo(
      bookShellRef.value,
      { scale: 0.78, y: 28, opacity: 0 },
      { scale: 1, y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' },
    )
    .to(
      coverFlapRef.value,
      {
        rotateY: -156,
        duration: 1.05,
        ease: 'power3.inOut',
        onComplete: () => {
          isCoverOpened.value = true
        },
      },
      '+=0.15',
    )
    .to(
      coverFlapRef.value,
      {
        opacity: 0,
        duration: 0.35,
        ease: 'power1.out',
      },
      '-=0.2',
    )
})

onBeforeUnmount(() => {
  openTl?.kill()
})

const animatePageChange = (nextIndex: number) => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReducedMotion || !pageContentRef.value) {
    currentPageIndex.value = nextIndex
    return
  }

  const direction = nextIndex > currentPageIndex.value ? 1 : -1

  gsap.to(pageContentRef.value, {
    opacity: 0,
    x: -18 * direction,
    duration: 0.22,
    ease: 'power2.in',
    onComplete: () => {
      currentPageIndex.value = nextIndex
      if (!pageContentRef.value) return
      gsap.fromTo(
        pageContentRef.value,
        { opacity: 0, x: 18 * direction },
        { opacity: 1, x: 0, duration: 0.35, ease: 'power2.out' },
      )
    },
  })
}

const nextPage = () => {
  if (hasNextPage.value) {
    animatePageChange(currentPageIndex.value + 1)
  }
}

const prevPage = () => {
  if (hasPrevPage.value) {
    animatePageChange(currentPageIndex.value - 1)
  }
}

const handleBack = () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReducedMotion || !bookShellRef.value) {
    emit('back')
    return
  }
  gsap.to(bookShellRef.value, {
    scale: 0.92,
    opacity: 0,
    y: 16,
    duration: 0.32,
    ease: 'power2.in',
    onComplete: () => emit('back'),
  })
}
</script>

<template>
  <section
    ref="stageRef"
    aria-label="Kitob sahifasi"
    class="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center px-4 py-16 sm:py-20"
  >
    <!-- 3D Book Container -->
    <div
      ref="bookShellRef"
      class="relative mx-auto w-full max-w-[420px] perspective-1200"
    >
      <!-- Inner Parchment Page (Revealed underneath the cover) -->
      <article
        class="parchment-surface relative min-h-[470px] sm:min-h-[510px] w-full overflow-hidden rounded-r-2xl rounded-l-[6px] border border-[#C6A259]/45 px-6 py-7 text-[#241912] sm:px-8 sm:py-9 flex flex-col justify-between"
      >
        <!-- Left book binding crease shadow -->
        <div
          class="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-[#5A3E24]/25 via-[#8B673D]/10 to-transparent"
          aria-hidden="true"
        />

        <!-- Delicate decorative inner frame -->
        <div
          class="pointer-events-none absolute inset-3 rounded-r-xl rounded-l-[3px] border border-[#8E6A2A]/25"
          aria-hidden="true"
        />

        <!-- Page Header -->
        <div class="relative z-10">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] font-medium tracking-[0.22em] text-[#8A6728] uppercase">
              {{ book.subtitle || `Kitob ${book.order}` }}
            </span>

            <span
              v-if="book.delivered"
              class="inline-flex items-center gap-1 rounded-full border border-[#A67E26]/40 bg-[#D4AF37]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#5C410F]"
            >
              <Check class="h-3 w-3" aria-hidden="true" />
              {{ book.deliveredLabel || 'Yetkazilgan ✓' }}
            </span>
          </div>

          <h1 class="mt-2.5 font-editorial text-[30px] leading-[1.15] font-semibold text-[#1E140E] sm:text-[34px]">
            {{ book.title }}
          </h1>

          <div class="mt-3 flex items-center gap-2" aria-hidden="true">
            <span class="h-px flex-1 bg-gradient-to-r from-[#9C762B]/45 to-transparent" />
            <Sparkles class="h-3.5 w-3.5 text-[#9C762B]/70" />
            <span class="h-px w-8 bg-[#9C762B]/30" />
          </div>
        </div>

        <!-- Animated Page Body -->
        <div
          ref="pageContentRef"
          class="book-scroll relative z-10 my-5 flex-1 overflow-y-auto pr-1"
        >
          <!-- Personalized Quote Banner on Page 1 -->
          <blockquote
            v-if="currentPageIndex === 0"
            class="mb-4 rounded-xl border-l-2 border-[#B38728] bg-[#E5D2B0]/55 px-4 py-3 font-editorial text-[18px] leading-snug italic text-[#332216]"
          >
            “{{ book.message }}”
          </blockquote>

          <p
            v-if="currentPage.heading"
            class="font-editorial text-xl font-semibold text-[#2E1E13]"
          >
            {{ currentPage.heading }}
          </p>

          <p class="mt-2.5 text-[14.5px] leading-[1.78] text-[#35261B]">
            {{ currentPage.content }}
          </p>

          <!-- Warm personalized sign-off on Book 1 -->
          <div
            v-if="book.delivered && currentPageIndex === 0"
            class="mt-5 rounded-xl border border-[#B38728]/35 bg-[#DFC79A]/45 px-3.5 py-2.5 text-xs leading-relaxed text-[#4C3616]"
          >
            Aziz <strong>{{ visitorName }}</strong>, ushbu ilk kitob allaqachon sizga yetkazilgan. Boshqa hikoyalarni ham istagan tartibingizda ochib o‘qishingiz mumkin.
          </div>

          <!-- Optional shortcut to Secret Golden Bookmark on Book 5 -->
          <div
            v-if="book.id === 'book-5' && currentPageIndex === totalPages - 1"
            class="mt-5"
          >
            <button
              type="button"
              class="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#A67E26]/50 bg-[#D4AF37]/20 px-4 py-2 text-xs font-medium text-[#4A330B] transition-colors hover:bg-[#D4AF37]/35 cursor-pointer"
              @click="$emit('openBookmark')"
            >
              <Sparkles class="h-3.5 w-3.5 text-[#8E6816]" aria-hidden="true" />
              <span>Oltin xatcho‘pni ochish</span>
            </button>
          </div>
        </div>

        <!-- Page Footer -->
        <div class="relative z-10 flex items-center justify-between border-t border-[#9C762B]/25 pt-3 text-xs text-[#755A31]">
          <span class="font-editorial italic text-sm">
            {{ currentPage.footnote || 'Nurdan Damla' }}
          </span>
          <span v-if="hasMultiplePages" class="tabular-nums font-medium">
            {{ currentPageIndex + 1 }} / {{ totalPages }}
          </span>
        </div>
      </article>

      <!-- Animated 3D Front Book Cover Flap (swings open on mount) -->
      <div
        v-show="!isCoverOpened"
        ref="coverFlapRef"
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 z-20 origin-left overflow-hidden rounded-r-2xl rounded-l-[6px] bg-[#241912] shadow-2xl backface-hidden"
      >
        <img
          :src="book.cover"
          :alt="book.title"
          class="h-full w-full object-cover"
        />
        <div class="book-spine-effect absolute inset-0" />
      </div>
    </div>

    <!-- Action Controls below book -->
    <div class="mt-6 flex w-full max-w-[420px] flex-wrap items-center justify-between gap-3">
      <UiAppButton
        variant="outline"
        size="md"
        @click="handleBack"
      >
        <ArrowLeft class="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
        <span>Javonga qaytish</span>
      </UiAppButton>

      <div v-if="hasMultiplePages" class="flex items-center gap-2">
        <UiAppButton
          v-if="hasPrevPage"
          variant="ghost"
          size="md"
          aria-label="Oldingi sahifa"
          @click="prevPage"
        >
          <ChevronLeft class="h-4 w-4" aria-hidden="true" />
          <span class="hidden sm:inline">Oldingi</span>
        </UiAppButton>

        <UiAppButton
          v-if="hasNextPage"
          variant="gold"
          size="md"
          @click="nextPage"
        >
          <span>Keyingi sahifa</span>
          <ChevronRight class="h-4 w-4" aria-hidden="true" />
        </UiAppButton>
      </div>
    </div>
  </section>
</template>
