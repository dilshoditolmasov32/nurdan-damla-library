<script setup lang="ts">
import { gsap } from 'gsap'
import { Heart, Clock, ArrowLeft, Sparkles } from 'lucide-vue-next'

interface Props {
  mode: 'ask' | 'declined'
  visitorName: string
  loading?: boolean
  errorMessage?: string | null
}

withDefaults(defineProps<Props>(), {
  loading: false,
  errorMessage: null,
})

defineEmits<{
  accept: []
  decline: []
  reconsider: []
  backToLibrary: []
}>()

const cardRef = ref<HTMLElement | null>(null)

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !cardRef.value) return
  gsap.fromTo(
    cardRef.value,
    { y: 20, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' },
  )
})
</script>

<template>
  <section
    aria-label="Sovg‘a qabul qilish roziligi"
    class="relative z-10 flex min-h-[100dvh] w-full items-center justify-center px-5 py-16"
  >
    <div
      ref="cardRef"
      class="relative mx-auto w-full max-w-[400px] rounded-3xl border border-[#F0C97A]/35 bg-[#1B1429]/95 px-6 py-8 text-center shadow-[0_24px_60px_rgba(5,3,12,0.75),0_0_36px_rgba(230,164,180,0.14)] sm:px-8"
    >
      <!-- Subtle top ornament -->
      <div
        class="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-[#E6A4B4]/45 bg-[#281D3C]"
      >
        <Heart
          v-if="mode === 'ask'"
          class="h-5 w-5 text-[#E6A4B4]"
          aria-hidden="true"
        />
        <Clock
          v-else
          class="h-5 w-5 text-[#F0C97A]"
          aria-hidden="true"
        />
      </div>

      <!-- STATE 1: CONSENT QUESTION -->
      <template v-if="mode === 'ask'">
        <p class="text-[11px] font-medium tracking-[0.24em] text-[#D4AF37]/85 uppercase">
          {{ visitorName }} uchun
        </p>

        <h1 class="mt-2.5 font-editorial text-[28px] leading-[1.2] font-medium text-[#F4E9D5] sm:text-[32px]">
          Buyurtmangizni olib ketishga rozimisiz?
        </h1>

        <p class="mt-3 text-sm leading-relaxed text-[#B9A68C]">
          Javobingizni tanlang — agar hozir qulay bo‘lmasa, istalgan payt qaytib fikringizni o‘zgartirishingiz mumkin.
        </p>

        <p
          v-if="errorMessage"
          role="alert"
          class="mt-4 rounded-xl border border-[#E8A598]/30 bg-[#3B1E1A]/60 px-3.5 py-2.5 text-xs text-[#F2BEB4]"
        >
          {{ errorMessage }}
        </p>

        <div class="mt-7 space-y-3">
          <UiAppButton
            variant="gold"
            size="lg"
            :full-width="true"
            :loading="loading"
            @click="$emit('accept')"
          >
            <span>Ha, albatta ❤️</span>
          </UiAppButton>

          <UiAppButton
            variant="outline"
            size="lg"
            :full-width="true"
            :disabled="loading"
            @click="$emit('decline')"
          >
            <span>Hozircha imkonim yo'q</span>
          </UiAppButton>
        </div>

        <button
          type="button"
          class="mt-5 inline-flex min-h-[44px] items-center justify-center gap-1.5 px-4 text-xs text-[#B9A68C] transition-colors hover:text-[#F4E9D5] cursor-pointer"
          @click="$emit('backToLibrary')"
        >
          <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kutubxonaga qaytish</span>
        </button>
      </template>

      <!-- STATE 2: WARM DECLINE MESSAGE (no pickup location or booking details shown) -->
      <template v-else>
        <p class="text-[11px] font-medium tracking-[0.24em] text-[#D4AF37]/80 uppercase">
          Sovg‘angiz saqlanadi
        </p>

        <h1 class="mt-3 font-editorial text-[26px] leading-[1.28] font-medium text-[#F4E9D5] sm:text-[30px]">
          Hechqisi yo'q! Sovg'angiz sizni kutadi. Qachon qulay bo'lsa, yana qaytishingiz mumkin.
        </h1>

        <div class="my-6 flex items-center justify-center gap-3" aria-hidden="true">
          <span class="h-px w-10 bg-[#D4AF37]/35" />
          <Sparkles class="h-3.5 w-3.5 text-[#D4AF37]/70" />
          <span class="h-px w-10 bg-[#D4AF37]/35" />
        </div>

        <div class="space-y-3">
          <UiAppButton
            variant="outline"
            size="lg"
            :full-width="true"
            @click="$emit('backToLibrary')"
          >
            <ArrowLeft class="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
            <span>Kutubxonaga qaytish</span>
          </UiAppButton>

          <UiAppButton
            variant="ghost"
            size="md"
            :full-width="true"
            @click="$emit('reconsider')"
          >
            <span>Javobimni o‘zgartirmoqchiman</span>
          </UiAppButton>
        </div>
      </template>
    </div>
  </section>
</template>
