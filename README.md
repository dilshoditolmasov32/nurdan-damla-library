# Nurdan Damla — The Magical Library

An immersive, mobile-first interactive digital gift experience built with **Nuxt 4**, **Vue 3 Composition API**, **TypeScript**, **Tailwind CSS v4**, **GSAP**, **Howler.js**, and **Lucide Icons**.

Visitors step through animated vintage library doors, browse five curated books in an interactive 3D circular carousel, open books to read personalized parchment pages, discover a secret falling golden bookmark, respond to a gift pickup invitation, reserve a pickup date & time, and receive an animated golden invitation linked to Yandex Maps.

---

## Tech Stack

- **Nuxt 4** (`app/` directory architecture)
- **Vue 3** (`<script setup lang="ts">` Composition API)
- **TypeScript** (strict mode)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **GSAP** (library door opening, 3D book cover flip, page turns, falling golden bookmark, wax seal reveal)
- **Howler.js** (persistent session-aware ambient library music)
- **Lucide Icons** (`lucide-vue-next`)

---

## Installation & Development Commands

### Prerequisites

- Node.js 20+ (tested on Node 26)
- npm

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template (optional for v1 mock mode)
cp .env.example .env

# 3. Start local development server
npm run dev
```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts Nuxt development server with HMR |
| `npm run typecheck` | Runs strict TypeScript & Vue template type checking |
| `npm run build` | Builds the production client and Nitro server bundles |
| `npm run preview` | Previews the production build locally |

---

## Project Structure

```text
├── app/
│   ├── app.vue                              # Root layout (dust particles, persistent MusicController)
│   ├── assets/
│   │   └── css/main.css                     # Theme tokens, dark-academia textures, motion utilities
│   ├── components/
│   │   ├── audio/
│   │   │   └── MusicController.vue          # Floating play/pause + volume popover
│   │   ├── invitation/
│   │   │   ├── BookingScheduler.vue         # Screen 6 container (date + time + summary)
│   │   │   ├── ConsentScreen.vue            # Screen 5 consent prompt & warm decline state
│   │   │   ├── DatePicker.vue               # Configurable mobile-first date selector
│   │   │   ├── FinalInvitation.vue          # Screen 7 animated golden invitation + Yandex Maps
│   │   │   ├── GoldenBookmark.vue           # Screen 4 falling golden bookmark reveal
│   │   │   └── TimeSlotPicker.vue           # Available vs booked time slots
│   │   ├── library/
│   │   │   ├── BookCard.vue                 # Tactile vintage book card + Book 1 delivered badge
│   │   │   ├── BookCarousel.vue             # Interactive 5-book 3D swipeable circular carousel
│   │   │   ├── BookOpening.vue              # Screen 3 3D cover flip & multi-page parchment reader
│   │   │   ├── LibraryScene.vue             # Screen 2 magical library + independent bookmark trigger
│   │   │   └── WelcomeScreen.vue            # Screen 1 name input + 3D opening wooden doors
│   │   └── ui/
│   │       ├── AppButton.vue                # Touch-friendly (>= 44px) button variants
│   │       ├── DustParticles.vue            # CSS-only floating golden dust motes + candlelight glow
│   │       └── LoadingScreen.vue            # Ambient initial load curtain
│   ├── composables/
│   │   ├── useBackgroundMusic.ts            # Howler.js singleton with mobile-safe gesture unlock
│   │   ├── useLibrary.ts                    # Screen flow, books, availability, and booking state
│   │   └── useVisitor.ts                    # Local/session visitor profile persistence
│   ├── data/
│   │   ├── availability.ts                  # Centralized working days, time slots, and mock bookings
│   │   └── books.ts                         # Centralized 5-book catalog (covers, copy, pages)
│   ├── pages/
│   │   └── index.vue                        # Orchestrates all 7 screens
│   ├── services/
│   │   ├── book.service.ts                  # Book catalog abstraction (Supabase-ready)
│   │   ├── booking.service.ts               # Availability, consent, & booking abstraction
│   │   ├── notification.service.ts          # Client notification dispatcher -> /api/notify
│   │   └── visitor.service.ts               # Visitor storage abstraction
│   └── types/
│       ├── book.ts                          # Book & BookPage TypeScript interfaces
│       └── booking.ts                       # Booking, availability, location & notification models
├── public/
│   ├── audio/library-ambient.wav            # Original synthesized non-copyrighted ambient placeholder
│   └── images/books/book-1.svg ... 5.svg    # Vintage dark-academia SVG cover placeholders
├── server/
│   └── api/notify.post.ts                   # Server-only Telegram notification endpoint
├── .env.example                             # Environment variables template
└── nuxt.config.ts                           # Nuxt 4 configuration & runtimeConfig
```

---

## How to Replace Book Cover Images & Copy

All book metadata lives in a single file: **`app/data/books.ts`**. You do not need to modify any Vue components.

1. Place your real book cover images (recommended ratio `400×580` / `2:3`, `.webp` or `.jpg`) inside `public/images/books/`:
   ```text
   public/images/books/
     book-1.webp
     book-2.webp
     book-3.webp
     book-4.webp
     book-5.webp
   ```
2. Update the `cover`, `title`, `description`, `message`, and `pages` entries inside `app/data/books.ts`:
   ```ts
   {
     id: 'book-1',
     order: 1,
     title: 'Your Book Title',
     cover: '/images/books/book-1.webp',
     description: 'Short book summary...',
     message: 'Personalized opening quote...',
     pages: [
       { heading: 'Page 1', content: '...', footnote: '...' },
     ],
     delivered: true,
     deliveredLabel: 'Yetkazilgan ✓',
   }
   ```

---

## How to Replace Background Music

The prototype ships with a gentle, original, non-copyrighted synthesized ambient loop at `public/audio/library-ambient.wav`.

1. Drop your licensed/royalty-free ambient audio file (e.g. `public/audio/library-ambient.mp3` — keep under ~2 MB for mobile networks).
2. Update `DEFAULT_AUDIO_SRC` in **`app/composables/useBackgroundMusic.ts`**:
   ```ts
   const DEFAULT_AUDIO_SRC = '/audio/library-ambient.mp3'
   ```
   Howler.js also accepts an array of fallback formats (e.g. `['/audio/library-ambient.webm', '/audio/library-ambient.mp3']`).

---

## How to Configure Pickup Location & Availability

### Pickup Location (Yandex Maps)

Set the following public environment variables in `.env` (or your hosting provider's dashboard):

```env
NUXT_PUBLIC_PICKUP_LOCATION_NAME="Nurdan Damla Kitob Do'koni"
NUXT_PUBLIC_PICKUP_ADDRESS="Toshkent sh., Amir Temur ko'chasi, 15"
NUXT_PUBLIC_PICKUP_MAP_URL="https://yandex.uz/maps/?pt=69.279737,41.311081&z=17&l=map"
NUXT_PUBLIC_PICKUP_LAT="41.311081"
NUXT_PUBLIC_PICKUP_LNG="69.279737"
```

Defaults can also be changed in `nuxt.config.ts` under `runtimeConfig.public`.

### Available Dates & Time Slots

Edit **`app/data/availability.ts`** to customize:
- `daysAhead` — how many upcoming days to show
- `startOffsetDays` — `1` starts from tomorrow, `0` includes today
- `closedWeekdays` — e.g. `[0]` for Sunday closed
- `defaultTimeSlots` — available hourly pickup slots

---

## How to Connect Supabase

The app isolates all persistence behind `app/services/*.service.ts` using the standardized `Booking` model (`app/types/booking.ts`).

1. Install the Supabase JS client:
   ```bash
   npm install @supabase/supabase-js
   ```
2. Create a `bookings` table in Supabase SQL Editor with a **partial unique index** to prevent double bookings at the database level:
   ```sql
   create table public.bookings (
     id uuid primary key default gen_random_uuid(),
     visitor_name text not null,
     selected_book_id text null,
     response text check (response in ('accepted', 'declined')),
     selected_date date null,
     selected_time text null,
     status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled')),
     created_at timestamptz not null default now()
   );

   -- Prevents duplicate confirmed bookings for the same date & time slot
   create unique index bookings_unique_confirmed_slot
     on public.bookings (selected_date, selected_time)
     where status = 'confirmed';
   ```
3. Add credentials to `.env`:
   ```env
   NUXT_PUBLIC_SUPABASE_URL="https://YOUR_PROJECT.supabase.co"
   NUXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
   # Server-only secret (never use NUXT_PUBLIC_ prefix)
   NUXT_SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
   ```
4. Create Nuxt server endpoints (e.g. `server/api/bookings.post.ts`, `server/api/availability.get.ts`) using `NUXT_SUPABASE_SERVICE_ROLE_KEY`, or wire `app/services/booking.service.ts` to call those endpoints. No UI components need to change.

---

## How to Connect Telegram Notifications

Telegram notifications are already wired through a **server-only** Nitro route at **`server/api/notify.post.ts`**. The bot token is **never** exposed to client-side JavaScript.

1. Create a bot via [@BotFather](https://t.me/BotFather) and copy the bot token.
2. Find your owner `chat_id` (e.g., send a message to your bot and check `https://api.telegram.org/bot<TOKEN>/getUpdates`).
3. Add these **server-only** environment variables in `.env` (note: NO `NUXT_PUBLIC_` prefix):
   ```env
   NUXT_TELEGRAM_BOT_TOKEN="123456789:AAExampleBotToken"
   NUXT_TELEGRAM_CHAT_ID="987654321"
   ```
4. Restart the server (`npm run dev` or redeploy). Whenever a visitor **accepts**, **declines**, or **confirms a pickup date & time**, `/api/notify` automatically sends a formatted Telegram notification including:
   - Visitor name
   - Response (`accepted` / `declined`)
   - Selected book
   - Selected date & time
   - Booking ID

When these variables are unset, the service safely runs in mock mode without throwing errors.
