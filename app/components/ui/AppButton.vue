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
        'bg-gradient-to-r from-[#FF4C44] via-[#F73028] to-[#D61E17]',
        'text-white font-semibold shadow-[0_10px_28px_rgba(247,48,40,0.42)]',
        'hover:brightness-110 active:scale-[0.98]',
        'border border-[#FF9B96]/45',
      ].join(' ')
    case 'outline':
      return [
        'bg-[#280C0D]/90 text-white font-medium',
        'border border-[#F73028]/55 hover:border-[#FF6D67] hover:bg-[#3A1113]',
        'active:scale-[0.98]',
      ].join(' ')
    case 'parchment':
      return [
        'bg-[#F73028] text-white font-semibold',
        'border border-[#FF8F8A]/45 hover:bg-[#DF241C] active:scale-[0.98]',
        'shadow-[0_8px_22px_rgba(247,48,40,0.34)]',
      ].join(' ')
    case 'ghost':
    default:
      return [
        'bg-transparent text-[#F4D5D3] hover:text-white',
        'hover:bg-[#F73028]/14 active:scale-[0.98]',
      ].join(' ')
  }
})

const sizeClasses = computed(() => {
  return props.size === 'lg'
    ? 'min-h-[52px] px-6 py-3 text-[15.5px] tracking-wide'
    : 'min-h-[44px] px-5 py-2.5 text-sm tracking-wide'
})
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :aria-label="ariaLabel"
    :aria-busy="loading"
    class="relative inline-flex items-center justify-center gap-2 rounded-full transition-all duration-300 ease-out select-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F73028] disabled:opacity-45 disabled:pointer-events-none"
    :class="[variantClasses, sizeClasses, fullWidth ? 'w-full' : '']"
  >
    <Loader2 v-if="loading" class="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
    <slot />
  </button>
</template>
