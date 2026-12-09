<script setup lang="ts">
import type { Container, ISourceOptions } from '@tsparticles/engine'

interface Props {
  density?: 'subtle' | 'normal' | 'rich'
}

const props = withDefaults(defineProps<Props>(), {
  density: 'normal',
})

const containerId = 'nurdan-snow-particles'
let snowContainer: Container | undefined

const particleCount = computed(() => {
  if (props.density === 'subtle') return 42
  if (props.density === 'rich') return 88
  return 64
})

onMounted(async () => {
  if (!import.meta.client) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const [{ tsParticles }, { loadSlim }, { confetti }] = await Promise.all([
    import('@tsparticles/engine'),
    import('@tsparticles/slim'),
    import('@tsparticles/confetti'),
  ])

  await Promise.all([loadSlim(tsParticles), confetti.init()])

  const options: ISourceOptions = {
    fullScreen: { enable: false },
    fpsLimit: 60,
    detectRetina: true,
    background: { color: 'transparent' },
    interactivity: {
      events: {
        onClick: { enable: false },
        onHover: { enable: false },
      },
    },
    particles: {
      number: {
        value: particleCount.value,
        density: {
          enable: true,
          width: 800,
          height: 800,
        },
      },
      color: {
        value: ['#FFFFFF', '#FFF2F1', '#FFDAD8'],
      },
      shape: {
        type: 'circle',
      },
      opacity: {
        value: { min: 0.25, max: 0.88 },
        animation: {
          enable: true,
          speed: 0.7,
          sync: false,
        },
      },
      size: {
        value: { min: 1.5, max: 5 },
      },
      move: {
        enable: true,
        direction: 'bottom',
        speed: { min: 0.8, max: 2.5 },
        random: true,
        straight: false,
        drift: { min: -0.6, max: 0.6 },
        outModes: {
          default: 'out',
        },
      },
      wobble: {
        enable: true,
        distance: 10,
        speed: { min: -4, max: 4 },
      },
    },
  }

  snowContainer = await tsParticles.load({
    id: containerId,
    options,
  })
})

onBeforeUnmount(() => {
  snowContainer?.destroy()
  snowContainer = undefined
})
</script>

<template>
  <!-- Soft #F73028 crimson atmospheric background glow -->
  <div
    class="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    aria-hidden="true"
  >
    <div class="library-vignette absolute inset-0" />
    <div
      class="absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-[#F73028]/24 blur-3xl animate-shimmer-soft"
    />
    <div
      class="absolute bottom-[-80px] right-[-40px] h-72 w-72 rounded-full bg-[#F73028]/16 blur-3xl"
    />
  </div>

  <!-- tsParticles Snowfall Layer -->
  <div
    :id="containerId"
    class="pointer-events-none fixed inset-0 z-20 overflow-hidden"
    aria-hidden="true"
  />
</template>
