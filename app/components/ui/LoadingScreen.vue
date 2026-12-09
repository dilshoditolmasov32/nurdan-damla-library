<script setup lang="ts">
import { gsap } from 'gsap'
import { Sparkles, Music2 } from 'lucide-vue-next'

interface Props {
  visible: boolean
  ready?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  ready: false,
})

const emit = defineEmits<{
  open: []
}>()

interface TouchSpark {
  id: number
  x: number
  y: number
  size: number
  dx: number
  dy: number
}

const progress = ref(0)
const isReadyToEnter = ref(false)
const isExiting = ref(false)
const touchSparks = ref<TouchSpark[]>([])

const overlayRef = ref<HTMLElement | null>(null)
const emblemRef = ref<HTMLElement | null>(null)

let sparkCounter = 0
let progressTween: gsap.core.Tween | null = null

const phaseText = computed(() => {
  if (isReadyToEnter.value) return 'Sehrli kutubxona sizni kutmoqda'
  if (progress.value < 38) return 'Shamlar yoqilmoqda...'
  if (progress.value < 76) return 'Sahifalar uyg‘onmoqda...'
  return 'Oltin kalit tayyorlanmoqda...'
})

const spawnSparks = (clientX: number, clientY: number, count = 6) => {
  const newItems: TouchSpark[] = []
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.6
    const dist = 24 + Math.random() * 44
    newItems.push({
      id: ++sparkCounter,
      x: clientX,
      y: clientY,
      size: 3 + Math.random() * 4,
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist - 14,
    })
  }
  touchSparks.value = [...touchSparks.value.slice(-24), ...newItems]
  window.setTimeout(() => {
    const ids = new Set(newItems.map((s) => s.id))
    touchSparks.value = touchSparks.value.filter((s) => !ids.has(s.id))
  }, 750)
}

const handleStagePointerDown = (e: PointerEvent) => {
  spawnSparks(e.clientX, e.clientY, 7)
  if (isReadyToEnter.value && !isExiting.value) {
    triggerOpen(e.clientX, e.clientY)
  }
}

const triggerOpen = (x?: number, y?: number) => {
  if (isExiting.value) return
  isExiting.value = true

  if (typeof x === 'number' && typeof y === 'number') {
    spawnSparks(x, y, 12)
  }

  // Emit immediately inside user gesture so background music unlocks synchronously on mobile!
  emit('open')
}

onMounted(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (prefersReducedMotion) {
    progress.value = 100
    isReadyToEnter.value = true
    return
  }

  const state = { val: 0 }
  progressTween = gsap.to(state, {
    val: 100,
    duration: 1.55,
    ease: 'power2.inOut',
    onUpdate: () => {
      progress.value = Math.round(state.val)
    },
    onComplete: () => {
      progress.value = 100
      isReadyToEnter.value = true
    },
  })
})

watch(
  () => props.ready,
  (isAppReady) => {
    if (isAppReady && progress.value >= 100) {
      isReadyToEnter.value = true
    }
  },
)

onBeforeUnmount(() => {
  progressTween?.kill()
})
</script>

