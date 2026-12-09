import type { Book } from '~/types/book'

/**
 * CENTRALIZED BOOK CONFIGURATION
 * ------------------------------
 * Replace `cover`, `title`, `description`, `message`, and `pages` here
 * whenever real book covers and texts are ready — no component edits required.
 *
 * Place real images inside `public/images/books/` and update the `cover` paths below.
 */
export const BOOKS_CONFIG: Book[] = [
  {
    id: 'book-1',
    order: 1,
    title: 'Nurdan Damla',
    subtitle: 'Birinchi bob — Qalbga tushgan ziyo',
    author: 'Maxsus tuhfa',
    cover: '/images/books/book-1.svg',
    accentColor: '#D4AF37',
    description: 'Bu hikoyaning ilk sahifasi allaqachon qo‘lingizda. Qalbingizga iliqlik olib kirgan birinchi tuhfa.',
    message:
      'Har bir katta hikoya birgina nur tomchisidan boshlanadi. Bu ilk kitob allaqachon sizga yetib borgan — endi esa navbatdagi sirli sahifalar sizni kutmoqda.',
    pages: [
      {
        heading: 'Birinchi tuhfa haqida',
        content:
          'Bu kitob siz uchun tanlangan besh hikoyaning birinchisi. U allaqachon qo‘lingizga yetkazilgan va kutubxonamizning eng qadrli xotirasi sifatida oltin muhr bilan belgilangan.',
        footnote: 'I bob · Yetkazilgan tuhfa',
      },
      {
        heading: 'Sizga tilagimiz',
        content:
          'Har safar bu sahifalarni ochganingizda, o‘sha iliq lahzalar yodingizga tushsin. Qolgan to‘rt kitob orasidan istaganingizni bemalol ochib ko‘rishingiz mumkin.',
        footnote: 'Nurdan Damla kutubxonasi',
      },
    ],
    delivered: true,
    deliveredLabel: 'Yetkazilgan ✓',
  },
  {
    id: 'book-2',
    order: 2,
    title: 'Sokin Tonglar Kitobi',
    subtitle: 'Ikkinchi bob — Xotirjamlik nafasi',
    author: 'Kutubxona kolleksiyasi',
    cover: '/images/books/book-2.svg',
    accentColor: '#C59B43',
    description: 'Shovqinli kunlar orasida bir lahza to‘xtab, o‘zingiz bilan suhbatlashish uchun yozilgan satrlar.',
    message:
      'Ba’zan eng chiroyli javoblar sukunat ichida tug‘iladi. Sokin tonglar sizga yangi kuch va ilhom olib kelsin.',
    pages: [
      {
        heading: 'Sukunat sehri',
        content:
          'Shoshqaloq dunyoda bir finjon issiq choy va ochiq kitobdan go‘zalroq panoh yo‘q. Bu sahifalar har bir kuningizga osoyishtalik va nafis ilhom olib kirish uchun tanlandi.',
        footnote: 'II bob · 1-sahifa',
      },
      {
        heading: 'Qalbga eslatma',
        content:
          'O‘zingizga vaqt ajratishni unutmang. Siz yaratgan kichik odatlar bir kun kelib eng go‘zal hikoyangizga aylanadi.',
        footnote: 'II bob · 2-sahifa',
      },
    ],
    delivered: false,
  },
  {
    id: 'book-3',
    order: 3,
    title: 'Yulduzlar Xotirasi',
    subtitle: 'Uchinchi bob — Orzular xaritasi',
    author: 'Kutubxona kolleksiyasi',
    cover: '/images/books/book-3.svg',
    accentColor: '#B8892D',
    description: 'Kechki osmon ostida tug‘ilgan orzular va ularni ro‘yobga chiqaradigan jasorat haqida.',
    message:
      'Yulduzlar faqat qorong‘u osmonda ko‘rinadi. Eng baland orzularingiz ham sizning ishonchingiz bilan porlaydi.',
    pages: [
      {
        heading: 'Orzular xaritasi',
        content:
          'Ba’zi kitoblar shunchaki o‘qilmaydi — ular yo‘l ko‘rsatadi. Bu asar sizga qalbingizdagi eng ezgu niyatlarni eslatib turish uchun tanlangan.',
        footnote: 'III bob · 1-sahifa',
      },
      {
        heading: 'Nafis qadamlar',
        content:
          'Har bir ulkan manzil kichik, ammo samimiy qadamdan boshlanadi. Sizning yo‘lingiz doimo yorug‘ va barakali bo‘lsin.',
        footnote: 'III bob · 2-sahifa',
      },
    ],
    delivered: false,
  },
  {
    id: 'book-4',
    order: 4,
    title: 'Kuzgi Maktublar',
    subtitle: 'To‘rtinchi bob — Iliq xotiralar',
    author: 'Kutubxona kolleksiyasi',
    cover: '/images/books/book-4.svg',
    accentColor: '#A97136',
    description: 'Sarg‘ish barglar shiviriga o‘xshash samimiy maktublar, mehr va shukronalik tuyg‘ulari.',
    message:
      'Inson qalbida qoladigan eng qimmatli narsa — bu samimiy so‘z va e’tibor. Bu satrlar sizga mehr bilan bitilgan.',
    pages: [
      {
        heading: 'Samimiy maktub',
        content:
          'Vaqt o‘tadi, fasllar almashadi, lekin chin dildan berilgan tuhfa va iliq so‘zlar hech qachon eskirmaydi. Bu sahifalarda aynan shunday abadiy iliqlik mujassam.',
        footnote: 'IV bob · Yagona sahifa',
      },
    ],
    delivered: false,
  },
  {
    id: 'book-5',
    order: 5,
    title: 'Oltin Sahifa Siri',
    subtitle: 'Beshinchi bob — Kutilmagan tuhfa',
    author: 'Kutubxona kolleksiyasi',
    cover: '/images/books/book-5.svg',
    accentColor: '#DFBA52',
    description: 'Kutubxonaning eng sirli kitobi — unda sizni kutayotgan haqiqiy sovg‘aga ishora yashiringan.',
    message:
      'Har bir kutubxonada faqat alohida mehmonlar uchun ochiladigan maxfiy sahifa bo‘ladi. Pastdagi oltin xatcho‘p sizni kutmoqda...',
    pages: [
      {
        heading: 'Kutubxonaning siri',
        content:
          'Bu kitob siz uchun tayyorlangan maxsus syurprizning darakchisidir. Kutubxona javoniga qayting va sirli oltin xatcho‘pni ochib ko‘ring.',
        footnote: 'V bob · 1-sahifa',
      },
      {
        heading: 'Oltin taklifnoma',
        content:
          'Haqiqiy sovg‘angiz sizni kutmoqda. Oltin xatcho‘p orqali o‘zingizga qulay kun va vaqtni tanlashingiz mumkin.',
        footnote: 'V bob · 2-sahifa',
      },
    ],
    delivered: false,
  },
]
