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
      'Sabr va vafo inson qalbini bezaydigan eng go‘zal javohirdir. Hazrati Zaynab hayoti — sadoqat va matonatning abadiy dostonidir.',
    biography: {
      fullName: 'Zaynab bint Muhammad (roziyallohu anho)',
      epithet: 'Sabr va vafo timsoli · To‘ng‘ich farzand',
      era: 'Taxm. milodiy 599–629 yillar · Makka — Madina',
      facts: [
        { label: 'Ota-onalari', value: 'Muhammad (s.a.v.) va Hazrati Xadicha (r.a.)' },
        { label: 'Jufti halollari', value: 'Abul Os ibn Rabi (roziyallohu anhu)' },
        { label: 'Asosiy fazilati', value: 'Yuksak sabr, oilaviy vafo va iymon matonati' },
      ],
      highlights: [
        'Payg‘ambarimiz Muhammad (s.a.v.) ning to‘ng‘ich qizlari bo‘lib, Makka davridayoq Islomni qabul qilgan ilk mo‘minalardan edilar.',
        'Badr jangida asir tushgan turmush o‘rtoqlari Abul Osni ozod etish uchun onalari Hazrati Xadichadan yodgor qolgan marjonni fidya sifatida yuborganlar — bu voqea Payg‘ambarimizni chuqur ta’sirlantirgan.',
        'Madinaga hijrat chog‘ida ko‘plab mashaqqat va xatarlarni boshdan kechirganlar, ammo e’tiqod va sadoqatlaridan bir lahza ham chekinmaganlar.',
      ],
      story: [
        'Hazrati Zaynab (roziyallohu anho) Payg‘ambarimiz (s.a.v.) ning xonadonida mehr, odob va halollik muhitida ulg‘aydilar. Islom nuri Makkaga kirib kelgan ilk kunlardayoq iymon keltirib, otalarining eng yaqin suyanchiqlaridan biriga aylandilar.',
        'U zotning turmush o‘rtoqlari Abul Os ibn Rabi bilan kechgan hayotlari tarixda chinakam vafo va olijanoblik timsoli sifatida qolgan. Oradan yillar o‘tib, hijriy 7-yilda Abul Os Islomni qabul qilib Madinaga kelganida, Rasululloh (s.a.v.) ularning nikohlarini qayta tiklab berdilar.',
        'Hijriy 8-yilda (milodiy 629) Madinada vafot etganlarida, Payg‘ambarimiz u zotni «Qizlarimning eng fazilatlisidir — mening yo‘limda eng ko‘p aziyat chekkan farzandimdir» deya e’tirof etganlar.',
      ],
      legacyQuote: '«Qizlarimning eng fazilatlisidir — mening yo‘limda eng ko‘p aziyat chekkan farzandimdir.»',
    },
    pages: [
      {
        heading: 'Sabr va vafo maktabi',
        content:
          'Hazrati Zaynab roziyallohu anho hayoti — chinakam vafo, matonat va mehrning yorqin timsolidir.',
        footnote: 'I kitob · Yetkazilgan tuhfa',
      },
    ],
    delivered: true,
    deliveredLabel: 'Yetkazilgan',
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
      'Ilmga chanqoqlik, o‘tkir zakovat va go‘zal xulq inson qalbini hamisha yoritib, butun ummatga ziyo taratadi.',
    biography: {
      fullName: 'Oisha bint Abu Bakr Siddiq (roziyallohu anho)',
      epithet: 'Ummul mo‘minin · Siddiqa · Buyuk faqiha',
      era: 'Taxm. milodiy 613–678 yillar · Makka — Madina',
      facts: [
        { label: 'Otalari', value: 'Hazrati Abu Bakr Siddiq (roziyallohu anhu)' },
        { label: 'Ilmiy merosi', value: '2 210 ta sahih hadis rivoyatchisi' },
        { label: 'Asosiy fazilati', value: 'Fiqh, tafsir, tibbiyot, tarix va notiqlik zakovati' },
      ],
      highlights: [
        'Payg‘ambarimiz (s.a.v.) dan 2 210 ta hadis rivoyat qilib, Islom tarixidagi eng sermahsul muhaddislar safidan joy olganlar.',
        'Katta sahobiylar murakkab fiqhiy va shar’iy masalalarda yechim topolmaganlarida, albatta Hazrati Oishaga murojaat qilganlar.',
        'O‘tkir xotira, balog‘atli so‘z, tibbiyot va arab she’riyatidagi chuqur bilimlari bilan Madina ilmiy maktabining eng yorqin ustoziga aylanganlar.',
      ],
      story: [
        'Hazrati Oisha (roziyallohu anho) Islomning birinchi xalifasi Abu Bakr Siddiq (r.a.) xonadonida dunyoga kelib, bolaligidan iymon va ilm muhitida kamol topdilar. Yoshliklaridan favqulodda zehni, kuzatuvchanligi va har bir masalaning tub mohiyatini anglashga intilishi bilan ajralib turganlar.',
        'Masjidi Nabaviy yonidagi kamtarin hujralari nafaqat Payg‘ambarimiz (s.a.v.) hayotlarining eng iliq xotiralariga guvoh bo‘lgan maskan, balki u zotdan keyin qirq yildan ortiq vaqt davomida yuzlab sahobiylar va tobeinlar ta’lim olgan buyuk ilm dargohiga aylangan.',
        'Imom Zuhriy u zot haqida: «Agar barcha ayollarning ilmi bir yerga jamlansa, Hazrati Oishaning ilmi ulardan ustun keladi», deya yuksak baho berganlar.',
      ],
      legacyQuote: '«Ilm va zakovat qalbga samimiyat bilan qo‘shilganda, avlodlarga yo‘l ko‘rsatuvchi mash’alaga aylanadi.»',
    },
    pages: [
      {
        heading: 'Ishq va zakovat',
        content:
          'Hazrati Oisha roziyallohu anho yuksak ilm, ziyraklik va dono maslahat timsoli bo‘lganlar.',
        footnote: 'II kitob · Nurdan Damla',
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
      'Sokin qalb, pokiza niyat va Allohga bo‘lgan mustahkam tavakkul har qanday og‘ir sinovda najot eshigini ochadi.',
    biography: {
      fullName: 'Maryam binti Imron (alayhissalom)',
      epithet: 'Siddiqalar sayyidasi · Ma’sumiyat timsoli',
      era: 'Milodiy I asr · Baytul Maqdis (Quddus)',
      facts: [
        { label: 'Qur’ondagi o‘rni', value: 'Nomi alohida sura («Maryam») bilan zikr etilgan yagona ayol' },
        { label: 'Farzandlari', value: 'Hazrati Iso (alayhissalom)' },
        { label: 'Asosiy fazilati', value: 'Iffat, poklik, ibodatdagi xotirjamlik va cheksiz tavakkul' },
      ],
      highlights: [
        'Qur’oni Karimda nomi ochiq zikr qilingan va sharafiga 19-sura («Maryam» surasi) nomlangan yagona ayoldirlar.',
        'Onalari Hannaning nazri bilan go‘dakligidan Baytul Maqdis ibodatxonasi xizmatiga bag‘ishlanib, Payg‘ambar Zakariyo (a.s.) tarbiyasida voyaga yetganlar.',
        'Oli Imron surasida farishtalar tilidan: «Ey Maryam, albatta Alloh seni tanlab oldi, pokladi va olamlarning ayollaridan ustun qildi», deya madh etilganlar.',
      ],
      story: [
        'Hazrati Maryam (alayhissalom) Quddusdagi Imron xonadonida dunyoga kelib, bolalik chog‘laridanoq mehrobda ibodat, zikr va xotirjam tafakkur ichida ulg‘aydilar. Har safar Zakariyo (a.s.) mehrobga kirganlarida, u zotning huzurlarida mavsumsiz ilohiy rizqlar muhayyo turganini ko‘rardilar.',
        'Ilohiy mo‘jiza bilan Hazrati Iso (a.s.) ga homilador bo‘lganlarida, yolg‘izlik va qavmning tuhmatlari kabi nihoyatda og‘ir sinovlarga yuz tutdilar. Ammo sukut, sabr va Allohga to‘la tavakkullari tufayli beshikdagi go‘dak Iso (a.s.) tilga kirib, onalarining pokligini butun qavm oldida tasdiqladi.',
        'Hazrati Maryam qissasi insoniyat tarixida ma’sumiyat, qalb xotirjamligi va sinovlar oldidagi sobit iymonning eng yuksak timsoli bo‘lib qolmoqda.',
      ],
      legacyQuote: '«Ey Maryam, albatta Alloh seni tanlab oldi, pokladi va olamlar ayollaridan afzal qildi.» (Oli Imron, 42)',
    },
    pages: [
      {
        heading: 'Poklik va sokinlik',
        content:
          'Hazrati Maryam alayhissalom hayotlari — yuksak ma’sumiyat, ibodatdagi xotirjamlik va cheksiz tavakkul namunasi.',
        footnote: 'III kitob · Nurdan Damla',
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
      'Eng buyuk kuch — og‘ir sinov damlarida yaqinlariga ishonch, taskin va mehr bera oladigan oliyjanob qalbdir.',
    biography: {
      fullName: 'Xadicha binti Xuvaylid (roziyallohu anho)',
      epithet: 'Ummul mo‘minin · Tohira · Xadichatul Kubro',
      era: 'Taxm. milodiy 555–619 yillar · Makka',
      facts: [
        { label: 'Tarixiy unvoni', value: 'Islomni eng birinchi qabul qilgan zot' },
        { label: 'Oilaviy hayoti', value: 'Payg‘ambarimiz (s.a.v.) bilan 25 yillik baxtli turmush' },
        { label: 'Asosiy fazilati', value: 'Donolik, oliyjanoblik, saxovat va beqiyos sadoqat' },
      ],
      highlights: [
        'Johiliyat davridayoq yuksak odobi, pokligi va halol savdo ishlari sababli Makkada «Tohira» (Pokiza) nomi bilan hurmat qilinganlar.',
        'Hiro g‘orida ilk vahiy nozil bo‘lib, Payg‘ambarimiz (s.a.v.) hayajon bilan uyga qaytganlarida, u zotga birinchi bo‘lib iymon keltirib, dono so‘zlari bilan eng katta ruhiy dalda berganlar.',
        'Butun boyligi, nufuzi va umrini Islom da’vati yo‘lida fido qilganlar; vafot etgan yillari tarixga «Mahzunlik yili» (Omul Huzn) nomi bilan kirgan.',
      ],
      story: [
        'Hazrati Xadicha (roziyallohu anho) Makkaning eng obro‘li, aqlli va tadbirkor ayollaridan biri edilar. Muhammad al-Aminning beqiyos halolligi va go‘zal xulqini ko‘rib, u zot bilan turmush qurdilar va chorak asr davomida o‘zaro hurmat, mehr hamda sadoqatga asoslangan namunali oila barpo etdilar.',
        'Ilk vahiy kelgan o‘sha tarixiy kechada: «Yo‘q, Allohga qasamki, Alloh sizni aslo xor qilmaydi! Chunki siz qarindoshlik rishtalarini bog‘laysiz, rost so‘zlaysiz, muhtojlarga yordam berasiz, mehmonni ikrom qilasiz», deya aytgan so‘zlari abadiy hikmatga aylandi.',
        'Jabroil (a.s.) orqali Alloh taolodan salom va jannatdagi marvarid qasr xushxabarini olgan Hazrati Xadicha, Payg‘ambarimiz (s.a.v.) qalbida umrbod unutilmas muhabbat bilan yodga olinganlar.',
      ],
      legacyQuote: '«Odamlar menga ishonmaganda u menga iymon keltirdi, meni yolg‘onchiga chiqarganlarida u meni tasdiqladi.»',
    },
    pages: [
      {
        heading: 'Sadoqat va oliyjanoblik',
        content:
          'Hazrati Xadicha roziyallohu anho — eng og‘ir damlarda ham suyanchiq bo‘la olgan, mehr va donoligi bilan tarixda abadiy iz qoldirgan zot.',
        footnote: 'IV kitob · Nurdan Damla',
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
      'Kamtarlik, pokiza odob va samimiy mehr qalbni guldek ochib, oilaga ham, jamiyatga ham cheksiz fayz olib kiradi.',
    biography: {
      fullName: 'Fotima binti Muhammad (roziyallohu anho)',
      epithet: 'Fotimatuz Zahro · Batul · Ummu Abiha',
      era: 'Taxm. milodiy 605–632 yillar · Makka — Madina',
      facts: [
        { label: 'Ota-onalari', value: 'Muhammad (s.a.v.) va Hazrati Xadicha (r.a.)' },
        { label: 'Oilalari', value: 'Hazrati Ali (r.a.), Imom Hasan va Imom Husayn' },
        { label: 'Asosiy fazilati', value: 'Kamtarlik, saxovat, otaga mehr va buyuk ona tarbiyasi' },
      ],
      highlights: [
        'Bolaligidan otalariga mehribonlik va g‘amxo‘rlik ko‘rsatganlari uchun «Ummu Abiha» (Otasining onasi) degan sharafli nomga sazovor bo‘lganlar.',
        'Yurish-turishi, so‘zlashuvi va xulq-atvori jihatidan Payg‘ambarimiz (s.a.v.) ga eng ko‘p o‘xshagan farzand edilar — Rasululloh u zot xonaga kirganlarida o‘rinlaridan turib kutib olardilar.',
        'Nihoyatda oddiy va kamtarona turmush kechirib, o‘zlarida bor ne’matni hamisha miskin va yetimlar bilan baham ko‘rganlar.',
      ],
      story: [
        'Hazrati Fotima (roziyallohu anho) Payg‘ambarimiz (s.a.v.) ning eng kenja va eng suyukli qizlari bo‘lib, Makka sinovlarining eng og‘ir yillarida otalari yonida turdilar. U zotning pokiza siyrati va nurlangan chehrasi sababli «Zahro» (Nurli gul) deb atalganlar.',
        'Hijriy 2-yilda Hazrati Ali (r.a.) bilan nihoyatda kamtarin va barakali nikoh qurib, qo‘l tegirmonida un tortib, uy yumushlarini o‘zlari bajarib, chinakam qanoat va shukr namunasini ko‘rsatdilar. Imom Hasan, Imom Husayn, Zaynab va Ummu Kulsum kabi buyuk zotlarni tarbiyaladilar.',
        'Payg‘ambarimiz (s.a.v.) vafotlaridan olti oy o‘tib Madinada dorul baqoga rihlat qilgan Hazrati Fotima, «Jannat ayollarining sayyidasi» sifatida musulmonlar qalbida chuqur muhabbat bilan e’zozlanadilar.',
      ],
      legacyQuote: '«Fotima — mening bir parchamdir; uni xursand qilgan meni xursand qilibdi.»',
    },
    pages: [
      {
        heading: 'Gulg‘uncha nafosati',
        content:
          'Hazrati Fotima roziyallohu anho hayotlari — kamtarinlik, sabr, mehr-shafqat va pokiza odobning eng go‘zal timsolidir.',
        footnote: 'V kitob · Nurdan Damla',
      },
    ],
    delivered: false,
  },
]
