<script setup lang="ts">
interface Props {
  density?: 'subtle' | 'normal' | 'rich'
}

const props = withDefaults(defineProps<Props>(), {
  density: 'normal',
})

interface Snowflake {
  x: number
  y: number
  size: number
  speedY: number
  speedX: number
  swayAmp: number
  swayFreq: number
  swayPhase: number
  rotation: number
  rotationSpeed: number
  opacity: number
  twinklePhase: number
  twinkleSpeed: number
  spriteIndex: 0 | 1 | 2
  depth: number
}

const canvasRef = ref<HTMLCanvasElement | null>(null)

let rafId: number | null = null
let resizeHandler: (() => void) | null = null
let visibilityHandler: (() => void) | null = null

const flakeCount = computed(() => {
  if (props.density === 'subtle') return 36
  if (props.density === 'rich') return 78
  return 54
})

/**
 * Draws an intricate 6-pointed dendrite snowflake crystal onto an offscreen Retina canvas.
 */
function createDendriteSprite(
  pixelSize: number,
  tint: string,
  variant: 'dendrite' | 'star' | 'powder',
): HTMLCanvasElement {
  const sprite = document.createElement('canvas')
  sprite.width = pixelSize
  sprite.height = pixelSize
  const ctx = sprite.getContext('2d')
  if (!ctx) return sprite

  const cx = pixelSize / 2
  const cy = pixelSize / 2
  const radius = pixelSize * 0.42

  ctx.save()
  ctx.translate(cx, cy)

  if (variant === 'powder') {
    // Soft out-of-focus distant icy crystal flake with subtle 6-ray star core
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius)
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)')
    glow.addColorStop(0.35, 'rgba(232, 244, 255, 0.58)')
    glow.addColorStop(0.7, 'rgba(210, 232, 255, 0.16)')
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(0, 0, radius, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)'
    ctx.lineWidth = Math.max(1, pixelSize * 0.032)
    ctx.lineCap = 'round'
    for (let i = 0; i < 6; i += 1) {
      ctx.save()
      ctx.rotate((Math.PI / 3) * i)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(0, -radius * 0.68)
      ctx.stroke()
      ctx.restore()
    }
    ctx.restore()
    return sprite
  }

  // Soft icy halo around crystal
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 1.05)
  halo.addColorStop(0, 'rgba(255, 255, 255, 0.34)')
  halo.addColorStop(0.55, 'rgba(220, 238, 255, 0.1)')
  halo.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.arc(0, 0, radius * 1.05, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = tint
  ctx.fillStyle = tint
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.shadowColor = 'rgba(225, 242, 255, 0.85)'
  ctx.shadowBlur = pixelSize * 0.08

  const mainStroke = Math.max(1.2, pixelSize * (variant === 'dendrite' ? 0.036 : 0.03))
  const branchStroke = Math.max(1, mainStroke * 0.72)

  // Draw 6 symmetrical crystalline arms
  for (let i = 0; i < 6; i += 1) {
    ctx.save()
    ctx.rotate((Math.PI / 3) * i)

    // Primary crystal arm
    ctx.lineWidth = mainStroke
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(0, -radius)
    ctx.stroke()

    if (variant === 'dendrite') {
      // Lower forked V-branches
      ctx.lineWidth = branchStroke
      const b1Y = -radius * 0.42
      const b1Len = radius * 0.28
      ctx.beginPath()
      ctx.moveTo(0, b1Y)
      ctx.lineTo(-b1Len * 0.72, b1Y - b1Len * 0.68)
      ctx.moveTo(0, b1Y)
      ctx.lineTo(b1Len * 0.72, b1Y - b1Len * 0.68)
      ctx.stroke()

      // Upper finer forked V-branches
      const b2Y = -radius * 0.7
      const b2Len = radius * 0.22
      ctx.beginPath()
      ctx.moveTo(0, b2Y)
      ctx.lineTo(-b2Len * 0.72, b2Y - b2Len * 0.68)
      ctx.moveTo(0, b2Y)
      ctx.lineTo(b2Len * 0.72, b2Y - b2Len * 0.68)
      ctx.stroke()

      // Tiny crystalline tip diamond
      ctx.beginPath()
      ctx.arc(0, -radius * 0.96, mainStroke * 0.55, 0, Math.PI * 2)
      ctx.fill()
    } else {
      // Star fern snowflake — 3 pairs of delicate feathered needles
      ctx.lineWidth = branchStroke
      const levels = [
        { y: -radius * 0.34, len: radius * 0.24 },
        { y: -radius * 0.58, len: radius * 0.28 },
        { y: -radius * 0.8, len: radius * 0.16 },
      ]
      for (const lv of levels) {
        ctx.beginPath()
        ctx.moveTo(0, lv.y)
        ctx.lineTo(-lv.len * 0.68, lv.y - lv.len * 0.74)
        ctx.moveTo(0, lv.y)
        ctx.lineTo(lv.len * 0.68, lv.y - lv.len * 0.74)
        ctx.stroke()
      }
    }

    ctx.restore()
  }

  // Central delicate hexagonal crystal ring
  ctx.lineWidth = branchStroke * 0.9
  const hexR = radius * 0.22
  ctx.beginPath()
  for (let i = 0; i < 6; i += 1) {
    const angle = (Math.PI / 3) * i - Math.PI / 2
    const px = Math.cos(angle) * hexR
    const py = Math.sin(angle) * hexR
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
  ctx.stroke()

  ctx.restore()
  return sprite
}

function createFlake(width: number, height: number, randomY: boolean): Snowflake {
  // Multi-depth distribution: far powder flakes, mid crisp crystals, near large snowflakes
  const layerRoll = Math.random()
  let depth: number
  let size: number
  let opacity: number
  let spriteIndex: 0 | 1 | 2

  if (layerRoll < 0.36) {
    // Far depth-of-field background powder flakes
    depth = 0.45 + Math.random() * 0.25
    size = 7 + Math.random() * 5
    opacity = 0.24 + Math.random() * 0.2
    spriteIndex = 2
  } else if (layerRoll < 0.8) {
    // Mid-depth detailed 6-pointed crystals
    depth = 0.72 + Math.random() * 0.3
    size = 12 + Math.random() * 7
    opacity = 0.46 + Math.random() * 0.26
    spriteIndex = Math.random() < 0.55 ? 0 : 1
  } else {
    // Near foreground intricate crystal snowflakes
    depth = 1.05 + Math.random() * 0.32
    size = 19 + Math.random() * 9
    opacity = 0.58 + Math.random() * 0.26
    spriteIndex = Math.random() < 0.6 ? 0 : 1
  }

  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -size - Math.random() * 40,
    size,
    speedY: (22 + Math.random() * 24) * depth,
    speedX: (-6 + Math.random() * 14) * depth,
    swayAmp: 12 + Math.random() * 22,
    swayFreq: 0.45 + Math.random() * 0.65,
    swayPhase: Math.random() * Math.PI * 2,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() < 0.5 ? -1 : 1) * (0.18 + Math.random() * 0.48),
    opacity,
    twinklePhase: Math.random() * Math.PI * 2,
    twinkleSpeed: 0.8 + Math.random() * 1.4,
    spriteIndex,
    depth,
  }
}