<template>
  <Transition
    leave-active-class="transition-all duration-700 ease-in-out"
    leave-to-class="opacity-0 scale-[1.04]"
  >
    <div
      v-if="visible"
      ref="overlayRef"
      role="dialog"
      aria-modal="true"
      aria-label="Nurdan Damla kutubxonasini ochish"
      class="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#140F0C] px-6 text-center select-none"
      :class="isReadyToEnter ? 'cursor-pointer' : ''"
      @pointerdown="handleStagePointerDown"
    >
      <!-- Warm candlelight radial aura -->
      <div
        class="pointer-events-none absolute inset-0"
        style="
          background:
            radial-gradient(circle at 50% 42%, rgba(212, 175, 55, 0.16) 0%, rgba(41, 29, 22, 0.35) 38%, rgba(16, 11, 8, 0.98) 80%);
        "
        aria-hidden="true"
      />

      <!-- Interactive Golden Touch Sparkles -->
      <div class="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <span
          v-for="spark in touchSparks"
          :key="spark.id"
          class="loader-spark absolute rounded-full bg-[#F8E49D]"
          :style="{
            left: `${spark.x}px`,
            top: `${spark.y}px`,
            width: `${spark.size}px`,
            height: `${spark.size}px`,
            '--spark-dx': `${spark.dx}px`,
            '--spark-dy': `${spark.dy}px`,
          }"
        />
      </div>

      <!-- Center Animated Magical Book & Astrolabe Rings -->
      <div ref="emblemRef" class="relative z-10 flex flex-col items-center">
        <div class="relative mb-8 flex h-44 w-44 items-center justify-center">
          <!-- Outer rotating astrolabe dashed ring -->
          <div
            class="loader-spin-slow absolute inset-0 rounded-full border border-dashed border-[#D4AF37]/35"
            aria-hidden="true"
          />
          <!-- Counter-rotating inner ornate gold ring -->
          <div
            class="loader-spin-reverse absolute inset-4 rounded-full border border-[#D4AF37]/25"
            aria-hidden="true"
          >
            <span class="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#F3D578] shadow-[0_0_10px_#D4AF37]" />
            <span class="absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#D4AF37]/80" />
          </div>

          <!-- Warm pulsing glow behind open book -->
          <div
            class="absolute h-24 w-24 rounded-full bg-[#D4AF37]/25 blur-2xl animate-shimmer-soft"
            aria-hidden="true"
          />

          <!-- Animated 3D Magical Open Book -->
          <div class="magical-book relative h-16 w-24 perspective-1200" aria-hidden="true">
            <!-- Left cover & pages -->
            <div class="absolute inset-y-1 left-0 w-1/2 rounded-l-md border border-[#D4AF37]/60 bg-gradient-to-r from-[#2D1F15] to-[#4A3321] shadow-inner" />
            <!-- Right cover & pages -->
            <div class="absolute inset-y-1 right-0 w-1/2 rounded-r-md border border-[#D4AF37]/60 bg-gradient-to-l from-[#2D1F15] to-[#4A3321] shadow-inner" />
            <!-- Left ivory page stack -->
            <div class="absolute inset-y-2 left-1.5 w-[calc(50%-6px)] rounded-l-sm bg-gradient-to-r from-[#E6D3B1] to-[#F7ECD7]" />
            <!-- Right ivory page stack -->
            <div class="absolute inset-y-2 right-1.5 w-[calc(50%-6px)] rounded-r-sm bg-gradient-to-l from-[#E6D3B1] to-[#F7ECD7]" />
            <!-- Flipping magical pages -->
            <div class="magical-page page-1 absolute inset-y-2 right-1.5 w-[calc(50%-6px)] origin-left rounded-r-sm bg-gradient-to-r from-[#F9F0DC] to-[#E5CFA6] shadow-sm" />
            <div class="magical-page page-2 absolute inset-y-2 right-1.5 w-[calc(50%-6px)] origin-left rounded-r-sm bg-gradient-to-r from-[#F9F0DC] to-[#E5CFA6] shadow-sm" />
            <div class="magical-page page-3 absolute inset-y-2 right-1.5 w-[calc(50%-6px)] origin-left rounded-r-sm bg-gradient-to-r from-[#F9F0DC] to-[#E5CFA6] shadow-sm" />
            <!-- Spine golden gleam -->
            <div class="absolute inset-y-1 left-1/2 w-[2px] -translate-x-1/2 bg-[#D4AF37]" />
          </div>
        </div>

        <!-- Brand Title -->
        <p class="text-[11px] font-semibold tracking-[0.32em] text-[#D4AF37] uppercase">
          Nurdan Damla
        </p>

        <!-- Dynamic Poetic Phase Text -->
        <h2 class="mt-2.5 font-editorial text-2xl sm:text-[28px] font-medium text-[#F4E9D5]">
          {{ phaseText }}
        </h2>

        <!-- Progress Line (while loading) -->
        <div
          v-if="!isReadyToEnter"
          class="mt-6 flex w-56 flex-col items-center gap-2.5"
        >
          <div class="h-[3px] w-full overflow-hidden rounded-full bg-[#2F2219]">
            <div
              class="h-full rounded-full bg-gradient-to-r from-[#9E771B] via-[#E8C868] to-[#F7E39C] transition-[width] duration-150"
              :style="{ width: `${progress}%` }"
            />
          </div>
          <div class="flex w-full items-center justify-between text-[11px] text-[#B9A68C]">
            <span>Ekranga tegib uchqun yarating ✨</span>
            <span class="tabular-nums font-medium text-[#E5C76B]">{{ progress }}%</span>
          </div>
        </div>

        <!-- Interactive Wax-Seal / Golden CTA (once ready — 1 tap unlocks music & enters!) -->
        <Transition
          enter-active-class="transition-all duration-500 ease-out"
          enter-from-class="opacity-0 translate-y-3 scale-95"
        >
          <div v-if="isReadyToEnter" class="mt-7 flex flex-col items-center gap-3">
            <button
              type="button"
              class="group relative inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full border border-[#F7E5A3]/70 bg-gradient-to-b from-[#E8C868] via-[#D4AF37] to-[#B2891E] px-7 py-3 text-[15px] font-semibold tracking-wide text-[#17120F] shadow-[0_10px_32px_rgba(212,175,55,0.38)] transition-all duration-300 hover:brightness-105 active:scale-95 cursor-pointer"
              @click.stop="triggerOpen()"
            >
              <Sparkles class="h-4 w-4 transition-transform duration-300 group-hover:rotate-12" aria-hidden="true" />
              <span>Kutubxonani ochish</span>
            </button>

            <p class="inline-flex items-center gap-1.5 text-xs text-[#D4AF37]/85">
              <Music2 class="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
              <span>Sokin musiqa bilan ochiladi · Istalgan joyga bosing</span>
            </p>
          </div>
        </Transition>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
@keyframes spinSlow {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes spinReverse {
  from {
    transform: rotate(360deg);
  }
  to {
    transform: rotate(0deg);
  }
}

@keyframes flipPage {
  0%, 10% {
    transform: rotateY(0deg);
    opacity: 0.95;
  }
  50% {
    transform: rotateY(-180deg);
    opacity: 1;
  }
  90%, 100% {
    transform: rotateY(-180deg);
    opacity: 0;
  }
}

@keyframes sparkBurst {
  0% {
    transform: translate(-50%, -50%) scale(0.4);
    opacity: 1;
  }
  100% {
    transform: translate(calc(-50% + var(--spark-dx)), calc(-50% + var(--spark-dy))) scale(1.25);
    opacity: 0;
  }
}

.loader-spin-slow {
  animation: spinSlow 18s linear infinite;
}

.loader-spin-reverse {
  animation: spinReverse 12s linear infinite;
}

.magical-page {
  animation: flipPage 2.1s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
  backface-visibility: visible;
}

.page-1 {
  animation-delay: 0s;
}

.page-2 {
  animation-delay: 0.65s;
}

.page-3 {
  animation-delay: 1.3s;
}

.loader-spark {
  box-shadow: 0 0 10px 2px rgba(212, 175, 55, 0.8);
  animation: sparkBurst 720ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@media (prefers-reduced-motion: reduce) {
  .loader-spin-slow,
  .loader-spin-reverse,
  .magical-page,
  .loader-spark {
    animation: none !important;
  }
}
</style>
