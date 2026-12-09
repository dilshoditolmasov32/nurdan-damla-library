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
      y: 20,
      opacity: 0,
      duration: 0.95,
      stagger: 0.14,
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

  emit('startAudio')

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (prefersReducedMotion) {
    emit('enter', trimmed)
    return
  }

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
    class="relative flex min-h-[100dvh] w-full items-center justify-center overflow-x-clip px-5 py-10 sm:py-14"
  >
    <!-- Magical Velvet Library Double Doors Overlay -->
    <div
      class="pointer-events-none fixed inset-0 z-20 flex perspective-1200"
      :class="isOpeningDoors ? 'opacity-100' : 'opacity-0'"
      aria-hidden="true"
    >
      <div
        ref="leftDoorRef"
        class="relative h-full w-1/2 origin-left border-r border-[#F0C97A]/40 bg-gradient-to-br from-[#231834] via-[#171024] to-[#0D0916] shadow-[inset_-18px_0_40px_rgba(0,0,0,0.75)]"
      >
        <div class="m-5 flex h-[calc(100%-2.5rem)] flex-col justify-between rounded-sm border border-[#F0C97A]/25 p-4">
          <div class="h-1/2 rounded-sm border border-[#E6A4B4]/18 bg-[#0F0C18]/45" />
          <div class="my-4 flex justify-end">
            <div class="h-12 w-2.5 rounded-full bg-gradient-to-b from-[#FFF0C4] via-[#F0C97A] to-[#B98E3E] shadow-[0_0_16px_rgba(240,201,122,0.55)]" />
          </div>
          <div class="h-1/3 rounded-sm border border-[#E6A4B4]/18 bg-[#0F0C18]/45" />
        </div>
      </div>

      <div
        ref="seamGlowRef"
        class="absolute top-0 left-1/2 z-10 h-full w-6 -translate-x-1/2 bg-gradient-to-b from-[#E6A4B4]/30 via-[#F0C97A]/90 to-[#E6A4B4]/30 opacity-0 blur-md"
      />

      <div
        ref="rightDoorRef"
        class="relative h-full w-1/2 origin-right border-l border-[#F0C97A]/40 bg-gradient-to-bl from-[#231834] via-[#171024] to-[#0D0916] shadow-[inset_18px_0_40px_rgba(0,0,0,0.75)]"
      >
        <div class="m-5 flex h-[calc(100%-2.5rem)] flex-col justify-between rounded-sm border border-[#F0C97A]/25 p-4">
          <div class="h-1/2 rounded-sm border border-[#E6A4B4]/18 bg-[#0F0C18]/45" />
          <div class="my-4 flex justify-start">
            <div class="h-12 w-2.5 rounded-full bg-gradient-to-b from-[#FFF0C4] via-[#F0C97A] to-[#B98E3E] shadow-[0_0_16px_rgba(240,201,122,0.55)]" />
          </div>
          <div class="h-1/3 rounded-sm border border-[#E6A4B4]/18 bg-[#0F0C18]/45" />
        </div>
      </div>
    </div>

    <!-- Subtle arched framing -->
    <div
      class="pointer-events-none absolute inset-x-4 inset-y-5 mx-auto max-w-md rounded-t-[180px] rounded-b-2xl border border-[#E6A4B4]/15"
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
          class="relative w-full max-w-[300px] sm:max-w-[340px] rounded-3xl border border-[#F0C97A]/50 bg-[#1C152B]/85 p-2 shadow-[0_18px_46px_rgba(5,3,12,0.75),0_0_40px_rgba(230,164,180,0.2)]"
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
              class="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_0_24px_rgba(15,12,24,0.28)]"
              aria-hidden="true"
            />
          </div>
        </div>
        <span
          class="mt-4 text-[11px] font-semibold tracking-[0.28em] text-[#F0C97A] uppercase"
        >
          Nurdan Damla · 5 talik to‘plam
        </span>
      </div>

      <!-- Collection Description right below the image -->
      <p
        class="welcome-reveal mx-auto max-w-[370px] text-[15.5px] leading-[1.72] font-normal text-white sm:text-[17px]"
      >
        Turk adibasi Nurdan Damla qalamiga mansub eng mashhur kitoblar to‘plami — Islom tarixidagi mo‘tabar va ulug‘ ayollar hayotiga bag‘ishlangan 5 talik badiiy-biografik to‘plamdir. Ushbu kitoblarda tarixiy manbalarga tayangan holda buyuk siymolarning ruhiy dunyosi, oilaviy hayoti, sabri, iymoni va go‘zal axloqi ravon uslubda bayon etiladi.
      </p>

      <!-- Ornate Divider -->
      <div class="welcome-reveal my-5 flex items-center justify-center gap-3" aria-hidden="true">
        <span class="h-px w-12 bg-gradient-to-r from-transparent to-[#E6A4B4]/60" />
        <span class="h-1.5 w-1.5 rotate-45 bg-[#F0C97A]" />
        <span class="h-px w-12 bg-gradient-to-l from-transparent to-[#E6A4B4]/60" />
      </div>

      <!-- Poetic Opening Copy -->
      <h1
        class="welcome-reveal font-editorial text-[26px] leading-[1.2] font-semibold text-white sm:text-[32px]"
      >
        Har bir hikoyaning o'z boshlanishi bor...
      </h1>

      <p
        class="welcome-reveal mt-2 mb-5 text-[14.5px] leading-relaxed text-[#DDD4E8] sm:text-[15.5px]"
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
            class="min-h-[54px] w-full rounded-2xl border border-[#F0C97A]/35 bg-[#1D152C]/85 px-5 py-3.5 text-center text-base text-white placeholder:text-[#C7BBD6]/70 shadow-[inset_0_2px_10px_rgba(0,0,0,0.45)] transition-all duration-300 focus:border-[#F0C97A] focus:bg-[#251B38] focus:outline-none focus:ring-2 focus:ring-[#E6A4B4]/30"
            @input="errorText = ''"
          />
          <p
            v-if="errorText"
            role="alert"
            class="mt-2 text-center text-xs text-[#F5B0C0]"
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
    </div>
  </section>
</template>
