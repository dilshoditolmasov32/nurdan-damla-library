<script setup lang="ts">
import { gsap } from 'gsap'
import { ArrowRight, BookOpen, MapPin, User, X } from 'lucide-vue-next'
import { BOOKS_CONFIG } from '~/data/books'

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

const runtimeConfig = useRuntimeConfig()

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
const activeModal = ref<'books' | 'about' | 'contact' | null>(null)

const rootRef = ref<HTMLElement | null>(null)
const contentRef = ref<HTMLElement | null>(null)
const inputElRef = ref<HTMLInputElement | null>(null)
const leftDoorRef = ref<HTMLElement | null>(null)
const rightDoorRef = ref<HTMLElement | null>(null)
const seamGlowRef = ref<HTMLElement | null>(null)

let introCtx: gsap.Context | null = null
let doorTl: gsap.core.Timeline | null = null

const pickupInfo = computed(() => ({
  name: String(runtimeConfig.public.pickupLocationName || 'Nurdan Damla — Sovg‘a topshirish maskani'),
  address: String(runtimeConfig.public.pickupAddress || ''),
  mapUrl: String(runtimeConfig.public.pickupMapUrl || ''),
  note: String(runtimeConfig.public.pickupNote || 'Tashrifingizni kutib qolamiz'),
}))

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && activeModal.value) {
    activeModal.value = null
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReducedMotion || !rootRef.value) return

  introCtx = gsap.context(() => {
    gsap.from('.welcome-reveal', {
      y: 18,
      opacity: 0,
      duration: 0.85,
      stagger: 0.1,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    })
  }, rootRef.value)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
  introCtx?.revert()
  doorTl?.kill()
})

const focusNameInput = () => {
  activeModal.value = null
  nextTick(() => {
    inputElRef.value?.focus()
    inputElRef.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  })
}

const handleNavbarEnter = () => {
  const trimmed = nameInput.value.trim()
  if (trimmed.length >= 2) {
    handleSubmit()
    return
  }
  focusNameInput()
}

const handleSubmit = () => {
  const trimmed = nameInput.value.trim()
  if (!trimmed) {
    errorText.value = 'Iltimos, ismingizni kiriting.'
    focusNameInput()
    return
  }
  if (trimmed.length < 2) {
    errorText.value = 'Ism kamida 2 ta harfdan iborat bo‘lishi kerak.'
    focusNameInput()
    return
  }

  errorText.value = ''
  activeModal.value = null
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
      scale: 0.97,
      duration: 0.42,
      ease: 'power2.inOut',
    })
    .fromTo(
      seamGlowRef.value,
      { opacity: 0, scaleY: 0.3 },
      { opacity: 1, scaleY: 1, duration: 0.42, ease: 'power2.out' },
      '-=0.14',
    )
    .to(
      leftDoorRef.value,
      {
        rotateY: -102,
        xPercent: -14,
        duration: 1.2,
        ease: 'power3.inOut',
      },
      'doors',
    )
    .to(
      rightDoorRef.value,
      {
        rotateY: 102,
        xPercent: 14,
        duration: 1.2,
        ease: 'power3.inOut',
      },
      'doors',
    )
    .to(
      seamGlowRef.value,
      {
        opacity: 0,
        scaleX: 16,
        duration: 0.85,
        ease: 'power2.in',
      },
      'doors+=0.24',
    )
}
</script>

