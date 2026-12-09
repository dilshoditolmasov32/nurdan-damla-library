<script setup lang="ts">
import { gsap } from 'gsap'
import { ArrowRight } from 'lucide-vue-next'

interface Props {
  initialName?: string
}

const props = withDefaults(defineProps<Props>(), {
  initialName: '',
})

const emit = defineEmits<{
  startAudio: []
  enter: [name: string]
}>()

const nameInput = ref(props.initialName)
watch(
  () => props.initialName,
  (val) => {
    if (val && !nameInput.value) {
      nameInput.value = val
    }
  },
)
const errorText = ref('')
const isOpeningDoors = ref(false)

const rootRef = ref<HTMLElement | null>(null)
const contentRef = ref<HTMLElement | null>(null)
const leftDoorRef = ref<HTMLElement | null>(null)
const rightDoorRef = ref<HTMLElement | null>(null)
const seamGlowRef = ref<HTMLElement | null>(null)

let introCtx: gsap.Context | null = null
let doorTl: gsap.core.Timeline | null = null

onMounted(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReducedMotion || !rootRef.value) return

  introCtx = gsap.context(() => {
    gsap.from('.welcome-reveal', {
      y: 22,
      opacity: 0,
      duration: 1.05,
      stagger: 0.16,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    })
  }, rootRef.value)
})

onBeforeUnmount(() => {
  introCtx?.revert()
  doorTl?.kill()
})

const handleSubmit = () => {
  const trimmed = nameInput.value.trim()
  if (!trimmed) {
    errorText.value = 'Iltimos, ismingizni kiriting.'
    return
  }
  if (trimmed.length < 2) {
    errorText.value = 'Ism kamida 2 ta harfdan iborat bo‘lishi kerak.'
    return
  }

  errorText.value = ''
  if (isOpeningDoors.value) return
  isOpeningDoors.value = true

  // Unlock and start background music synchronously inside user gesture for Mobile Safari
  emit('startAudio')

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (prefersReducedMotion) {
    emit('enter', trimmed)
    return
  }

  // Trigger audio immediately inside the user click call stack via emit callback or pre-emit hook
  doorTl = gsap.timeline({
    onComplete: () => {
      emit('enter', trimmed)
    },
  })

  doorTl
    .to(contentRef.value, {
      opacity: 0,
      scale: 0.96,
      duration: 0.45,
      ease: 'power2.inOut',
    })
    .fromTo(
      seamGlowRef.value,
      { opacity: 0, scaleY: 0.3 },
      { opacity: 1, scaleY: 1, duration: 0.45, ease: 'power2.out' },
      '-=0.15',
    )
    .to(
      leftDoorRef.value,
      {
        rotateY: -102,
        xPercent: -14,
        duration: 1.25,
        ease: 'power3.inOut',
      },
      'doors',
    )
    .to(
      rightDoorRef.value,
      {
        rotateY: 102,
        xPercent: 14,
        duration: 1.25,
        ease: 'power3.inOut',
      },
      'doors',
    )
    .to(
      seamGlowRef.value,
      {
        opacity: 0,
        scaleX: 16,
        duration: 0.9,
        ease: 'power2.in',
      },
      'doors+=0.25',
    )
}
</script>

