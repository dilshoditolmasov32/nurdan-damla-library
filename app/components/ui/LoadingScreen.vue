<script setup lang="ts">
interface Props {
  visible: boolean
  label?: string
}

withDefaults(defineProps<Props>(), {
  label: 'Kutubxona eshiklari ochilmoqda...',
})
</script>

<template>
  <Transition
    enter-active-class="transition-opacity duration-500 ease-out"
    leave-active-class="transition-opacity duration-700 ease-in"
    enter-from-class="opacity-0"
    leave-to-class="opacity-0"
  >
    <div
      v-if="visible"
      role="status"
      aria-live="polite"
      class="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#17120F] px-6 text-center"
    >
      <div class="relative mb-6 flex h-16 w-16 items-center justify-center">
        <div
          class="absolute inset-0 rounded-full border border-[#D4AF37]/30 animate-ping"
          style="animation-duration: 2.6s"
        />
        <div
          class="flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-[#291D16]/90 shadow-[0_0_28px_rgba(212,175,55,0.22)]"
        >
          <span class="font-editorial text-xl text-[#D4AF37]">N</span>
        </div>
      </div>
      <p class="font-editorial text-xl tracking-wide text-[#F4E9D5]/90">
        {{ label }}
      </p>
    </div>
  </Transition>
</template>
