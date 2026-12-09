<script setup lang="ts">
import { gsap } from 'gsap'

interface Props {
  active: boolean
  visitorName?: string
}

const props = withDefaults(defineProps<Props>(), {
  visitorName: '',
})

const emit = defineEmits<{
  complete: []
}>()

const overlayRef = ref<HTMLElement | null>(null)
const frameRef = ref<HTMLElement | null>(null)
const leftDoorRef = ref<HTMLElement | null>(null)
const rightDoorRef = ref<HTMLElement | null>(null)
const leftHandleRef = ref<HTMLElement | null>(null)
const rightHandleRef = ref<HTMLElement | null>(null)
const seamLightRef = ref<HTMLElement | null>(null)
const sanctuaryGlowRef = ref<HTMLElement | null>(null)
const raysRef = ref<HTMLElement | null>(null)
const captionRef = ref<HTMLElement | null>(null)
const finalFlashRef = ref<HTMLElement | null>(null)

let doorTl: gsap.core.Timeline | null = null

const dustMotes = [
  { left: '46%', top: '34%', size: '5px', delay: '0s' },
  { left: '53%', top: '42%', size: '4px', delay: '0.2s' },
  { left: '49%', top: '56%', size: '6px', delay: '0.35s' },
  { left: '44%', top: '66%', size: '4px', delay: '0.15s' },
  { left: '56%', top: '30%', size: '3.5px', delay: '0.45s' },
  { left: '51%', top: '72%', size: '5px', delay: '0.25s' },
  { left: '42%', top: '48%', size: '3px', delay: '0.5s' },
  { left: '58%', top: '60%', size: '4.5px', delay: '0.1s' },
]

const playSequence = () => {
  doorTl?.kill()

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReducedMotion) {
    emit('complete')
    return
  }

  doorTl = gsap.timeline({
    onComplete: () => {
      emit('complete')
    },
  })

  // Reset initial closed state cleanly
  gsap.set([leftDoorRef.value, rightDoorRef.value], { rotateY: 0, filter: 'brightness(1)' })
  gsap.set(frameRef.value, { scale: 1.05 })
  gsap.set(seamLightRef.value, { opacity: 0, scaleY: 0.25, scaleX: 0.6 })
  gsap.set(sanctuaryGlowRef.value, { opacity: 0.15, scale: 0.8 })
  gsap.set(raysRef.value, { opacity: 0, scale: 0.7, rotate: -10 })
  gsap.set(captionRef.value, { opacity: 0, y: 12 })
  gsap.set(finalFlashRef.value, { opacity: 0 })

  doorTl
    // Phase 1: Grand wooden doors appear clearly in front of the visitor (0.0s -> 0.7s)
    .to(overlayRef.value, {
      opacity: 1,
      duration: 0.65,
      ease: 'power2.out',
    })
    .to(
      frameRef.value,
      {
        scale: 1,
        duration: 0.85,
        ease: 'power2.out',
      },
      '<',
    )
    .to(
      captionRef.value,
      {
        opacity: 1,
        y: 0,
        duration: 0.55,
        ease: 'power2.out',
      },
      '-=0.35',
    )

    // Phase 2: Deliberate pause + brass handles glint + golden light seeps through seam (0.75s -> 1.45s)
    .to(
      [leftHandleRef.value, rightHandleRef.value],
      {
        scale: 0.94,
        filter: 'brightness(1.35)',
        duration: 0.24,
        yoyo: true,
        repeat: 1,
        ease: 'power2.inOut',
      },
      '+=0.18',
    )
    .to(
      seamLightRef.value,
      {
        opacity: 1,
        scaleY: 1,
        scaleX: 1,
        duration: 0.55,
        ease: 'power2.out',
      },
      '-=0.32',
    )

    // Phase 3: Slow, heavy, realistic 3D inward door swing + golden sanctuary rays (1.45s -> 3.35s)
    .to(
      captionRef.value,
      {
        opacity: 0,
        y: -8,
        duration: 0.45,
        ease: 'power2.in',
      },
      'open',
    )
    .to(
      leftDoorRef.value,
      {
        rotateY: 84,
        filter: 'brightness(0.58)',
        duration: 1.85,
        ease: 'power2.inOut',
      },
      'open',
    )
    .to(
      rightDoorRef.value,
      {
        rotateY: -84,
        filter: 'brightness(0.58)',
        duration: 1.85,
        ease: 'power2.inOut',
      },
      'open',
    )
    .to(
      seamLightRef.value,
      {
        opacity: 0,
        scaleX: 9,
        duration: 1.05,
        ease: 'power2.in',
      },
      'open+=0.2',
    )
    .to(
      sanctuaryGlowRef.value,
      {
        opacity: 1,
        scale: 1.35,
        duration: 1.65,
        ease: 'power2.out',
      },
      'open+=0.1',
    )
    .to(
      raysRef.value,
      {
        opacity: 0.9,
        scale: 1.25,
        rotate: 12,
        duration: 1.8,
        ease: 'power2.out',
      },
      'open+=0.15',
    )
    // Gentle forward walk-through camera zoom into the glowing library
    .to(
      frameRef.value,
      {
        scale: 1.24,
        duration: 1.95,
        ease: 'power2.in',
      },
      'open+=0.25',
    )
    // Phase 4: Soft golden-midnight threshold dissolve into LibraryScene
    .to(
      finalFlashRef.value,
      {
        opacity: 1,
        duration: 0.45,
        ease: 'power2.in',
      },
      'open+=1.52',
    )
}

