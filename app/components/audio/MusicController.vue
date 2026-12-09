<script setup lang="ts">
import { Volume2, VolumeX, Play, Pause, Music2 } from 'lucide-vue-next'

const { isPlaying, isUnlocked, volume, togglePlay, setVolume } = useBackgroundMusic()
const { hasEntered } = useVisitor()

const isVolumeOpen = ref(false)
const wrapperRef = ref<HTMLElement | null>(null)

const shouldShow = computed(() => isUnlocked.value || hasEntered.value)

const handleVolumeInput = (e: Event) => {
  const target = e.target as HTMLInputElement
  setVolume(parseFloat(target.value))
}

const handleDocumentClick = (e: MouseEvent) => {
  if (!isVolumeOpen.value) return
  if (wrapperRef.value && !wrapperRef.value.contains(e.target as Node)) {
    isVolumeOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick)
})
</script>

<template>
  <Transition
    enter-active-class="transition-all duration-500 ease-out"
    leave-active-class="transition-all duration-300 ease-in"
    enter-from-class="opacity-0 -translate-y-2"
    leave-to-class="opacity-0 -translate-y-2"
  >
    <div
      v-if="shouldShow"
      ref="wrapperRef"
      class="fixed top-3.5 right-3.5 z-40 flex flex-col items-end gap-2 sm:top-5 sm:right-5"
      role="region"
      aria-label="Fon musiqasi boshqaruvi"
    >
      <div
        class="flex items-center gap-1 rounded-full border border-[#D4AF37]/35 bg-[#1B1410]/88 p-1 shadow-[0_10px_28px_rgba(0,0,0,0.6)] backdrop-blur-md"
      >
        <!-- Play / Pause button (44px touch target) -->
        <button
          type="button"
          :aria-label="isPlaying ? 'Musiqani to‘xtatish' : 'Musiqani yoqish'"
          :aria-pressed="isPlaying"
          class="flex h-11 w-11 items-center justify-center rounded-full text-[#F4E9D5] transition-colors hover:bg-[#D4AF37]/15 active:scale-95 cursor-pointer"
          @click="togglePlay"
        >
          <Pause v-if="isPlaying" class="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
          <Play v-else class="h-4 w-4 translate-x-[1px] text-[#D4AF37]" aria-hidden="true" />
        </button>

        <!-- Subtle music pulse label on larger screens -->
        <span
          class="hidden items-center gap-1.5 pr-1 text-[11px] tracking-wide text-[#B9A68C] sm:inline-flex"
        >
          <Music2 class="h-3.5 w-3.5 text-[#D4AF37]/80" aria-hidden="true" />
          <span>{{ isPlaying ? 'Musiqa' : 'Pauza' }}</span>
        </span>

        <!-- Volume popover toggle (44px touch target) -->
        <button
          type="button"
          aria-label="Ovoz balandligini sozlash"
          :aria-expanded="isVolumeOpen"
          class="flex h-11 w-11 items-center justify-center rounded-full text-[#B9A68C] transition-colors hover:bg-[#D4AF37]/15 hover:text-[#F4E9D5] active:scale-95 cursor-pointer"
          @click="isVolumeOpen = !isVolumeOpen"
        >
          <VolumeX v-if="!isPlaying || volume === 0" class="h-4 w-4" aria-hidden="true" />
          <Volume2 v-else class="h-4 w-4 text-[#E5C76B]" aria-hidden="true" />
        </button>
      </div>

      <!-- Expandable Volume Slider -->
      <Transition
        enter-active-class="transition-all duration-200 ease-out"
        leave-active-class="transition-all duration-150 ease-in"
        enter-from-class="opacity-0 -translate-y-1 scale-95"
        leave-to-class="opacity-0 -translate-y-1 scale-95"
      >
        <div
          v-if="isVolumeOpen"
          class="flex items-center gap-3 rounded-2xl border border-[#D4AF37]/35 bg-[#1E1611]/95 px-4 py-3 shadow-[0_14px_34px_rgba(0,0,0,0.7)] backdrop-blur-md"
        >
          <label for="library-volume-slider" class="text-[11px] text-[#B9A68C]">
            Ovoz
          </label>
          <input
            id="library-volume-slider"
            type="range"
            min="0"
            max="1"
            step="0.02"
            :value="volume"
            class="h-1.5 w-28 cursor-pointer appearance-none rounded-full bg-[#3A291F] accent-[#D4AF37]"
            @input="handleVolumeInput"
          />
          <span class="w-8 text-right text-[11px] tabular-nums text-[#E5C76B]">
            {{ Math.round(volume * 100) }}%
          </span>
        </div>
      </Transition>
    </div>
  </Transition>
</template>
