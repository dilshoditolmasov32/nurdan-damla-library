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

const CELEBRATION_COLORS = ['#F73028', '#FFD166', '#FFFFFF', '#FF9E9A', '#FFF0C4']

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
          colors: ['#FFD166', '#FFFFFF', '#F73028', '#FF9E9A'],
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
    class="relative z-10 flex min-h-[100dvh] w-full items-center justify-center px-4 py-16 sm:px-6"
  >
    <article
      ref="cardRef"
      class="parchment-surface relative mx-auto w-full max-w-[420px] overflow-hidden rounded-3xl border-2 border-[#F73028]/70 px-6 py-8 text-[#240B0C] shadow-[0_28px_70px_rgba(12,2,3,0.82),0_0_52px_rgba(247,48,40,0.28)] sm:px-8 sm:py-9"
    >
      <!-- Ornate crimson double frame -->
      <div
        class="pointer-events-none absolute inset-3 rounded-2xl border border-[#F73028]/30"
        aria-hidden="true"
      />
      <div
        class="pointer-events-none absolute inset-[17px] rounded-xl border border-[#F73028]/15"
        aria-hidden="true"
      />

      <!-- Top Crimson Wax Seal Emblem (tappable for extra celebration burst!) -->
      <div class="relative z-10 flex flex-col items-center text-center">
        <button
          ref="sealRef"
          type="button"
          aria-label="Tabrik konfettisini qayta yoqish"
          class="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#FF9B96] bg-gradient-to-br from-[#FF4C44] via-[#F73028] to-[#B81A14] text-white shadow-[0_10px_26px_rgba(247,48,40,0.45)] transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
          @click="launchCelebration"
        >
          <Sparkles class="h-7 w-7" aria-hidden="true" />
        </button>

        <p class="mt-4 text-[11px] font-semibold tracking-[0.26em] text-[#C81E17] uppercase">
          Nurdan Damla · Rasmiy Taklifnoma
        </p>

        <h1 class="mt-2 font-editorial text-[28px] leading-tight font-bold tracking-wide text-[#22090A] sm:text-[32px]">
          BUYURTMANGIZ TAYYOR! ✨
        </h1>

        <div class="my-4 flex items-center justify-center gap-2.5" aria-hidden="true">
          <span class="h-px w-12 bg-[#F73028]/45" />
          <span class="h-1.5 w-1.5 rotate-45 bg-[#F73028]" />
          <span class="h-px w-12 bg-[#F73028]/45" />
        </div>

        <!-- Nurdan Damla Collection Gift Box Preview -->
        <div class="invite-detail mb-4 w-full overflow-hidden rounded-2xl border border-[#F73028]/35 bg-[#FDECEB]/60 shadow-[0_8px_20px_rgba(36,11,12,0.16)]">
          <img
            src="/images/books/nurdan-damla-tuplami.webp"
            alt="Nurdan Damla kitoblar to‘plami"
            loading="lazy"
            decoding="async"
            class="h-36 w-full object-cover object-center sm:h-40"
          />
        </div>
      </div>

      <!-- Booking Details Grid -->
      <dl class="relative z-10 mt-2 space-y-3 rounded-2xl border border-[#F73028]/25 bg-[#FDECEB]/65 p-4 text-left">
        <div class="invite-detail flex items-start gap-3">
          <User class="mt-0.5 h-4 w-4 shrink-0 text-[#F73028]" aria-hidden="true" />
          <div>
            <dt class="text-[11px] font-medium uppercase tracking-wider text-[#9A3834]">
              Mehmon
            </dt>
            <dd class="font-editorial text-xl font-semibold text-[#22090A]">
              {{ booking.visitorName }}
            </dd>
          </div>
        </div>

        <div class="h-px bg-[#F73028]/18" aria-hidden="true" />

        <div class="grid grid-cols-2 gap-3">
          <div class="invite-detail flex items-start gap-2.5">
            <Calendar class="mt-0.5 h-4 w-4 shrink-0 text-[#F73028]" aria-hidden="true" />
            <div>
              <dt class="text-[11px] font-medium uppercase tracking-wider text-[#9A3834]">
                Sana
              </dt>
              <dd class="mt-0.5 text-sm font-semibold text-[#22090A]">
                {{ formattedBookingDate }}
              </dd>
            </div>
          </div>

          <div class="invite-detail flex items-start gap-2.5">
            <Clock class="mt-0.5 h-4 w-4 shrink-0 text-[#F73028]" aria-hidden="true" />
            <div>
              <dt class="text-[11px] font-medium uppercase tracking-wider text-[#9A3834]">
                Vaqt
              </dt>
              <dd class="mt-0.5 text-sm font-semibold tabular-nums text-[#22090A]">
                {{ booking.selectedTime || '—' }}
              </dd>
            </div>
          </div>
        </div>

        <div class="h-px bg-[#F73028]/18" aria-hidden="true" />

        <div class="invite-detail flex items-start gap-3">
          <MapPin class="mt-0.5 h-4 w-4 shrink-0 text-[#F73028]" aria-hidden="true" />
          <div>
            <dt class="text-[11px] font-medium uppercase tracking-wider text-[#9A3834]">
              Olib ketish manzili
            </dt>
            <dd class="mt-0.5 text-sm font-semibold text-[#22090A]">
              {{ location.name }}
            </dd>
            <dd class="mt-0.5 text-xs leading-relaxed text-[#5C2523]">
              {{ location.address }}
            </dd>
          </div>
        </div>
      </dl>

      <!-- Yandex Maps Action Button (#F73028) -->
      <div class="relative z-10 mt-6 space-y-2.5">
        <a
          :href="yandexMapHref"
          target="_blank"
          rel="noopener noreferrer"
          class="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full border border-[#FF9B96]/50 bg-gradient-to-r from-[#FF4C44] via-[#F73028] to-[#D41D16] px-6 py-3 text-[15px] font-semibold tracking-wide text-white shadow-[0_10px_26px_rgba(247,48,40,0.4)] transition-all duration-300 hover:brightness-110 active:scale-[0.98]"
        >
          <span>Yo'nalishni ko'rish</span>
          <ExternalLink class="h-4 w-4 text-white" aria-hidden="true" />
        </a>

        <div class="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            class="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-xs font-medium text-[#7A302D] transition-colors hover:text-[#22090A] cursor-pointer"
            @click="$emit('backToLibrary')"
          >
            <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kutubxonaga qaytish</span>
          </button>

          <button
            type="button"
            class="inline-flex min-h-[44px] items-center px-2 text-xs font-semibold text-[#C81E17] underline decoration-[#F73028]/45 underline-offset-4 transition-colors hover:text-[#22090A] cursor-pointer"
            @click="$emit('reschedule')"
          >
            Vaqtni o‘zgartirish
          </button>
        </div>
      </div>
    </article>
  </section>
</template>
