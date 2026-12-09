<script setup lang="ts">
interface Props {
  density?: 'subtle' | 'normal' | 'rich'
}

const props = withDefaults(defineProps<Props>(), {
  density: 'normal',
})

interface Particle {
  id: number
  left: string
  top: string
  size: string
  opacity: number
  duration: string
  delay: string
  dx: string
  dy: string
}

const count = computed(() => {
  if (props.density === 'subtle') return 14
  if (props.density === 'rich') return 28
  return 20
})

// Deterministic pseudo-random layout so SSR and CSR match without hydration mismatches
const particles = computed<Particle[]>(() => {
  const items: Particle[] = []
  for (let i = 0; i < count.value; i++) {
    const seed = (i + 1) * 37
    const left = (seed * 19) % 94 + 3
    const top = (seed * 29) % 88 + 8
    const size = 1.5 + ((seed * 7) % 25) / 10
    const opacity = 0.22 + ((seed * 11) % 38) / 100
    const duration = 11 + ((seed * 5) % 12)
    const delay = -((seed * 3) % 14)
    const dx = ((seed % 2 === 0 ? 1 : -1) * (10 + (seed % 24)))
    const dy = -(55 + (seed % 70))

    items.push({
      id: i,
      left: `${left}%`,
      top: `${top}%`,
      size: `${size}px`,
      opacity,
      duration: `${duration}s`,
      delay: `${delay}s`,
      dx: `${dx}px`,
      dy: `${dy}px`,
    })
  }
  return items
})
</script>

<template>
  <div
    class="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    aria-hidden="true"
  >
    <!-- Soft warm ambient candlelight glow -->
    <div class="library-vignette absolute inset-0" />
    <div
      class="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#D4AF37]/8 blur-3xl animate-shimmer-soft"
    />

    <!-- Floating golden dust motes -->
    <span
      v-for="p in particles"
      :key="p.id"
      class="dust-particle absolute rounded-full bg-[#E9CC6F]"
      :style="{
        left: p.left,
        top: p.top,
        width: p.size,
        height: p.size,
        boxShadow: '0 0 8px rgba(212, 175, 55, 0.55)',
        '--dust-opacity': String(p.opacity),
        '--dust-duration': p.duration,
        '--dust-delay': p.delay,
        '--dust-dx': p.dx,
        '--dust-dy': p.dy,
      }"
    />
  </div>
</template>
