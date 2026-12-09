<script setup lang="ts">
import { gsap } from 'gsap'
import { Calendar, Clock, MapPin, ExternalLink, Sparkles, ArrowLeft, User } from 'lucide-vue-next'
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
const sealRef = ref<HTMLElement | null>(null)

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
      { y: 34, scale: 0.94, opacity: 0 },
      { y: 0, scale: 1, opacity: 1, duration: 0.85, ease: 'power3.out' },
    )
      .fromTo(
        sealRef.value,
        { scale: 0.4, rotate: -25, opacity: 0 },
        { scale: 1, rotate: 0, opacity: 1, duration: 0.65, ease: 'back.out(1.7)' },
        '-=0.4',
      )
      .from(
        '.invite-detail',
        {
          y: 12,
          opacity: 0,
          stagger: 0.1,
          duration: 0.5,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
        '-=0.25',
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
    aria-label="Oltin taklifnoma"
    class="relative z-30 flex min-h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#060E1C] px-4 py-12 sm:px-6"
  >
    <!-- Midnight & Golden Lantern Background -->
    <div class="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div
        class="absolute inset-0 bg-[radial-gradient(ellipse_78%_68%_at_50%_26%,rgba(22,48,92,0.56)_0%,rgba(9,20,38,0.92)_54%,rgba(4,9,18,1)_100%)]"
      />
      <div
        class="absolute top-[45%] left-1/2 h-[400px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E8A348]/20 blur-[110px]"
      />
      <div
        class="absolute inset-x-0 bottom-0 h-[26%] bg-[linear-gradient(180deg,rgba(6,14,28,0)_0%,rgba(26,13,7,0.72)_45%,rgba(14,7,4,0.98)_100%)]"
      />
    </div>

    <article
      ref="cardRef"
      class="book-parchment-gold relative z-10 mx-auto w-full max-w-[440px] overflow-hidden rounded-3xl border-2 border-[#E5BC7C]/75 px-6 py-8 text-[#24160C] sm:px-8 sm:py-9"
    >
      <!-- Ornate golden double frame -->
      <div
        class="pointer-events-none absolute inset-3 rounded-2xl border border-[#C69244]/35"
        aria-hidden="true"
      />
      <div
        class="pointer-events-none absolute inset-[17px] rounded-xl border border-[#C69244]/18"
        aria-hidden="true"
      />

      <!-- Top Golden Wax Seal Emblem (tappable for extra celebration burst!) -->
      <div class="relative z-10 flex flex-col items-center text-center">
        <button
          ref="sealRef"
          type="button"
          aria-label="Tabrik konfettisini qayta yoqish"
          class="welcome-gold-cta flex h-16 w-16 items-center justify-center rounded-full text-white transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
          @click="launchCelebration"
        >
          <Sparkles class="h-7 w-7" aria-hidden="true" />
        </button>

        <p class="mt-4 text-[11px] font-bold tracking-[0.24em] text-[#9A6620] uppercase">
          Nurdan Damla · Rasmiy Taklifnoma
        </p>

        <h1 class="mt-2 font-editorial text-[27px] leading-tight font-bold tracking-wide text-[#1F1209] sm:text-[31px]">
          BUYURTMANGIZ TAYYOR!
        </h1>

        <div class="my-4 flex items-center justify-center gap-2.5" aria-hidden="true">
          <span class="h-px w-12 bg-[#C69244]/55" />
          <span class="h-1.5 w-1.5 rotate-45 bg-[#C28430]" />
          <span class="h-px w-12 bg-[#C69244]/55" />
        </div>

        <!-- Updated New Nurdan Damla Collection Gift Box Preview -->
        <div class="invite-detail mb-4 w-full overflow-hidden rounded-2xl border border-[#CFA058]/50 bg-[#081224] shadow-[0_10px_24px_rgba(24,14,6,0.28)]">
          <img
            src="/images/books/nurdan-damla-kitobi-tuplami-new.webp"
            alt="Nurdan Damla 5 talik kitoblar to‘plami"
            loading="lazy"
            decoding="async"
            class="h-44 w-full object-cover object-center sm:h-48"
          />
        </div>
      </div>

      <!-- Booking Details Grid -->
      <dl class="relative z-10 mt-2 space-y-3 rounded-2xl border border-[#CFA058]/35 bg-[#FFFDF8]/78 p-4 text-left">
        <div class="invite-detail flex items-start gap-3">
          <User class="mt-0.5 h-4 w-4 shrink-0 text-[#B67A28]" aria-hidden="true" />
          <div>
            <dt class="text-[10.5px] font-bold uppercase tracking-wider text-[#9A6620]">
              Mehmon
            </dt>
            <dd class="font-editorial text-xl font-semibold text-[#1F1209]">
              {{ booking.visitorName }}
            </dd>
          </div>
        </div>

        <div class="h-px bg-[#CFA058]/25" aria-hidden="true" />

        <div class="grid grid-cols-2 gap-3">
          <div class="invite-detail flex items-start gap-2.5">
            <Calendar class="mt-0.5 h-4 w-4 shrink-0 text-[#B67A28]" aria-hidden="true" />
            <div>
              <dt class="text-[10.5px] font-bold uppercase tracking-wider text-[#9A6620]">
                Sana
              </dt>
              <dd class="mt-0.5 text-sm font-semibold text-[#1F1209]">
                {{ formattedBookingDate }}
              </dd>
            </div>
          </div>

          <div class="invite-detail flex items-start gap-2.5">
            <Clock class="mt-0.5 h-4 w-4 shrink-0 text-[#B67A28]" aria-hidden="true" />
            <div>
              <dt class="text-[10.5px] font-bold uppercase tracking-wider text-[#9A6620]">
                Vaqt
              </dt>
              <dd class="mt-0.5 text-sm font-semibold tabular-nums text-[#1F1209]">
                {{ booking.selectedTime || '—' }}
              </dd>
            </div>
          </div>
        </div>

        <div class="h-px bg-[#CFA058]/25" aria-hidden="true" />

        <div class="invite-detail flex items-start gap-3">
          <MapPin class="mt-0.5 h-4 w-4 shrink-0 text-[#B67A28]" aria-hidden="true" />
          <div>
            <dt class="text-[10.5px] font-bold uppercase tracking-wider text-[#9A6620]">
              Olib ketish manzili
            </dt>
            <dd class="mt-0.5 text-sm font-semibold text-[#1F1209]">
              {{ location.name }}
            </dd>
            <dd class="mt-0.5 text-xs leading-relaxed text-[#5C3D20]">
              {{ location.address }}
            </dd>
          </div>
        </div>
      </dl>

      <!-- Yandex Maps Action Button (Glowing Gold) -->
      <div class="relative z-10 mt-6 space-y-2.5">
        <a
          :href="yandexMapHref"
          target="_blank"
          rel="noopener noreferrer"
          class="welcome-gold-cta welcome-cta-sheen relative flex min-h-[54px] w-full items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-3 text-[15.5px] font-semibold tracking-wide text-white transition-all duration-300 active:scale-[0.985]"
        >
          <span class="drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]">Yo‘nalishni ko‘rish</span>
          <ExternalLink class="h-4 w-4 text-white" aria-hidden="true" />
        </a>

        <div class="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            class="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-xs font-medium text-[#6B4823] transition-colors hover:text-[#1F1209] cursor-pointer"
            @click="$emit('backToLibrary')"
          >
            <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kutubxonaga qaytish</span>
          </button>

          <button
            type="button"
            class="inline-flex min-h-[44px] items-center px-2 text-xs font-semibold text-[#9A6620] underline decoration-[#C69244]/55 underline-offset-4 transition-colors hover:text-[#1F1209] cursor-pointer"
            @click="$emit('reschedule')"
          >
            Vaqtni o‘zgartirish
          </button>
        </div>
      </div>
    </article>
  </section>
</template>