watch(
  () => props.active,
  (isActive) => {
    if (isActive) {
      nextTick(() => {
        playSequence()
      })
    }
  },
)

onBeforeUnmount(() => {
  doorTl?.kill()
})
</script>

<template>
  <div
    ref="overlayRef"
    class="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#050A14] opacity-0"
    :class="active ? 'pointer-events-auto' : 'pointer-events-none'"
    aria-hidden="true"
  >
    <!-- Walk-Through Zooming Architectural Doorway Container -->
    <div
      ref="frameRef"
      class="relative flex h-full w-full items-center justify-center overflow-hidden will-change-transform"
    >
      <!-- SANCTUARY INTERIOR BEHIND THE DOORS (Revealed as doors swing inward) -->
      <div class="absolute inset-0 z-0 overflow-hidden bg-[#071020]">
        <!-- Warm lantern-lit library glow -->
        <div
          ref="sanctuaryGlowRef"
          class="absolute inset-0 bg-[radial-gradient(ellipse_62%_64%_at_50%_48%,rgba(255,226,156,0.92)_0%,rgba(232,162,64,0.52)_28%,rgba(34,58,104,0.55)_62%,rgba(6,13,26,0.96)_100%)] will-change-transform"
        />

        <!-- Volumetric sunbeams fanning out through the doorway -->
        <div
          ref="raysRef"
          class="door-light-rays absolute top-1/2 left-1/2 h-[150vmax] w-[150vmax] -translate-x-1/2 -translate-y-1/2 mix-blend-screen will-change-transform"
        />

        <!-- Floating golden dust sparkles inside the library -->
        <span
          v-for="(mote, idx) in dustMotes"
          :key="idx"
          class="animate-shimmer-soft absolute rounded-full bg-[#FFF0C4]"
          :style="{
            left: mote.left,
            top: mote.top,
            width: mote.size,
            height: mote.size,
            animationDelay: mote.delay,
            boxShadow: '0 0 14px 3px rgba(248, 200, 108, 0.85)',
          }"
        />
      </div>

      <!-- GRAND ARCHITECTURAL DOORWAY FRAME & 3D DOUBLE DOORS -->
      <div
        class="relative z-10 flex h-full w-full max-w-[920px] flex-col items-center justify-center px-3 pt-4 pb-0 sm:px-10 sm:pt-8"
      >
        <!-- Outer Carved Doorway Surround -->
        <div
          class="relative flex h-full max-h-[880px] w-full flex-col overflow-hidden rounded-t-[130px] border-x-[10px] border-t-[12px] border-[#381E10] bg-[#140A05] shadow-[0_0_90px_rgba(0,0,0,0.95),inset_0_0_24px_rgba(0,0,0,0.9)] sm:rounded-t-[200px] sm:border-x-[18px] sm:border-t-[20px]"
        >
          <!-- Outer golden carved molding trim around doorway -->
          <div
            class="pointer-events-none absolute inset-0 z-30 rounded-t-[120px] border border-[#E5B870]/45 sm:rounded-t-[184px]"
          />

          <!-- Top Arch Lintel with Carved Arabesque Header & Warm Lantern Keystone -->
          <div
            class="door-wood-surface relative z-20 flex h-[86px] shrink-0 items-center justify-center border-b-2 border-[#D9A75B]/45 shadow-[0_10px_28px_rgba(0,0,0,0.82)] sm:h-[118px]"
          >
            <svg
              class="h-14 w-56 text-[#E8BC74]/70 sm:h-20 sm:w-80"
              viewBox="0 0 320 80"
              fill="none"
            >
              <path
                d="M24 72 C66 64, 112 36, 160 12 C208 36, 254 64, 296 72"
                stroke="currentColor"
                stroke-width="1.5"
              />
              <path
                d="M52 72 C88 64, 126 42, 160 24 C194 42, 232 64, 268 72"
                stroke="currentColor"
                stroke-width="1"
                stroke-opacity="0.65"
              />
              <path
                d="M160 26 L172 44 L160 62 L148 44 Z"
                stroke="#F8D898"
                stroke-width="1.3"
                fill="rgba(240,192,108,0.12)"
              />
              <circle cx="160" cy="44" r="4.5" fill="#FFE3A6" />
              <circle cx="122" cy="54" r="2.2" fill="#E8BC74" />
              <circle cx="198" cy="54" r="2.2" fill="#E8BC74" />
            </svg>
            <!-- Subtle warm glow from overhead lantern -->
            <div
              class="pointer-events-none absolute -bottom-6 left-1/2 h-16 w-48 -translate-x-1/2 rounded-full bg-[#F5BA5C]/25 blur-2xl"
            />
          </div>

          <!-- 3D DOUBLE DOOR LEAVES STAGE -->
          <div class="door-stage-perspective relative flex flex-1 w-full">
            <!-- LEFT HEAVY CARVED WOODEN DOOR LEAF -->
            <div
              ref="leftDoorRef"
              class="door-wood-surface preserve-3d relative h-full w-1/2 origin-left border-r-[3px] border-[#0E0603] shadow-[inset_-14px_0_26px_rgba(0,0,0,0.72),inset_4px_0_12px_rgba(232,184,106,0.12)] will-change-transform"
            >
              <!-- Outer brass strap hinges (left edge) -->
              <div class="pointer-events-none absolute top-[18%] left-0 z-20 h-4 w-7 rounded-r-sm border-y border-r border-[#FCE3A6]/55 bg-gradient-to-r from-[#8E5A1B] via-[#D8A04E] to-[#9E6822] shadow-md sm:h-5 sm:w-10" />
              <div class="pointer-events-none absolute bottom-[18%] left-0 z-20 h-4 w-7 rounded-r-sm border-y border-r border-[#FCE3A6]/55 bg-gradient-to-r from-[#8E5A1B] via-[#D8A04E] to-[#9E6822] shadow-md sm:h-5 sm:w-10" />

              <!-- Carved door molding & panels -->
              <div class="flex h-full w-full flex-col justify-between p-3 sm:p-6">
                <!-- Upper Islamic Arched Carved Panel -->
                <div
                  class="door-carved-panel relative flex flex-[1.25] items-center justify-center rounded-t-[64px] rounded-b-md border border-[#D8A65B]/35 p-2.5 sm:rounded-t-[110px] sm:p-4"
                >
                  <div
                    class="flex h-full w-full items-center justify-center rounded-t-[54px] rounded-b-sm border border-[#E5BC74]/22 sm:rounded-t-[96px]"
                  >
                    <!-- Engraved Islamic Medallion SVG -->
                    <svg class="h-24 w-20 text-[#E5B870]/42 sm:h-40 sm:w-32" viewBox="0 0 120 160" fill="none">
                      <path
                        d="M60 12 C84 26, 98 46, 98 74 V142 H22 V74 C22 46, 36 26, 60 12 Z"
                        stroke="currentColor"
                        stroke-width="1.2"
                      />
                      <path
                        d="M60 38 L78 76 L60 114 L42 76 Z"
                        stroke="currentColor"
                        stroke-width="1.15"
                      />
                      <circle cx="60" cy="76" r="10" stroke="#F8D898" stroke-width="1" stroke-opacity="0.65" />
                      <circle cx="60" cy="76" r="3" fill="#F8D898" fill-opacity="0.7" />
                    </svg>
                  </div>
                </div>

                <!-- Middle Carved Cross-Rail with Brass Studs -->
                <div class="my-2.5 flex items-center justify-between px-1 sm:my-4 sm:px-3">
                  <div class="flex items-center gap-2 sm:gap-3">
                    <span class="h-2 w-2 rounded-full bg-gradient-to-br from-[#FFE5A8] to-[#96601E] shadow-sm sm:h-2.5 sm:w-2.5" />
                    <span class="h-px w-8 bg-[#D8A65B]/35 sm:w-20" />
                  </div>

                  <!-- Sculpted Antique Brass Handle & Ring Knocker (Left Door) -->
                  <div
                    ref="leftHandleRef"
                    class="relative z-20 mr-0.5 flex flex-col items-center sm:mr-2"
                  >
                    <!-- Escutcheon Backplate -->
                    <div
                      class="door-brass-plate flex h-16 w-6 flex-col items-center justify-between rounded-full py-2 sm:h-24 sm:w-8 sm:py-2.5"
                    >
                      <span class="h-1.5 w-1.5 rounded-full bg-[#3A2008]" />
                      <!-- Mounting boss -->
                      <span class="h-3.5 w-3.5 rounded-full border border-[#FFF2CC] bg-gradient-to-br from-[#FFE9B2] to-[#9E651E] shadow-inner sm:h-4.5 sm:w-4.5" />
                      <!-- Keyhole -->
                      <span class="h-2.5 w-1.5 rounded-full bg-[#1B0E05] shadow-[0_0_8px_rgba(255,216,130,0.85)] sm:h-3 sm:w-2" />
                    </div>
                    <!-- Hanging Brass Ring Knocker -->
                    <div
                      class="door-brass-ring -mt-7 h-9 w-9 rounded-full sm:-mt-10 sm:h-12 sm:w-12"
                    />
                  </div>
                </div>

                <!-- Lower Carved Coffered Panel -->
                <div
                  class="door-carved-panel relative flex flex-[0.82] items-center justify-center rounded-md border border-[#D8A65B]/32 p-2.5 sm:p-4"
                >
                  <div class="flex h-full w-full items-center justify-center rounded-sm border border-[#E5BC74]/20">
                    <div class="h-10 w-10 rotate-45 border border-[#E5BC74]/35 bg-[#E5BC74]/5 sm:h-16 sm:w-16" />
                  </div>
                </div>
              </div>

              <!-- Center Astragal Bevel Molding (Right edge of left door) -->
              <div
                class="pointer-events-none absolute top-0 right-0 h-full w-1.5 bg-gradient-to-l from-[#120703] via-[#4C2A16] to-transparent sm:w-2.5"
              />
            </div>

            <!-- RIGHT HEAVY CARVED WOODEN DOOR LEAF -->
            <div
              ref="rightDoorRef"
              class="door-wood-surface preserve-3d relative h-full w-1/2 origin-right border-l-[3px] border-[#0E0603] shadow-[inset_14px_0_26px_rgba(0,0,0,0.72),inset_-4px_0_12px_rgba(232,184,106,0.12)] will-change-transform"
            >
              <!-- Outer brass strap hinges (right edge) -->
              <div class="pointer-events-none absolute top-[18%] right-0 z-20 h-4 w-7 rounded-l-sm border-y border-l border-[#FCE3A6]/55 bg-gradient-to-l from-[#8E5A1B] via-[#D8A04E] to-[#9E6822] shadow-md sm:h-5 sm:w-10" />
              <div class="pointer-events-none absolute bottom-[18%] right-0 z-20 h-4 w-7 rounded-l-sm border-y border-l border-[#FCE3A6]/55 bg-gradient-to-l from-[#8E5A1B] via-[#D8A04E] to-[#9E6822] shadow-md sm:h-5 sm:w-10" />

              <!-- Carved door molding & panels -->
              <div class="flex h-full w-full flex-col justify-between p-3 sm:p-6">
                <!-- Upper Islamic Arched Carved Panel -->
                <div
                  class="door-carved-panel relative flex flex-[1.25] items-center justify-center rounded-t-[64px] rounded-b-md border border-[#D8A65B]/35 p-2.5 sm:rounded-t-[110px] sm:p-4"
                >
                  <div
                    class="flex h-full w-full items-center justify-center rounded-t-[54px] rounded-b-sm border border-[#E5BC74]/22 sm:rounded-t-[96px]"
                  >
                    <svg class="h-24 w-20 text-[#E5B870]/42 sm:h-40 sm:w-32" viewBox="0 0 120 160" fill="none">
                      <path
                        d="M60 12 C84 26, 98 46, 98 74 V142 H22 V74 C22 46, 36 26, 60 12 Z"
                        stroke="currentColor"
                        stroke-width="1.2"
                      />
                      <path
                        d="M60 38 L78 76 L60 114 L42 76 Z"
                        stroke="currentColor"
                        stroke-width="1.15"
                      />
                      <circle cx="60" cy="76" r="10" stroke="#F8D898" stroke-width="1" stroke-opacity="0.65" />
                      <circle cx="60" cy="76" r="3" fill="#F8D898" fill-opacity="0.7" />
                    </svg>
                  </div>
                </div>

                <!-- Middle Carved Cross-Rail with Brass Studs -->
                <div class="my-2.5 flex items-center justify-between px-1 sm:my-4 sm:px-3">
                  <!-- Sculpted Antique Brass Handle & Ring Knocker (Right Door) -->
                  <div
                    ref="rightHandleRef"
                    class="relative z-20 ml-0.5 flex flex-col items-center sm:ml-2"
                  >
                    <div
                      class="door-brass-plate flex h-16 w-6 flex-col items-center justify-between rounded-full py-2 sm:h-24 sm:w-8 sm:py-2.5"
                    >
                      <span class="h-1.5 w-1.5 rounded-full bg-[#3A2008]" />
                      <span class="h-3.5 w-3.5 rounded-full border border-[#FFF2CC] bg-gradient-to-br from-[#FFE9B2] to-[#9E651E] shadow-inner sm:h-4.5 sm:w-4.5" />
                      <span class="h-2.5 w-1.5 rounded-full bg-[#1B0E05] shadow-[0_0_8px_rgba(255,216,130,0.85)] sm:h-3 sm:w-2" />
                    </div>
                    <div
                      class="door-brass-ring -mt-7 h-9 w-9 rounded-full sm:-mt-10 sm:h-12 sm:w-12"
                    />
                  </div>

                  <div class="flex items-center gap-2 sm:gap-3">
                    <span class="h-px w-8 bg-[#D8A65B]/35 sm:w-20" />
                    <span class="h-2 w-2 rounded-full bg-gradient-to-br from-[#FFE5A8] to-[#96601E] shadow-sm sm:h-2.5 sm:w-2.5" />
                  </div>
                </div>

                <!-- Lower Carved Coffered Panel -->
                <div
                  class="door-carved-panel relative flex flex-[0.82] items-center justify-center rounded-md border border-[#D8A65B]/32 p-2.5 sm:p-4"
                >
                  <div class="flex h-full w-full items-center justify-center rounded-sm border border-[#E5BC74]/20">
                    <div class="h-10 w-10 rotate-45 border border-[#E5BC74]/35 bg-[#E5BC74]/5 sm:h-16 sm:w-16" />
                  </div>
                </div>
              </div>

              <!-- Center Astragal Bevel Molding (Left edge of right door) -->
              <div
                class="pointer-events-none absolute top-0 left-0 h-full w-1.5 bg-gradient-to-r from-[#120703] via-[#4C2A16] to-transparent sm:w-2.5"
              />
            </div>

            <!-- Luminous Golden Light Seeping Through Center Door Seam -->
            <div
              ref="seamLightRef"
              class="pointer-events-none absolute top-0 left-1/2 z-30 h-full w-5 -translate-x-1/2 bg-gradient-to-b from-[#FFF3CA]/30 via-[#FFE19C] to-[#FFF3CA]/30 opacity-0 blur-[7px] will-change-transform"
            />
          </div>
        </div>
      </div>

      <!-- Poetic Whisper Caption While Doors Stand Ready & Unlock -->
      <div
        ref="captionRef"
        class="pointer-events-none absolute bottom-10 inset-x-4 z-40 text-center opacity-0 sm:bottom-14"
      >
        <div
          class="inline-flex flex-col items-center gap-1 rounded-full border border-[#E8BE78]/40 bg-[#081222]/82 px-6 py-2.5 shadow-[0_12px_34px_rgba(0,0,0,0.75)] backdrop-blur-md"
        >
          <span class="font-editorial text-[16px] font-medium tracking-wide text-[#FCE8BE] sm:text-[18px]">
            {{ visitorName ? `${visitorName}, kutubxona eshiklari ochilmoqda...` : 'Kutubxona eshiklari ochilmoqda...' }}
          </span>
        </div>
      </div>
    </div>

    <!-- Seamless Final Threshold Dissolve Overlay -->
    <div
      ref="finalFlashRef"
      class="pointer-events-none fixed inset-0 z-50 bg-[radial-gradient(circle_at_50%_46%,rgba(255,226,158,0.45)_0%,rgba(12,24,44,0.96)_68%,#060E1C_100%)] opacity-0"
    />
  </div>
</template>
