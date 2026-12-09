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
        'bg-gradient-to-r from-[#F3D28B] via-[#E8BA6A] to-[#E6A4B4]',
        'text-[#170F22] font-semibold shadow-[0_10px_28px_rgba(232,186,106,0.3)]',
        'hover:brightness-105 active:scale-[0.98]',
        'border border-[#FFF1CD]/55',
      ].join(' ')
    case 'outline':
      return [
        'bg-[#1E162B]/85 text-white font-medium',
        'border border-[#F0C97A]/45 hover:border-[#F0C97A]/85 hover:bg-[#2A1F3C]',
        'active:scale-[0.98]',
      ].join(' ')
    case 'parchment':
      return [
        'bg-[#231733] text-white font-medium',
        'border border-[#B98E3E]/40 hover:bg-[#312147] active:scale-[0.98]',
        'shadow-[0_8px_22px_rgba(25,16,38,0.3)]',
      ].join(' ')
    case 'ghost':
    default:
      return [
        'bg-transparent text-[#DDD4E8] hover:text-white',
        'hover:bg-white/6 active:scale-[0.98]',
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
    class="relative inline-flex items-center justify-center gap-2 rounded-full transition-all duration-300 ease-out select-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0C97A] disabled:opacity-45 disabled:pointer-events-none"
    :class="[variantClasses, sizeClasses, fullWidth ? 'w-full' : '']"
  >
    <Loader2 v-if="loading" class="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
    <slot />
  </button>
</template>
