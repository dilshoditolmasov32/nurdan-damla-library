import type { Book } from '~/types/book'

/**
 * CENTRALIZED BOOK CONFIGURATION
 * ------------------------------
 * Nurdan Damla — "Aziz musulmon ayollarimiz siratidan olingan ibratli hikoyalar to‘plami"
 *
 * Book 1 (Hazrati Zaynab) is already delivered (`delivered: true`).
 * Books 2–5 can be freely explored in any order.
 */
export const BOOKS_CONFIG: Book[] = [
  {
    id: 'zaynab',
    order: 1,
    title: 'Hazrati Zaynab',
    subtitle: 'Sabr va vafo timsoli',
    author: 'Nurdan Damla',
    cover: '/images/books/zaynab.webp',
    accentColor: '#2E7D32',
    description:
      'Sabr, sadoqat va qalb pokligi haqidagi ilk hikoya. Ushbu kitob allaqachon qo‘lingizga yetkazilgan.',
    message:
      'Sabr va vafo inson qalbini bezaydigan eng go‘zal javohirdir. Nurdan Damla to‘plamining ushbu birinchi kitobi allaqachon sizga yetib borgan — qolgan to‘rt durdona ham sizni kutmoqda.',
    pages: [
      {
        heading: 'Birinchi tuhfa haqida',
        content:
          'Hazrati Zaynab roziyallohu anho hayoti — chinakam vafo, matonat va mehrning yorqin timsolidir. Ushbu kitob siz uchun tanlangan besh jildlik to‘plamning birinchi bo‘lagi sifatida allaqachon taqdim etilgan.',
        footnote: 'I kitob · Yetkazilgan tuhfa',
      },
      {
        heading: 'Keyingi hikoyalar sizni kutmoqda',
        content:
          'Qolgan to‘rt kitob — Hazrati Oisha, Hazrati Maryam, Hazrati Xadicha va Hazrati Fotima haqidagi asarlarni istagan tartibingizda ochib, ularning har biridagi shaxsiy satrlarni o‘qib chiqishingiz mumkin.',
        footnote: 'Nurdan Damla to‘plami',
      },
    ],
    delivered: true,
    deliveredLabel: 'Yetkazilgan ✓',
  },
  {
    id: 'oisha',
    order: 2,
    title: 'Hazrati Oisha',
    subtitle: 'Ishqning suvrati',
    author: 'Nurdan Damla',
    cover: '/images/books/oisha.webp',
    accentColor: '#E66B19',
    description:
      'Ilm, zakovat, samimiyat va yorqin qalb haqidagi ta’sirli sahifalar.',
    message:
      'Ilmga chanqoqlik va go‘zal xulq qalbni hamisha yoritib turadi. Bu kitob sizga yangi ilhom va iliq tuyg‘ular olib kelsin.',
    pages: [
      {
        heading: 'Ishq va zakovat',
        content:
          'Hazrati Oisha roziyallohu anho nafaqat go‘zal muhabbat, balki yuksak ilm, ziyraklik va dono maslahat timsoli bo‘lganlar. Har bir bob insonni o‘ylantiradigan va ruhlantiradigan voqealarga boy.',
        footnote: 'II kitob · 1-sahifa',
      },
      {
        heading: 'Sizga tilagimiz',
        content:
          'Hayotingizda doimo yorug‘ fikrlar, samimiy suhbatlar va qalbingizni quvontiradigan ilm-u hikmat hamroh bo‘lsin.',
        footnote: 'II kitob · 2-sahifa',
      },
    ],
    delivered: false,
  },
  {
    id: 'maryam',
    order: 3,
    title: 'Hazrati Maryam',
    subtitle: 'Ma’sumiyat durdonasi',
    author: 'Nurdan Damla',
    cover: '/images/books/maryam.webp',
    accentColor: '#0E7696',
    description:
      'Poklik, sokinlik, tavakkul va ilohiy hikmatga to‘la ibratli qissa.',
    message:
      'Sokin qalb va mustahkam ishonch har qanday sinovdan go‘zal o‘tishga kuch beradi. Bu sahifalar sizga xotirjamlik baxsh etsin.',
    pages: [
      {
        heading: 'Poklik va sokinlik',
        content:
          'Hazrati Maryam alayhissalom hayotlari — yuksak ma’sumiyat, ibodatdagi xotirjamlik va cheksiz tavakkul namunasi. Nurdan Damla bu qissani nihoyatda nafis va ta’sirli uslubda qalamga olgan.',
        footnote: 'III kitob · 1-sahifa',
      },
      {
        heading: 'Qalb xotirjamligi',
        content:
          'Shoshqaloq kunlar orasida bu kitobni qo‘lingizga olganingizda, qalbingizga sokinlik va iliq umid kirib kelsin.',
        footnote: 'III kitob · 2-sahifa',
      },
    ],
    delivered: false,
  },
  {
    id: 'xadicha',
    order: 4,
    title: 'Hazrati Xadicha',
    subtitle: 'Ishqqa atalgan umr',
    author: 'Nurdan Damla',
    cover: '/images/books/xadicha.webp',
    accentColor: '#7B248A',
    description:
      'Oliyjanoblik, cheksiz qo‘llab-quvvatlash va sadoqatli muhabbat dostoni.',
    message:
      'Eng buyuk kuch — yaqinlariga ishonch va mehr bera oladigan oliyjanob qalbdir. Bu asar sizga o‘zgacha iliqlik ulashadi.',
    pages: [
      {
        heading: 'Sadoqat va oliyjanoblik',
        content:
          'Hazrati Xadicha roziyallohu anho — eng og‘ir damlarda ham suyanchiq bo‘la olgan, mehr va donoligi bilan tarixda abadiy iz qoldirgan zot. Ularning hayoti har bir o‘quvchi qalbini larzaga soladi.',
        footnote: 'IV kitob · 1-sahifa',
      },
      {
        heading: 'Mehr va baraka',
        content:
          'Hayotingizda doimo sizni tushunadigan, qadrlaydigan va qalbingizga taskin beradigan insonlar ko‘p bo‘lsin.',
        footnote: 'IV kitob · 2-sahifa',
      },
    ],
    delivered: false,
  },
  {
    id: 'fotima',
    order: 5,
    title: 'Hazrati Fotima',
    subtitle: 'Suyuklimiz gul g‘unchasi',
    author: 'Nurdan Damla',
    cover: '/images/books/fotima.webp',
    accentColor: '#D62828',
    description:
      'Kamtarlik, mehr-oqibat va go‘zal tarbiya haqidagi to‘plamning yakuniy durdonasi.',
    message:
      'Kamtarlik va samimiy mehr qalbni guldek ochadi. To‘plamning barcha qolgan kitoblari siz uchun tayyorlab qo‘yilgan — oltin xatcho‘pni ochib ko‘ring.',
    pages: [
      {
        heading: 'Gulg‘uncha nafosati',
        content:
          'Hazrati Fotima roziyallohu anho hayotlari — kamtarinlik, sabr, mehr-shafqat va pokiza odobning eng go‘zal timsolidir. Ushbu asar to‘plamga o‘zgacha fayz bag‘ishlaydi.',
        footnote: 'V kitob · 1-sahifa',
      },
      {
        heading: 'Oltin xatcho‘p siri',
        content:
          'Qolgan to‘rt kitobdan iborat maxsus sovg‘angiz sizni kutmoqda. Quyidagi oltin xatcho‘p orqali buyurtmangizni olib ketish uchun qulay vaqtni tanlashingiz mumkin.',
        footnote: 'V kitob · 2-sahifa',
      },
    ],
    delivered: false,
  },
]
