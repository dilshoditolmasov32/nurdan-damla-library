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

onMounted(() => {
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
})
</script>

<template>
  <section
    aria-label="Oltin taklifnoma"
    class="relative z-10 flex min-h-[100dvh] w-full items-center justify-center px-4 py-16 sm:px-6"
  >
    <article
      ref="cardRef"
      class="parchment-surface relative mx-auto w-full max-w-[420px] overflow-hidden rounded-3xl border-2 border-[#D4AF37]/75 px-6 py-8 text-[#241912] shadow-[0_28px_70px_rgba(0,0,0,0.82),0_0_50px_rgba(212,175,55,0.22)] sm:px-8 sm:py-9"
    >
      <!-- Ornate golden double frame -->
      <div
        class="pointer-events-none absolute inset-3 rounded-2xl border border-[#A67E26]/40"
        aria-hidden="true"
      />
      <div
        class="pointer-events-none absolute inset-[17px] rounded-xl border border-[#A67E26]/20"
        aria-hidden="true"
      />

      <!-- Top Gold Wax Seal Emblem -->
      <div class="relative z-10 flex flex-col items-center text-center">
        <div
          ref="sealRef"
          class="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#F7E4A1] bg-gradient-to-br from-[#E7C664] via-[#D4AF37] to-[#987118] text-[#1D140E] shadow-[0_10px_24px_rgba(152,113,24,0.45)]"
        >
          <Sparkles class="h-7 w-7" aria-hidden="true" />
        </div>

        <p class="mt-4 text-[11px] font-semibold tracking-[0.26em] text-[#8A641B] uppercase">
          Nurdan Damla · Rasmiy Taklifnoma
        </p>

        <h1 class="mt-2 font-editorial text-[28px] leading-tight font-bold tracking-wide text-[#1E140E] sm:text-[32px]">
          BUYURTMANGIZ TAYYOR! ✨
        </h1>

        <div class="my-4 flex items-center justify-center gap-2.5" aria-hidden="true">
          <span class="h-px w-12 bg-[#9C762B]/45" />
          <span class="h-1.5 w-1.5 rotate-45 bg-[#B38728]" />
          <span class="h-px w-12 bg-[#9C762B]/45" />
        </div>

        <!-- Nurdan Damla Collection Gift Box Preview -->
        <div class="invite-detail mb-4 w-full overflow-hidden rounded-2xl border border-[#A67E26]/35 bg-[#DFC9A4]/40 shadow-[0_8px_20px_rgba(36,25,18,0.18)]">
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
      <dl class="relative z-10 mt-2 space-y-3 rounded-2xl border border-[#A67E26]/28 bg-[#E6D3B1]/55 p-4 text-left">
        <div class="invite-detail flex items-start gap-3">
          <User class="mt-0.5 h-4 w-4 shrink-0 text-[#8A641B]" aria-hidden="true" />
          <div>
            <dt class="text-[11px] font-medium uppercase tracking-wider text-[#7A5B2C]">
              Mehmon
            </dt>
            <dd class="font-editorial text-xl font-semibold text-[#1E140E]">
              {{ booking.visitorName }}
            </dd>
          </div>
        </div>

        <div class="h-px bg-[#9C762B]/20" aria-hidden="true" />

        <div class="grid grid-cols-2 gap-3">
          <div class="invite-detail flex items-start gap-2.5">
            <Calendar class="mt-0.5 h-4 w-4 shrink-0 text-[#8A641B]" aria-hidden="true" />
            <div>
              <dt class="text-[11px] font-medium uppercase tracking-wider text-[#7A5B2C]">
                Sana
              </dt>
              <dd class="mt-0.5 text-sm font-semibold text-[#1E140E]">
                {{ formattedBookingDate }}
              </dd>
            </div>
          </div>

          <div class="invite-detail flex items-start gap-2.5">
            <Clock class="mt-0.5 h-4 w-4 shrink-0 text-[#8A641B]" aria-hidden="true" />
            <div>
              <dt class="text-[11px] font-medium uppercase tracking-wider text-[#7A5B2C]">
                Vaqt
              </dt>
              <dd class="mt-0.5 text-sm font-semibold tabular-nums text-[#1E140E]">
                {{ booking.selectedTime || '—' }}
              </dd>
            </div>
          </div>
        </div>

        <div class="h-px bg-[#9C762B]/20" aria-hidden="true" />

        <div class="invite-detail flex items-start gap-3">
          <MapPin class="mt-0.5 h-4 w-4 shrink-0 text-[#8A641B]" aria-hidden="true" />
          <div>
            <dt class="text-[11px] font-medium uppercase tracking-wider text-[#7A5B2C]">
              Olib ketish manzili
            </dt>
            <dd class="mt-0.5 text-sm font-semibold text-[#1E140E]">
              {{ location.name }}
            </dd>
            <dd class="mt-0.5 text-xs leading-relaxed text-[#4E3924]">
              {{ location.address }}
            </dd>
          </div>
        </div>
      </dl>

      <!-- Yandex Maps Action Button -->
      <div class="relative z-10 mt-6 space-y-2.5">
        <a
          :href="yandexMapHref"
          target="_blank"
          rel="noopener noreferrer"
          class="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full border border-[#8A641B]/50 bg-[#241912] px-6 py-3 text-[15px] font-medium tracking-wide text-[#F4E9D5] shadow-[0_10px_24px_rgba(36,25,18,0.3)] transition-all duration-300 hover:bg-[#332319] active:scale-[0.98]"
        >
          <span>Yo'nalishni ko'rish</span>
          <ExternalLink class="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
        </a>

        <div class="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            class="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-xs font-medium text-[#6B5030] transition-colors hover:text-[#1E140E] cursor-pointer"
            @click="$emit('backToLibrary')"
          >
            <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kutubxonaga qaytish</span>
          </button>

          <button
            type="button"
            class="inline-flex min-h-[44px] items-center px-2 text-xs font-medium text-[#7A5A20] underline decoration-[#9C762B]/45 underline-offset-4 transition-colors hover:text-[#1E140E] cursor-pointer"
            @click="$emit('reschedule')"
          >
            Vaqtni o‘zgartirish
          </button>
        </div>
      </div>
    </article>
  </section>
</template>
