import { CartItem, ProductCatalogItem } from '../types';

export const IMAGES = {
  heroIphone: '/src/assets/images/hero_iphone_morocco_1796822442724.jpg',
  iphoneDetail: '/src/assets/images/product_iphone_detail_1796822442830.jpg',
  macbookPro: '/src/assets/images/product_macbook_morocco_1796822446981.jpg',
  watchUltra: '/src/assets/images/product_watch_atlas_1796822444030.jpg',
  showroomArch: '/src/assets/images/showroom_morocco_arch_1796822444802.jpg',
};

export const CATALOG_PRODUCTS: ProductCatalogItem[] = [
  {
    id: 'iphone-16-pro',
    navAnchor: 'iphone',
    name: 'iPhone 16 Pro',
    kickerFr: 'Titane Grade 5 · Puce A18 Pro',
    kickerAr: 'تيتانيوم الدرجة الخامسة · شريحة A18 Pro',
    taglineFr:
      'Boîtier en titane grade 5, écran Super Retina XDR 6,3 pouces et système photo pro 48 Mpx.',
    taglineAr:
      'هيكل تيتانيوم درجة 5، شاشة Super Retina XDR قياس 6.3 بوصة وكاميرا احترافية 48 ميجابكسل.',
    shortSpecFr: 'Puce A18 Pro · 256 Go · Titane',
    shortSpecAr: 'شريحة A18 Pro · 256 جيجابايت · تيتانيوم',
    imageUrl: IMAGES.iphoneDetail,
    heroImageUrl: IMAGES.heroIphone,
    finishes: [
      {
        id: 'desert',
        labelFr: 'Titane Or & Sable',
        labelAr: 'تيتانيوم ذهبي رملي',
        swatchHex: '#D4AF37',
        filterCss: 'sepia(0.18) saturate(1.15) brightness(1.02)',
      },
      {
        id: 'black',
        labelFr: 'Titane Noir',
        labelAr: 'تيتانيوم أسود',
        swatchHex: '#202226',
        filterCss: 'brightness(0.86) contrast(1.14) saturate(0.82)',
      },
      {
        id: 'natural',
        labelFr: 'Titane naturel',
        labelAr: 'تيتانيوم طبيعي',
        swatchHex: '#A7A39B',
        filterCss: 'contrast(1.02) saturate(1.0)',
      },
      {
        id: 'white',
        labelFr: 'Titane blanc',
        labelAr: 'تيتانيوم أبيض',
        swatchHex: '#EDEBE7',
        filterCss: 'brightness(1.08) contrast(0.98) saturate(0.85)',
      },
    ],
    storageOptions: [
      { id: '256', label: '256 Go', priceMad: 15990 },
      { id: '512', label: '512 Go', priceMad: 18490 },
      { id: '1tb', label: '1 To', priceMad: 21290 },
    ],
  },
  {
    id: 'macbook-pro-14',
    navAnchor: 'mac',
    name: 'MacBook Pro 14" M4',
    kickerFr: 'Puce M4 Pro · Liquid Retina XDR',
    kickerAr: 'شريحة M4 Pro · شاشة Liquid Retina XDR',
    taglineFr:
      'Châssis unibody en aluminium, clavier rétroéclairé AZERTY / Arabe et autonomie jusqu’à 22 heures.',
    taglineAr:
      'هيكل ألمنيوم متكامل مع لوحة مفاتيح عربية وفرنسية مضاءة وبطارية تدوم حتى 22 ساعة.',
    shortSpecFr: 'Puce M4 Pro · 24 Go RAM · 1 To SSD',
    shortSpecAr: 'شريحة M4 Pro · ذاكرة 24 جيجابايت · 1 تيرابايت SSD',
    imageUrl: IMAGES.macbookPro,
    finishes: [
      {
        id: 'space-black',
        labelFr: 'Noir sidéral',
        labelAr: 'أسود فلكي',
        swatchHex: '#1D1F25',
        filterCss: 'contrast(1.04) saturate(1.0)',
      },
      {
        id: 'silver',
        labelFr: 'Argent',
        labelAr: 'فضي',
        swatchHex: '#D8DCE2',
        filterCss: 'brightness(1.1) contrast(0.95) saturate(0.75)',
      },
    ],
    storageOptions: [
      { id: '512', label: '512 Go SSD', priceMad: 23490 },
      { id: '1tb', label: '1 To SSD', priceMad: 26490 },
      { id: '2tb', label: '2 To SSD', priceMad: 31990 },
    ],
  },
  {
    id: 'apple-watch-ultra-2',
    navAnchor: 'watch',
    name: 'Apple Watch Ultra 2',
    kickerFr: 'Titane 49 mm · GPS + Cellular',
    kickerAr: 'تيتانيوم 49 ملم · GPS + Cellular',
    taglineFr:
      'Boîtier en titane 49 mm, verre saphir plat 3 000 nits et GPS double fréquence de précision.',
    taglineAr:
      'هيكل تيتانيوم 49 ملم، زجاج ياقوتي بسطوع 3000 شمعة ونظام GPS ثنائي التردد.',
    shortSpecFr: 'Titane 49 mm · GPS + Cellular',
    shortSpecAr: 'تيتانيوم 49 ملم · GPS + Cellular',
    imageUrl: IMAGES.watchUltra,
    finishes: [
      {
        id: 'black-ti',
        labelFr: 'Titane noir',
        labelAr: 'تيتانيوم أسود',
        swatchHex: '#202226',
        filterCss: 'brightness(0.84) contrast(1.15) saturate(0.8)',
      },
      {
        id: 'natural-ti',
        labelFr: 'Titane naturel',
        labelAr: 'تيتانيوم طبيعي',
        swatchHex: '#A8A59E',
        filterCss: 'contrast(1.02) saturate(1.0)',
      },
    ],
    storageOptions: [
      { id: '64-trail', label: '64 Go · Boucle Alpine', priceMad: 10490 },
      { id: '64-milanese', label: '64 Go · Milanais Titane', priceMad: 11690 },
    ],
  },
];

export const INITIAL_CART_ITEMS: CartItem[] = [
  {
    id: 'cart-initial-iphone',
    productId: 'iphone-16-pro',
    name: 'iPhone 16 Pro',
    variantLabelFr: '256 Go · Titane Or & Sable',
    variantLabelAr: '256 جيجابايت · تيتانيوم ذهبي رملي',
    unitPriceMad: 15990,
    quantity: 1,
    imageUrl: IMAGES.iphoneDetail,
  },
  {
    id: 'cart-initial-watch',
    productId: 'apple-watch-ultra-2',
    name: 'Apple Watch Ultra 2',
    variantLabelFr: '49 mm · Titane noir',
    variantLabelAr: '49 ملم · تيتانيوم أسود',
    unitPriceMad: 10490,
    quantity: 1,
    imageUrl: IMAGES.watchUltra,
  },
];

export function formatMad(amount: number, lang: 'fr' | 'ar' = 'fr'): string {
  const formatted = amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return lang === 'ar' ? `${formatted} درهم` : `${formatted} MAD`;
}