<template>
  <section
    ref="rootRef"
    aria-label="Kutubxonaga kirish"
    class="relative z-30 flex min-h-[100dvh] w-full flex-col overflow-hidden bg-[#060E1C] text-white"
  >
    <!-- Ambient Midnight & Warm Lantern Background Layers -->
    <div class="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      <!-- Deep midnight sky radial gradient -->
      <div
        class="absolute inset-0 bg-[radial-gradient(ellipse_78%_68%_at_68%_34%,rgba(24,52,98,0.52)_0%,rgba(9,20,38,0.9)_52%,rgba(5,11,22,1)_100%)]"
      />

      <!-- Warm golden glow behind book collection (desktop right / mobile center) -->
      <div
        class="absolute top-[42%] left-1/2 h-[340px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E8A348]/20 blur-[90px] lg:top-[52%] lg:left-[69%] lg:h-[460px] lg:w-[540px] lg:bg-[#E8A348]/22 lg:blur-[115px]"
      />

      <!-- Cool moonlit sapphire halo near top-right arch -->
      <div
        class="absolute top-[12%] right-[6%] h-[280px] w-[280px] rounded-full bg-[#2C5FB8]/22 blur-[95px] lg:h-[380px] lg:w-[380px]"
      />

      <!-- Desktop mahogany table surface & golden reflection along bottom -->
      <div
        class="hidden lg:block absolute inset-x-0 bottom-0 h-[31%] bg-[linear-gradient(180deg,rgba(6,14,28,0)_0%,rgba(28,14,8,0.68)_38%,rgba(38,19,9,0.94)_74%,rgba(16,8,4,0.99)_100%)]"
      />
      <div
        class="hidden lg:block absolute bottom-[4%] left-[56%] h-[160px] w-[640px] -translate-x-1/4 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(240,168,72,0.28)_0%,rgba(180,98,32,0.12)_50%,transparent_76%)] blur-2xl"
      />
      <div
        class="hidden lg:block absolute inset-x-0 bottom-[26%] h-px bg-gradient-to-r from-transparent via-[#DFAA60]/18 to-transparent"
      />

      <!-- Desktop far-left & far-right subtle Islamic geometric mashrabiya lattice -->
      <svg
        class="hidden xl:block absolute top-14 left-0 h-[62%] w-[110px] opacity-[0.11]"
        viewBox="0 0 110 500"
        fill="none"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern id="mashrabiya-left" width="36" height="36" patternUnits="userSpaceOnUse">
            <path d="M18 0L36 18L18 36L0 18Z" stroke="#E7BC78" stroke-width="0.9" />
            <circle cx="18" cy="18" r="5" stroke="#E7BC78" stroke-width="0.7" />
          </pattern>
          <linearGradient id="fade-left" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="white" stop-opacity="1" />
            <stop offset="100%" stop-color="white" stop-opacity="0" />
          </linearGradient>
          <mask id="mask-left">
            <rect width="110" height="500" fill="url(#fade-left)" />
          </mask>
        </defs>
        <rect width="110" height="500" fill="url(#mashrabiya-left)" mask="url(#mask-left)" />
      </svg>

      <svg
        class="hidden xl:block absolute top-14 right-0 h-[62%] w-[110px] opacity-[0.11]"
        viewBox="0 0 110 500"
        fill="none"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern id="mashrabiya-right" width="36" height="36" patternUnits="userSpaceOnUse">
            <path d="M18 0L36 18L18 36L0 18Z" stroke="#E7BC78" stroke-width="0.9" />
            <circle cx="18" cy="18" r="5" stroke="#E7BC78" stroke-width="0.7" />
          </pattern>
          <linearGradient id="fade-right" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0%" stop-color="white" stop-opacity="1" />
            <stop offset="100%" stop-color="white" stop-opacity="0" />
          </linearGradient>
          <mask id="mask-right">
            <rect width="110" height="500" fill="url(#fade-right)" />
          </mask>
        </defs>
        <rect width="110" height="500" fill="url(#mashrabiya-right)" mask="url(#mask-right)" />
      </svg>

      <!-- Mobile bottom delicate Islamic ogee arch arabesque flourish -->
      <svg
        class="lg:hidden absolute inset-x-0 bottom-0 h-[92px] w-full opacity-90"
        viewBox="0 0 420 96"
        fill="none"
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <linearGradient id="arch-gold-stroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#D49A4C" stop-opacity="0.08" />
            <stop offset="30%" stop-color="#F0C67F" stop-opacity="0.72" />
            <stop offset="50%" stop-color="#FFE7B3" stop-opacity="0.95" />
            <stop offset="70%" stop-color="#F0C67F" stop-opacity="0.72" />
            <stop offset="100%" stop-color="#D49A4C" stop-opacity="0.08" />
          </linearGradient>
          <radialGradient id="arch-fill-glow" cx="50%" cy="100%" r="55%">
            <stop offset="0%" stop-color="#C88A3B" stop-opacity="0.22" />
            <stop offset="65%" stop-color="#7A4C18" stop-opacity="0.07" />
            <stop offset="100%" stop-color="#060E1C" stop-opacity="0" />
          </radialGradient>
        </defs>
        <!-- Ogee Arch Fill -->
        <path
          d="M-10 96 C62 88, 128 56, 168 42 C188 35, 202 22, 210 8 C218 22, 232 35, 252 42 C292 56, 358 88, 430 96 Z"
          fill="url(#arch-fill-glow)"
        />
        <!-- Outer Ogee Arch Contour -->
        <path
          d="M-10 95 C62 87, 128 55, 168 41 C188 34, 202 22, 210 8 C218 22, 232 34, 252 41 C292 55, 358 87, 430 95"
          stroke="url(#arch-gold-stroke)"
          stroke-width="1.35"
        />
        <!-- Inner Parallel Arch -->
        <path
          d="M16 96 C82 88, 138 61, 174 49 C191 43, 203 33, 210 21 C217 33, 229 43, 246 49 C282 61, 338 88, 404 96"
          stroke="url(#arch-gold-stroke)"
          stroke-width="0.85"
          stroke-opacity="0.65"
        />
        <!-- Subtle Central Arabesque Filigree -->
        <path
          d="M210 24 C202 42, 188 58, 164 74 M210 24 C218 42, 232 58, 256 74 M210 38 C196 58, 182 74, 150 92 M210 38 C224 58, 238 74, 270 92 M186 72 C198 64, 222 64, 234 72 M170 86 C194 74, 226 74, 250 86"
          stroke="#E8BC76"
          stroke-width="0.75"
          stroke-opacity="0.34"
        />
        <circle cx="210" cy="40" r="3.2" stroke="#F6D598" stroke-width="0.85" stroke-opacity="0.55" />
      </svg>
    </div>

    <!-- Magical Royal Double Doors Transition Overlay -->
    <div
      class="pointer-events-none fixed inset-0 z-50 flex perspective-1200"
      :class="isOpeningDoors ? 'opacity-100' : 'opacity-0'"
      aria-hidden="true"
    >
      <div
        ref="leftDoorRef"
        class="relative h-full w-1/2 origin-left border-r border-[#E8BE78]/45 bg-gradient-to-br from-[#12233E] via-[#0A1527] to-[#050B16] shadow-[inset_-18px_0_40px_rgba(0,0,0,0.78)]"
      >
        <div class="m-5 flex h-[calc(100%-2.5rem)] flex-col justify-between rounded-sm border border-[#E8BE78]/30 p-4">
          <div class="h-1/2 rounded-sm border border-[#E8BE78]/18 bg-[#060E1C]/55" />
          <div class="my-4 flex justify-end">
            <div class="h-12 w-2.5 rounded-full bg-gradient-to-b from-[#FFF0C8] via-[#E8B86A] to-[#9E6520] shadow-[0_0_16px_rgba(232,184,106,0.65)]" />
          </div>
          <div class="h-1/3 rounded-sm border border-[#E8BE78]/18 bg-[#060E1C]/55" />
        </div>
      </div>

      <div
        ref="seamGlowRef"
        class="absolute top-0 left-1/2 z-10 h-full w-6 -translate-x-1/2 bg-gradient-to-b from-[#FFF1CC]/35 via-[#F3B95F]/95 to-[#FFF1CC]/35 opacity-0 blur-md"
      />

      <div
        ref="rightDoorRef"
        class="relative h-full w-1/2 origin-right border-l border-[#E8BE78]/45 bg-gradient-to-bl from-[#12233E] via-[#0A1527] to-[#050B16] shadow-[inset_18px_0_40px_rgba(0,0,0,0.78)]"
      >
        <div class="m-5 flex h-[calc(100%-2.5rem)] flex-col justify-between rounded-sm border border-[#E8BE78]/30 p-4">
          <div class="h-1/2 rounded-sm border border-[#E8BE78]/18 bg-[#060E1C]/55" />
          <div class="my-4 flex justify-start">
            <div class="h-12 w-2.5 rounded-full bg-gradient-to-b from-[#FFF0C8] via-[#E8B86A] to-[#9E6520] shadow-[0_0_16px_rgba(232,184,106,0.65)]" />
          </div>
          <div class="h-1/3 rounded-sm border border-[#E8BE78]/18 bg-[#060E1C]/55" />
        </div>
      </div>
    </div>

    <!-- Main Interactive Content Wrapper -->
    <div ref="contentRef" class="relative z-10 flex min-h-[100dvh] w-full flex-col">
      <!-- DESKTOP TOP NAVIGATION BAR -->
      <header class="hidden lg:block w-full">
        <div class="mx-auto flex w-full max-w-[1360px] items-center justify-between px-8 xl:px-14 py-5">
          <!-- Brand Logo -->
          <button
            type="button"
            class="welcome-reveal group flex items-center gap-3 text-left cursor-pointer"
            @click="activeModal = null"
          >
            <!-- Custom Open Book Line Emblem -->
            <svg
              class="h-9 w-10 shrink-0 text-[#E8BE78] transition-transform duration-300 group-hover:scale-105"
              viewBox="0 0 44 36"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M22 8.5C18.5 5.4 13.4 4.2 7 4.8V26.8C13.4 26.2 18.5 27.5 22 30.8M22 8.5C25.5 5.4 30.6 4.2 37 4.8V26.8C30.6 26.2 25.5 27.5 22 30.8M22 8.5V30.8"
                stroke="currentColor"
                stroke-width="1.65"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M4 8.2V29.8C11.2 29.2 17.5 30.4 22 33.4C26.5 30.4 32.8 29.2 40 29.8V8.2"
                stroke="currentColor"
                stroke-width="1.35"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-opacity="0.72"
              />
              <path
                d="M11 10.5H17.5M11 15H17.5M11 19.5H16.5M26.5 10.5H33M26.5 15H33M27.5 19.5H33"
                stroke="currentColor"
                stroke-width="1.2"
                stroke-linecap="round"
                stroke-opacity="0.78"
              />
            </svg>
            <span class="font-editorial flex flex-col text-[19px] leading-[1.04] font-semibold tracking-[0.01em] text-[#FAF1E2]">
              <span>Nurdan</span>
              <span>Damla</span>
            </span>
          </button>

          <!-- Center Nav Links -->
          <nav aria-label="Asosiy navigatsiya" class="welcome-reveal flex items-center gap-7 xl:gap-9">
            <button
              type="button"
              class="rounded-full border border-[#E5BC7C]/70 bg-[#101C2F]/80 px-5 py-1.5 text-[14px] font-medium text-[#FCEBD0] shadow-[0_0_18px_rgba(232,188,120,0.16)] transition hover:border-[#F5D396] cursor-pointer"
              @click="activeModal = null"
            >
              Bosh sahifa
            </button>
            <button
              type="button"
              class="text-[14px] font-normal text-[#DFE6F0]/88 transition hover:text-[#F8D9A2] cursor-pointer"
              @click="activeModal = 'books'"
            >
              Kitoblar
            </button>
            <button
              type="button"
              class="text-[14px] font-normal text-[#DFE6F0]/88 transition hover:text-[#F8D9A2] cursor-pointer"
              @click="activeModal = 'about'"
            >
              Loyiha haqida
            </button>
            <button
              type="button"
              class="text-[14px] font-normal text-[#DFE6F0]/88 transition hover:text-[#F8D9A2] cursor-pointer"
              @click="activeModal = 'contact'"
            >
              Aloqa
            </button>
          </nav>

          <!-- Top-right Outline Pill CTA -->
          <button
            type="button"
            class="welcome-reveal inline-flex items-center gap-2.5 rounded-full border border-[#E5BC7C]/75 bg-[#0C1728]/78 px-5 py-2 text-[14px] font-medium text-[#FFF8EB] shadow-[0_0_20px_rgba(232,188,120,0.14)] backdrop-blur-sm transition-all duration-300 hover:border-[#F7D79B] hover:bg-[#15243A] hover:shadow-[0_0_24px_rgba(232,188,120,0.26)] active:scale-[0.98] cursor-pointer"
            @click="handleNavbarEnter"
          >
            <BookOpen class="h-4 w-4 text-[#F0C882]" aria-hidden="true" />
            <span>Kutubxonaga kirish</span>
            <ArrowRight class="h-4 w-4 text-[#F0C882]" aria-hidden="true" />
          </button>
        </div>
        <!-- Subtle golden hairline below navbar -->
        <div class="mx-auto max-w-[1360px] px-8 xl:px-14">
          <div class="h-px w-full bg-gradient-to-r from-[#E5BC7C]/10 via-[#E5BC7C]/26 to-[#E5BC7C]/10" />
        </div>
      </header>

      <!-- HERO MAIN SECTION -->
      <div
        class="mx-auto flex w-full max-w-[1360px] flex-1 flex-col justify-center px-5 pt-6 pb-14 sm:px-8 sm:pt-9 lg:px-8 lg:py-8 xl:px-14"
      >
        <div
          class="grid w-full grid-cols-1 items-center gap-y-2 lg:grid-cols-12 lg:grid-rows-[minmax(0,1.22fr)_minmax(0,1fr)] lg:gap-x-6 xl:gap-x-10"
        >
          <!-- BLOCK 1: BADGE + TITLE + FLOURISH + DESCRIPTION -->
          <div
            class="flex flex-col items-center text-center lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:items-start lg:self-end lg:text-left"
          >
            <!-- Top Pill Badge -->
            <div
              class="welcome-reveal inline-flex items-center gap-2 rounded-full border border-[#DFB574]/60 bg-[#0B1628]/75 px-4 py-1.5 shadow-[0_0_22px_rgba(223,181,116,0.12)] backdrop-blur-sm"
            >
              <BookOpen class="h-3.5 w-3.5 shrink-0 text-[#ECC47E]" aria-hidden="true" />
              <span
                class="text-[11px] font-medium tracking-[0.14em] text-[#F4D9A8] uppercase lg:text-[11.5px]"
              >
                <span class="hidden lg:inline">NURDAN DAMLA — </span>5 TALIK TO‘PLAM
              </span>
            </div>

            <!-- Main Editorial Title -->
            <h1
              class="welcome-reveal font-editorial welcome-gold-title mt-3.5 text-[42px] leading-[1.06] font-semibold tracking-[0.01em] sm:text-[50px] lg:mt-5 lg:text-[58px] xl:text-[66px]"
            >
              Nurdan Damla
            </h1>

            <!-- Ornate Golden Diamond Flourish Divider -->
            <div
              class="welcome-reveal mt-3 mb-3.5 flex w-full max-w-[230px] items-center justify-center lg:mt-4 lg:mb-5 lg:max-w-[330px] lg:justify-start"
              aria-hidden="true"
            >
              <svg
                class="h-[18px] w-full text-[#E5B870]"
                viewBox="0 0 320 18"
                fill="none"
                preserveAspectRatio="xMidYMid meet"
              >
                <defs>
                  <linearGradient id="divider-fade-l" x1="0" y1="9" x2="128" y2="9" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#E5B870" stop-opacity="0" />
                    <stop offset="70%" stop-color="#F2CA86" stop-opacity="0.85" />
                    <stop offset="100%" stop-color="#FBE2B0" stop-opacity="1" />
                  </linearGradient>
                  <linearGradient id="divider-fade-r" x1="192" y1="9" x2="320" y2="9" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#FBE2B0" stop-opacity="1" />
                    <stop offset="30%" stop-color="#F2CA86" stop-opacity="0.85" />
                    <stop offset="100%" stop-color="#E5B870" stop-opacity="0" />
                  </linearGradient>
                </defs>
                <line x1="6" y1="9" x2="128" y2="9" stroke="url(#divider-fade-l)" stroke-width="1.15" />
                <line x1="192" y1="9" x2="314" y2="9" stroke="url(#divider-fade-r)" stroke-width="1.15" />
                <!-- Side small diamonds -->
                <path d="M135 9L141 5.5L147 9L141 12.5Z" stroke="#F0C67F" stroke-width="1" />
                <path d="M173 9L179 5.5L185 9L179 12.5Z" stroke="#F0C67F" stroke-width="1" />
                <!-- Center filigree diamond -->
                <path d="M149 9L160 2.5L171 9L160 15.5Z" stroke="#FBE2B0" stroke-width="1.2" />
                <path d="M155.5 9L160 6.2L164.5 9L160 11.8Z" fill="#F6D18F" />
                <!-- Delicate accent dots -->
                <circle cx="129" cy="9" r="1.4" fill="#F0C67F" />
                <circle cx="191" cy="9" r="1.4" fill="#F0C67F" />
              </svg>
            </div>

            <!-- Concise Editorial Collection Description -->
            <p
              class="welcome-reveal max-w-[335px] text-[14.5px] leading-[1.62] font-normal text-[#E7EDF6]/92 sm:max-w-[400px] sm:text-[15.5px] lg:max-w-[445px] lg:text-[16.5px] lg:leading-[1.68]"
            >
              Turk adibasi Nurdan Damla qalamiga mansub eng mashhur kitoblar to‘plami — Islom tarixidagi mo‘tabar va ulug‘ ayollar hayotiga bag‘ishlangan 5 talik badiiy-biografik to‘plam.
            </p>
          </div>

          <!-- BLOCK 2: HERO 5-BOOK COLLECTION SCENE -->
          <div
            class="welcome-reveal relative -mx-5 my-1 flex items-center justify-center sm:mx-0 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:my-0 lg:justify-end"
          >
            <!-- Soft warm pedestal glow beneath the image -->
            <div
              class="pointer-events-none absolute inset-x-[12%] bottom-[6%] h-[28%] rounded-full bg-[#EB9E44]/28 blur-3xl lg:inset-x-[10%] lg:bottom-[4%] lg:h-[30%] lg:bg-[#EB9E44]/30"
              aria-hidden="true"
            />

            <!-- Seamless Blended Book Collection Image -->
            <div
              class="relative w-full max-w-[430px] sm:max-w-[480px] lg:max-w-[660px] xl:max-w-[730px]"
            >
              <img
                src="/images/books/nurdan-damla-kitobi-tuplami-new.webp"
                alt="Nurdan Damla — 5 talik kitoblar to‘plami: Hazrati Zaynab, Oisha, Maryam, Xadicha va Fotima"
                loading="eager"
                decoding="async"
                fetchpriority="high"
                class="welcome-hero-mask block aspect-[1/0.86] w-full object-cover object-center select-none sm:aspect-[1/0.9] lg:aspect-[1/0.94]"
              />
            </div>
          </div>

          <!-- BLOCK 3: NAME INPUT + GLOWING GOLDEN CTA FORM -->
          <div
            class="welcome-reveal mx-auto mt-1 w-full max-w-[360px] sm:max-w-[395px] lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:mx-0 lg:mt-8 lg:max-w-[420px] lg:self-start"
          >
            <form class="space-y-4" novalidate @submit.prevent="handleSubmit">
              <div>
                <label for="visitor-name-input" class="sr-only">
                  Ismingizni kiriting
                </label>

                <div
                  class="welcome-name-pill relative flex h-[54px] w-full items-center rounded-full pl-4 pr-2 transition-all duration-300 lg:h-[58px] lg:pl-5 lg:pr-2"
                >
                  <User
                    class="h-5 w-5 shrink-0 text-[#E5B870]/90"
                    :stroke-width="1.65"
                    aria-hidden="true"
                  />

                  <input
                    id="visitor-name-input"
                    ref="inputElRef"
                    v-model="nameInput"
                    type="text"
                    autocomplete="given-name"
                    maxlength="40"
                    placeholder="Ismingizni kiriting..."
                    :aria-invalid="Boolean(errorText)"
                    class="h-full w-full bg-transparent px-3.5 text-[15.5px] font-normal text-white placeholder:text-[#B9C5D6]/75 focus:outline-none lg:text-[16px]"
                    @input="errorText = ''"
                  />

                  <!-- Desktop inline glowing amber arrow submit button -->
                  <button
                    type="submit"
                    aria-label="Ismni tasdiqlash va kutubxonaga kirish"
                    :disabled="isOpeningDoors"
                    class="welcome-inline-arrow-btn hidden lg:flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition-all duration-300 hover:scale-105 hover:brightness-110 active:scale-95 disabled:opacity-50 cursor-pointer"
                  >
                    <ArrowRight class="h-4.5 w-4.5" :stroke-width="2.2" aria-hidden="true" />
                  </button>
                </div>

                <p
                  v-if="errorText"
                  role="alert"
                  class="mt-2 text-center text-xs font-medium text-[#FFC299] lg:pl-4 lg:text-left"
                >
                  {{ errorText }}
                </p>
              </div>

              <!-- Primary Glowing Champagne-Gold Pill CTA -->
              <button
                type="submit"
                :disabled="isOpeningDoors"
                :aria-busy="isOpeningDoors"
                class="welcome-gold-cta welcome-cta-sheen relative flex h-[56px] w-full items-center justify-center gap-3 overflow-hidden rounded-full px-6 text-[16px] font-semibold tracking-[0.01em] text-white transition-all duration-300 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-60 cursor-pointer lg:h-[58px] lg:text-[16.5px]"
              >
                <BookOpen class="h-5 w-5 shrink-0 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]" aria-hidden="true" />
                <span class="drop-shadow-[0_1px_2px_rgba(0,0,0,0.32)]">
                  {{ isOpeningDoors ? 'Kutubxona ochilmoqda...' : 'Kutubxonaga kirish' }}
                </span>
                <ArrowRight class="h-4.5 w-4.5 shrink-0 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- DESKTOP INFO MODALS (Kitoblar / Loyiha haqida / Aloqa) -->
    <Transition
      enter-active-class="transition-all duration-250 ease-out"
      leave-active-class="transition-all duration-200 ease-in"
      enter-from-class="opacity-0"
      leave-to-class="opacity-0"
    >
      <div
        v-if="activeModal"
        role="dialog"
        aria-modal="true"
        class="fixed inset-0 z-50 flex items-center justify-center bg-[#030812]/78 p-5 backdrop-blur-md"
        @click.self="activeModal = null"
      >
        <div
          class="relative w-full max-w-[540px] rounded-3xl border border-[#E5BC7C]/40 bg-gradient-to-b from-[#0E1C33] to-[#081120] p-7 text-left shadow-[0_28px_70px_rgba(0,0,0,0.75),0_0_40px_rgba(229,188,124,0.14)]"
        >
          <button
            type="button"
            aria-label="Yopish"
            class="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#E5BC7C]/30 bg-[#0A1424]/80 text-[#E5BC7C] transition hover:border-[#F5D396] hover:text-white cursor-pointer"
            @click="activeModal = null"
          >
            <X class="h-4 w-4" aria-hidden="true" />
          </button>

          <!-- Kitoblar Modal -->
          <template v-if="activeModal === 'books'">
            <span class="text-[11px] font-semibold tracking-[0.2em] text-[#E8BE78] uppercase">
              Nurdan Damla · 5 talik to‘plam
            </span>
            <h2 class="font-editorial welcome-gold-title mt-1 text-3xl font-semibold">
              To‘plamdagi kitoblar
            </h2>
            <ul class="mt-5 space-y-2.5">
              <li
                v-for="book in BOOKS_CONFIG"
                :key="book.id"
                class="flex items-center gap-3.5 rounded-2xl border border-[#E5BC7C]/18 bg-[#0A1526]/75 px-4 py-3"
              >
                <span
                  class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                  :style="{ backgroundColor: book.accentColor }"
                >
                  {{ book.order }}
                </span>
                <div class="min-w-0 flex-1">
                  <p class="font-editorial text-[16px] font-semibold text-[#FAF1E2]">
                    {{ book.title }}
                  </p>
                  <p class="text-xs text-[#C6D2E3]/80">
                    {{ book.subtitle }}
                  </p>
                </div>
              </li>
            </ul>
            <button
              type="button"
              class="welcome-gold-cta mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-white cursor-pointer"
              @click="handleNavbarEnter"
            >
              <span>Kutubxonaga kirib ko‘rish</span>
              <ArrowRight class="h-4 w-4" aria-hidden="true" />
            </button>
          </template>

          <!-- Loyiha haqida Modal -->
          <template v-else-if="activeModal === 'about'">
            <span class="text-[11px] font-semibold tracking-[0.2em] text-[#E8BE78] uppercase">
              Loyiha haqida
            </span>
            <h2 class="font-editorial welcome-gold-title mt-1 text-3xl font-semibold">
              Nurdan Damla to‘plami
            </h2>
            <p class="mt-4 text-[15px] leading-[1.75] text-[#E4EBF5]/90">
              Turk adibasi Nurdan Damla qalamiga mansub eng mashhur kitoblar to‘plami — Islom tarixidagi mo‘tabar va ulug‘ ayollar hayotiga bag‘ishlangan 5 talik badiiy-biografik to‘plamdir.
            </p>
            <p class="mt-3 text-[15px] leading-[1.75] text-[#C9D4E4]/85">
              Ushbu kitoblarda tarixiy manbalarga tayangan holda buyuk siymolarning ruhiy dunyosi, oilaviy hayoti, sabri, iymoni va go‘zal axloqi ravon uslubda bayon etiladi.
            </p>
            <button
              type="button"
              class="welcome-gold-cta mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-white cursor-pointer"
              @click="handleNavbarEnter"
            >
              <span>Kutubxonaga kirish</span>
              <ArrowRight class="h-4 w-4" aria-hidden="true" />
            </button>
          </template>

          <!-- Aloqa Modal -->
          <template v-else-if="activeModal === 'contact'">
            <span class="text-[11px] font-semibold tracking-[0.2em] text-[#E8BE78] uppercase">
              Aloqa va manzil
            </span>
            <h2 class="font-editorial welcome-gold-title mt-1 text-3xl font-semibold">
              Sovg‘a topshirish maskani
            </h2>
            <div class="mt-5 rounded-2xl border border-[#E5BC7C]/22 bg-[#0A1526]/80 p-4">
              <div class="flex items-start gap-3">
                <MapPin class="mt-0.5 h-5 w-5 shrink-0 text-[#E8BE78]" aria-hidden="true" />
                <div>
                  <p class="font-medium text-[#FAF1E2]">
                    {{ pickupInfo.name }}
                  </p>
                  <p v-if="pickupInfo.address" class="mt-1 text-sm text-[#C6D2E3]/85">
                    {{ pickupInfo.address }}
                  </p>
                  <p class="mt-1.5 text-xs text-[#E8BE78]/90">
                    {{ pickupInfo.note }}
                  </p>
                </div>
              </div>
            </div>
            <div class="mt-6 flex flex-wrap gap-3">
              <a
                v-if="pickupInfo.mapUrl"
                :href="pickupInfo.mapUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="flex h-12 flex-1 items-center justify-center gap-2 rounded-full border border-[#E5BC7C]/55 bg-[#101E35] px-5 text-sm font-medium text-[#FCEBD0] transition hover:border-[#F7D79B]"
              >
                <MapPin class="h-4 w-4" aria-hidden="true" />
                <span>Xaritada ko‘rish</span>
              </a>
              <button
                type="button"
                class="welcome-gold-cta flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold text-white cursor-pointer"
                @click="handleNavbarEnter"
              >
                <span>Kutubxonaga kirish</span>
                <ArrowRight class="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </template>
        </div>
      </div>
    </Transition>
  </section>
</template>
