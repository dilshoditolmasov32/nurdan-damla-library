<template>
  <div class="relative min-h-[100dvh] w-full overflow-x-hidden bg-[#17120F] text-[#F4E9D5]">
    <!-- Ambient floating golden dust & candlelight vignette -->
    <UiDustParticles density="normal" />

    <!-- Persistent Floating Music Controller across all internal views -->
    <AudioMusicController />

    <!-- Main Page Content -->
    <main class="relative z-10 min-h-[100dvh] w-full">
      <NuxtPage />
    </main>
  </div>
</template>
