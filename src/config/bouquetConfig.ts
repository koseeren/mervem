import type { BouquetConfig } from '../types/bouquet';

/**
 * Merve için kişiselleştirilmiş buket ve not yapılandırması.
 */
export const BOUQUET_CONFIG: BouquetConfig = {
  recipientName: 'Merve',
  senderName: 'Eren',
  dateLabel: '19 Aralık 2026',

  // Buket ambalajının önündeki oval mühür/etiket üzerindeki yazılar
  sealBadge: {
    topText: 'MERVE İÇİN',
    centerMonogram: 'E ♥ M',
    bottomText: 'ŞAKAYIKLARLA',
  },

  // Açılışta ve aşamalarda görünen zarif yönlendirme metinleri
  prompts: {
    introSubtitle: 'Merve’ye küçük bir sabah sürprizi',
    openBox: 'Kilidi açmak için asma kilide dokun',
    untieRibbon: 'Kurdeleyi çözmek için çek veya dokun',
    unwrapPaper: 'Ambalajı açmak için dokun',
    openNote: 'Mühürlü notu okumak için zarfa dokun',
    inspectHint: 'Buketi 360° çevirebilir, şakayıklara dokunabilirsin',
  },

  // Asma kilidi açan gizemli şifre sorusu
  riddle: {
    mysterySubtitle: 'Sana saklı küçük bir sır...',
    eyebrow: 'KİLİDİ AÇMAK İÇİN',
    question: 'Sempozyum gününde sana kaç tane gül almıştım?',
    answer: '11',
    acceptedAnswers: ['11', 'on bir', 'onbir'],
    placeholder: 'Cevabını yaz...',
    submitLabel: 'Kilidi Aç',
    wrongHint: 'Hmm, biraz daha düşün... o özel günü hatırla.',
  },

  // Buketin içindeki el yazısı görünümlü özel not kartı
  loveNote: {
    salutation: 'Günaydın balım, güzel Merve’m,',
    paragraphs: [
      'Gözlerini açtığın ilk anda yüzünde o en sevdiğim gülümseme olsun diye sana hiç solmayacak şakayıklar hazırladım canım. Onları ne kadar sevdiğini biliyorum; ama doğrusu senin yanında en güzel şakayık bile biraz eksik kalıyor.',
      'Hayatıma girdiğin günden beri her sabahım daha anlamlı, her anım daha huzurlu bitanem. Sesini duymak, gözlerinin içine bakmak, elini tutmak... Seninle geçen en sıradan dakika bile benim en güzel yerim.',
      'İyi ki varsın, iyi ki benimsin aşkım. Bugün de en az kalbin kadar güzel geçsin; her anında yanındayım.',
    ],
    closing: 'Seni her şeyden çok seviyorum,',
    signature: 'Eren',
  },

  // Buket açıldıktan sonra tek tek şakayıklara tıklandığında çıkan minik sürpriz notlar
  petalWhispers: [
    'Gülüşün en sevdiğim manzara balım.',
    'İyi ki benimlesin canım.',
    'Şakayıklar kadar zarifsin bitanem.',
    'Her sabahım seninle güzel aşkım.',
    'Sesini duymak bile yetiyor Merve’m.',
    'Kalbim hep seninle, hep sende.',
  ],

  // Referans fotoğraftan çıkarılan birebir renk paleti
  palette: {
    peonyDeepRose: '#DF7AA8',
    peonyMidPink: '#ED9BC0',
    peonySoftBlush: '#F7C1D7',
    peonyCreamCore: '#FFF1F6',
    sprayRoseCream: '#FCF4DF',
    sprayRoseCore: '#F3DFB4',
    alstroemeriaWhite: '#FFFDF9',
    eucalyptusSage: '#6E8E84',
    eucalyptusLight: '#8EAFA4',
    wrapOuterDustyRose: '#D4A4B1',
    wrapInnerIvory: '#F3E4D1',
    satinRibbonBlush: '#EAC4D0',
    waxSealRoseGold: '#C98A7B',
    paperCardCotton: '#FCF8F2',
  },
};