onMounted(() => {
  if (!import.meta.client) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // Pre-render 3 high-DPI crystalline snowflake sprites once (ultra-fast 60fps drawImage)
  const sprites: [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement] = [
    createDendriteSprite(72, 'rgba(255, 255, 255, 0.96)', 'dendrite'),
    createDendriteSprite(72, 'rgba(236, 246, 255, 0.95)', 'star'),
    createDendriteSprite(48, 'rgba(244, 249, 255, 0.92)', 'powder'),
  ]

  let width = window.innerWidth
  let height = window.innerHeight
  let dpr = Math.min(window.devicePixelRatio || 1, 2)

  const syncCanvasSize = () => {
    width = window.innerWidth
    height = window.innerHeight
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  syncCanvasSize()

  // Scale count gracefully for compact mobile screens so it never crowds content
  const responsiveCount = width < 640 ? Math.round(flakeCount.value * 0.72) : flakeCount.value
  const flakes: Snowflake[] = Array.from({ length: responsiveCount }, () =>
    createFlake(width, height, true),
  )

  let lastTime = performance.now()
  let elapsed = 0
  let paused = document.hidden

  const renderFrame = (now: number) => {
    if (paused) {
      rafId = null
      return
    }

    // Clamp delta so tab switches never jump snowflakes offscreen
    const dt = Math.min(0.05, (now - lastTime) / 1000)
    lastTime = now
    elapsed += dt

    ctx.clearRect(0, 0, width, height)

    // Gentle organic global winter breeze
    const globalWind = Math.sin(elapsed * 0.22) * 14 + Math.cos(elapsed * 0.11) * 6

    for (let i = 0; i < flakes.length; i += 1) {
      const f = flakes[i]!

      const swayVelocity =
        Math.cos(elapsed * f.swayFreq + f.swayPhase) * f.swayAmp * f.swayFreq

      f.y += f.speedY * dt
      f.x += (f.speedX + globalWind * f.depth * 0.45 + swayVelocity * 0.35) * dt
      f.rotation += f.rotationSpeed * dt

      // Wrap seamlessly horizontally & reset at top when exiting bottom
      if (f.y > height + f.size) {
        flakes[i] = createFlake(width, height, false)
        continue
      }
      if (f.x > width + f.size) {
        f.x = -f.size
      } else if (f.x < -f.size) {
        f.x = width + f.size
      }

      // Soft top/bottom fade-in/out + delicate icy twinkle
      const edgeFadeTop = Math.min(1, Math.max(0, (f.y + f.size) / 70))
      const edgeFadeBottom = Math.min(1, Math.max(0, (height - f.y + f.size) / 90))
      const twinkle = 0.84 + 0.16 * Math.sin(elapsed * f.twinkleSpeed + f.twinklePhase)
      const alpha = f.opacity * edgeFadeTop * edgeFadeBottom * twinkle

      if (alpha <= 0.01) continue

      const sprite = sprites[f.spriteIndex]
      const half = f.size / 2

      ctx.save()
      ctx.globalAlpha = alpha
      ctx.translate(f.x, f.y)
      ctx.rotate(f.rotation)
      ctx.drawImage(sprite, -half, -half, f.size, f.size)
      ctx.restore()
    }

    rafId = requestAnimationFrame(renderFrame)
  }

  resizeHandler = () => {
    syncCanvasSize()
  }

  visibilityHandler = () => {
    paused = document.hidden
    if (!paused && rafId === null) {
      lastTime = performance.now()
      rafId = requestAnimationFrame(renderFrame)
    }
  }

  window.addEventListener('resize', resizeHandler, { passive: true })
  document.addEventListener('visibilitychange', visibilityHandler)

  if (!paused) {
    rafId = requestAnimationFrame(renderFrame)
  }
})

onBeforeUnmount(() => {
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
  if (resizeHandler) {
    window.removeEventListener('resize', resizeHandler)
    resizeHandler = null
  }
  if (visibilityHandler) {
    document.removeEventListener('visibilitychange', visibilityHandler)
    visibilityHandler = null
  }
})
</script>

<template>
  <!-- Subtle midnight-navy & golden ambient glow base -->
  <div
    class="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    aria-hidden="true"
  >
    <div
      class="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_18%,rgba(22,48,92,0.45)_0%,rgba(6,14,28,0.96)_100%)]"
    />
    <div
      class="absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-[#E8A348]/12 blur-3xl animate-shimmer-soft"
    />
  </div>

  <!-- High-DPI Realistic Crystalline Snowfall Canvas Layer -->
  <canvas
    ref="canvasRef"
    class="pointer-events-none fixed inset-0 z-20 h-full w-full"
    aria-hidden="true"
  />
</template>
