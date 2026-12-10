import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  telemetry: false,

  future: {
    compatibilityVersion: 4,
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
  },

  runtimeConfig: {
    // Server-only secrets — populated at runtime via NUXT_* or exact env vars in server/utils/env.ts
    // NEVER exposed to the browser bundle
    supabaseUrl: '',
    supabaseSecretKey: '',
    resendApiKey: '',
    resendFromEmail: '',
    adminEmail: '',
    adminApiSecret: '',

    // Public client configuration (safe display metadata only)
    public: {
      pickupLocationName: 'Dream Park',
      pickupAddress: 'Toshkent sh., Chilonzor tumani, G‘afur G‘ulom bog‘i (Mirzo Ulug‘bek metrosi yonida)',
      pickupMapUrl: 'https://yandex.uz/maps/?pt=69.216552,41.282047&z=16&l=map',
      pickupLat: '41.282047',
      pickupLng: '69.216552',
      pickupNote: 'Tashrifingizni kutib qolamiz',
    },
  },

  app: {
    head: {
      htmlAttrs: {
        lang: 'uz',
      },
      title: 'Nurdan Damla — Sehrli Kutubxona',
      meta: [
        { charset: 'utf-8' },
        {
          name: 'viewport',
          content:
            'width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover',
        },
        {
          name: 'description',
          content:
            'Nurdan Damla — shaxsiy kitob sovg‘asi va sehrli kutubxona tajribasi.',
        },
        { name: 'theme-color', content: '#060E1C' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com',
          crossorigin: '',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,400;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
        },
      ],
    },
  },
})
