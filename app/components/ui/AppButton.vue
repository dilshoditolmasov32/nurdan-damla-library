<script setup lang="ts">
import { Loader2 } from 'lucide-vue-next'

interface Props {
  variant?: 'gold' | 'outline' | 'ghost' | 'parchment'
  size?: 'md' | 'lg'
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
  fullWidth?: boolean
  ariaLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'gold',
  size: 'md',
  type: 'button',
  disabled: false,
  loading: false,
  fullWidth: false,
  ariaLabel: undefined,
})

const variantClasses = computed(() => {
  switch (props.variant) {
    case 'gold':
      return [
        'bg-gradient-to-b from-[#E3C15C] via-[#D4AF37] to-[#B68E23]',
        'text-[#17120F] font-medium shadow-[0_8px_24px_rgba(212,175,55,0.28)]',
        'hover:brightness-105 active:scale-[0.98]',
        'border border-[#F5DE93]/50',
      ].join(' ')
    case 'outline':
      return [
        'bg-[#291D16]/75 text-[#F4E9D5] font-normal',
        'border border-[#D4AF37]/45 hover:border-[#D4AF37]/85 hover:bg-[#34251C]',
        'active:scale-[0.98]',
      ].join(' ')
    case 'parchment':
      return [
        'bg-[#291D16] text-[#F4E9D5] font-medium',
        'border border-[#8B6A2B]/40 hover:bg-[#37271E] active:scale-[0.98]',
        'shadow-[0_6px_18px_rgba(36,25,18,0.28)]',
      ].join(' ')
    case 'ghost':
    default:
      return [
        'bg-transparent text-[#B9A68C] hover:text-[#F4E9D5]',
        'hover:bg-[#F4E9D5]/5 active:scale-[0.98]',
      ].join(' ')
  }
})

const sizeClasses = computed(() => {
  return props.size === 'lg'
    ? 'min-h-[50px] px-6 py-3 text-[15px] tracking-wide'
    : 'min-h-[44px] px-5 py-2.5 text-sm tracking-wide'
})
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :aria-label="ariaLabel"
    :aria-busy="loading"
    class="relative inline-flex items-center justify-center gap-2 rounded-full transition-all duration-300 ease-out select-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] disabled:opacity-45 disabled:pointer-events-none"
    :class="[variantClasses, sizeClasses, fullWidth ? 'w-full' : '']"
  >
    <Loader2 v-if="loading" class="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
    <slot />
  </button>
</template>
