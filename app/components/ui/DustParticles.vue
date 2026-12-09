<script setup lang="ts">
interface Props {
  density?: 'subtle' | 'normal' | 'rich'
}

const props = withDefaults(defineProps<Props>(), {
  density: 'normal',
})

interface Snowflake {
  id: number
  left: string
  size: string
  opacity: number
  duration: string
  delay: string
  sway: string
  swayEnd: string
  blur: string
}

const count = computed(() => {
  if (props.density === 'subtle') return 26
  if (props.density === 'rich') return 52
  return 40
})

// Deterministic multi-depth snowfall (distant soft flakes + crisp foreground flakes)
const snowflakes = computed<Snowflake[]>(() => {
  const items: Snowflake[] = []
  for (let i = 0; i < count.value; i++) {
    const seed = (i + 1) * 43
    const layer = i % 3 // 0 = far, 1 = mid, 2 = near
    const left = ((seed * 23) % 98) + 1

    const size =
      layer === 0
        ? 2.2 + ((seed * 3) % 14) / 10
        : layer === 1
          ? 3.6 + ((seed * 5) % 20) / 10
          : 5.2 + ((seed * 7) % 24) / 10

    const opacity =
      layer === 0
        ? 0.32 + ((seed * 7) % 20) / 100
        : layer === 1
          ? 0.55 + ((seed * 9) % 25) / 100
          : 0.78 + ((seed * 11) % 20) / 100

    const duration =
      layer === 0
        ? 14 + (seed % 7)
        : layer === 1
          ? 10 + (seed % 5)
          : 7.5 + (seed % 4)

    const delay = -((seed * 1.7) % duration)
    const dir = seed % 2 === 0 ? 1 : -1
    const sway = dir * (16 + (seed % 26))
    const swayEnd = -dir * (8 + (seed % 18))
    const blur = layer === 0 ? '1px' : layer === 2 ? '0.4px' : '0px'

    items.push({
      id: i,
      left: `${left}%`,
      size: `${size.toFixed(1)}px`,
      opacity: Number(opacity.toFixed(2)),
      duration: `${duration.toFixed(1)}s`,
      delay: `${delay.toFixed(1)}s`,
      sway: `${sway}px`,
      swayEnd: `${swayEnd}px`,
      blur,
    })
  }
  return items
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

  <!-- Gentle layered falling snow across the entire viewport -->
  <div
    class="pointer-events-none fixed inset-0 z-20 overflow-hidden"
    aria-hidden="true"
  >
    <span
      v-for="flake in snowflakes"
      :key="flake.id"
      class="snowflake absolute top-0 rounded-full bg-white"
      :style="{
        left: flake.left,
        width: flake.size,
        height: flake.size,
        filter: flake.blur !== '0px' ? `blur(${flake.blur})` : undefined,
        boxShadow: '0 0 8px rgba(255, 255, 255, 0.72)',
        '--snow-opacity': String(flake.opacity),
        '--snow-duration': flake.duration,
        '--snow-delay': flake.delay,
        '--snow-sway': flake.sway,
        '--snow-sway-end': flake.swayEnd,
      }"
    />
  </div>
</template>