<template>
  <section
    ref="rootRef"
    aria-label="Kutubxonaga kirish"
    class="relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden px-5 py-16 sm:py-14"
  >
    <!-- Magical Vintage Library Double Doors Overlay (visible & animated on entry) -->
    <div
      class="pointer-events-none fixed inset-0 z-20 flex perspective-1200"
      :class="isOpeningDoors ? 'opacity-100' : 'opacity-0'"
      aria-hidden="true"
    >
      <!-- Left carved wooden door -->
      <div
        ref="leftDoorRef"
        class="relative h-full w-1/2 origin-left border-r border-[#D4AF37]/40 bg-gradient-to-br from-[#2C1E16] via-[#1E140F] to-[#120C09] shadow-[inset_-18px_0_40px_rgba(0,0,0,0.75)]"
      >
        <div class="m-5 flex h-[calc(100%-2.5rem)] flex-col justify-between rounded-sm border border-[#D4AF37]/25 p-4">
          <div class="h-1/2 rounded-sm border border-[#D4AF37]/15 bg-[#17120F]/40" />
          <div class="my-4 flex justify-end">
            <div class="h-12 w-2.5 rounded-full bg-gradient-to-b from-[#F4DF99] via-[#D4AF37] to-[#8C6A1B] shadow-[0_0_14px_rgba(212,175,55,0.5)]" />
          </div>
          <div class="h-1/3 rounded-sm border border-[#D4AF37]/15 bg-[#17120F]/40" />
        </div>
      </div>

      <!-- Warm light pouring through opening doors -->
      <div
        ref="seamGlowRef"
        class="absolute top-0 left-1/2 z-10 h-full w-6 -translate-x-1/2 bg-gradient-to-b from-[#F4E9D5]/20 via-[#D4AF37]/90 to-[#F4E9D5]/20 opacity-0 blur-md"
      />

      <!-- Right carved wooden door -->
      <div
        ref="rightDoorRef"
        class="relative h-full w-1/2 origin-right border-l border-[#D4AF37]/40 bg-gradient-to-bl from-[#2C1E16] via-[#1E140F] to-[#120C09] shadow-[inset_18px_0_40px_rgba(0,0,0,0.75)]"
      >
        <div class="m-5 flex h-[calc(100%-2.5rem)] flex-col justify-between rounded-sm border border-[#D4AF37]/25 p-4">
          <div class="h-1/2 rounded-sm border border-[#D4AF37]/15 bg-[#17120F]/40" />
          <div class="my-4 flex justify-start">
            <div class="h-12 w-2.5 rounded-full bg-gradient-to-b from-[#F4DF99] via-[#D4AF37] to-[#8C6A1B] shadow-[0_0_14px_rgba(212,175,55,0.5)]" />
          </div>
          <div class="h-1/3 rounded-sm border border-[#D4AF37]/15 bg-[#17120F]/40" />
        </div>
      </div>
    </div>

    <!-- Subtle arched architectural framing -->
    <div
      class="pointer-events-none absolute inset-x-4 inset-y-6 mx-auto max-w-md rounded-t-[180px] rounded-b-2xl border border-[#D4AF37]/14"
      aria-hidden="true"
    />

    <!-- Center Editorial Content -->
    <div
      ref="contentRef"
      class="relative z-10 mx-auto w-full max-w-[400px] text-center"
    >
      <!-- Large Hero Collection Image -->
      <div class="welcome-reveal mx-auto mb-5 flex flex-col items-center">
        <div
          class="relative w-full max-w-[300px] sm:max-w-[340px] rounded-3xl border border-[#D4AF37]/55 bg-[#291D16]/85 p-2 shadow-[0_18px_44px_rgba(0,0,0,0.72),0_0_38px_rgba(212,175,55,0.22)]"
        >
          <div class="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
            <img
              src="/images/books/nurdan-damla-tuplami.webp"
              alt="Nurdan Damla kitoblar to‘plami"
              loading="eager"
              decoding="async"
              class="h-full w-full object-cover object-center"
            />
            <div
              class="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_0_24px_rgba(23,18,15,0.32)]"
              aria-hidden="true"
            />
          </div>
        </div>
        <span
          class="mt-4 text-[11px] font-medium tracking-[0.28em] text-[#D4AF37] uppercase"
        >
          Nurdan Damla · 5 talik to‘plam
        </span>
      </div>

      <!-- Collection Description right below the image -->
      <p
        class="welcome-reveal mx-auto max-w-[360px] text-[13.5px] leading-[1.68] text-[#D8C8B0] sm:text-[14.5px]"
      >
        Turk adibasi Nurdan Damla qalamiga mansub eng mashhur kitoblar to‘plami — Islom tarixidagi mo‘tabar va ulug‘ ayollar hayotiga bag‘ishlangan 5 talik badiiy-biografik to‘plamdir. Ushbu kitoblarda tarixiy manbalarga tayangan holda buyuk siymolarning ruhiy dunyosi, oilaviy hayoti, sabri, iymoni va go‘zal axloqi ravon uslubda bayon etiladi.
      </p>

      <!-- Ornate Divider -->
      <div class="welcome-reveal my-5 flex items-center justify-center gap-3" aria-hidden="true">
        <span class="h-px w-12 bg-gradient-to-r from-transparent to-[#D4AF37]/50" />
        <span class="h-1.5 w-1.5 rotate-45 bg-[#D4AF37]/75" />
        <span class="h-px w-12 bg-gradient-to-l from-transparent to-[#D4AF37]/50" />
      </div>

      <!-- Poetic Opening Copy -->
      <h1
        class="welcome-reveal font-editorial text-[26px] leading-[1.2] font-medium text-[#F4E9D5] sm:text-[32px]"
      >
        Har bir hikoyaning o'z boshlanishi bor...
      </h1>

      <p
        class="welcome-reveal mt-2 mb-5 text-[14px] leading-relaxed text-[#B9A68C] sm:text-[15px]"
      >
        Avval siz bilan tanishsak.
      </p>

      <!-- Name Form -->
      <form
        class="welcome-reveal space-y-4"
        novalidate
        @submit.prevent="handleSubmit"
      >
        <div class="text-left">
          <label for="visitor-name-input" class="sr-only">
            Ismingizni kiriting
          </label>
          <input
            id="visitor-name-input"
            v-model="nameInput"
            type="text"
            autocomplete="given-name"
            maxlength="40"
            placeholder="Ismingizni kiriting..."
            :aria-invalid="Boolean(errorText)"
            class="min-h-[52px] w-full rounded-2xl border border-[#D4AF37]/30 bg-[#291D16]/75 px-5 py-3.5 text-center text-base text-[#F4E9D5] placeholder:text-[#B9A68C]/65 shadow-[inset_0_2px_10px_rgba(0,0,0,0.45)] transition-all duration-300 focus:border-[#D4AF37] focus:bg-[#2F2119] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
            @input="errorText = ''"
          />
          <p
            v-if="errorText"
            role="alert"
            class="mt-2 text-center text-xs text-[#E8A598]"
          >
            {{ errorText }}
          </p>
        </div>

        <UiAppButton
          type="submit"
          variant="gold"
          size="lg"
          :full-width="true"
          :loading="isOpeningDoors"
        >
          <span>Kutubxonaga kirish</span>
          <ArrowRight class="h-4 w-4" aria-hidden="true" />
        </UiAppButton>
      </form>

      <p class="welcome-reveal mt-6 text-[11px] tracking-wide text-[#B9A68C]/55">
        Sokin kutubxona musiqasi kirganingizdan so‘ng boshlanadi
      </p>
    </div>
  </section>
</template>
