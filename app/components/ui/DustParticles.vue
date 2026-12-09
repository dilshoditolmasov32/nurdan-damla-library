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
  isRose: boolean
}

const count = computed(() => {
  if (props.density === 'subtle') return 14
  if (props.density === 'rich') return 26
  return 20
})

const particles = computed<Particle[]>(() => {
  const items: Particle[] = []
  for (let i = 0; i < count.value; i++) {
    const seed = (i + 1) * 37
    const left = (seed * 19) % 94 + 3
    const top = (seed * 29) % 88 + 8
    const size = 1.6 + ((seed * 7) % 24) / 10
    const opacity = 0.25 + ((seed * 11) % 38) / 100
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
      isRose: i % 3 === 0,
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
    <!-- Soft romantic midnight-plum & rose aura -->
    <div class="library-vignette absolute inset-0" />
    <div
      class="absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-[#E6A4B4]/12 blur-3xl animate-shimmer-soft"
    />
    <div
      class="absolute bottom-[-80px] right-[-40px] h-72 w-72 rounded-full bg-[#6B4696]/15 blur-3xl"
    />

    <!-- Floating starlit champagne & rose dust motes -->
    <span
      v-for="p in particles"
      :key="p.id"
      class="dust-particle absolute rounded-full"
      :class="p.isRose ? 'bg-[#F3C1CE]' : 'bg-[#F6DC9B]'"
      :style="{
        left: p.left,
        top: p.top,
        width: p.size,
        height: p.size,
        boxShadow: p.isRose
          ? '0 0 9px rgba(230, 164, 180, 0.65)'
          : '0 0 9px rgba(240, 201, 122, 0.6)',
        '--dust-opacity': String(p.opacity),
        '--dust-duration': p.duration,
        '--dust-delay': p.delay,
        '--dust-dx': p.dx,
        '--dust-dy': p.dy,
      }"
    />
  </div>
</template>
