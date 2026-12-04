export type ProductCategory =
  | "Men's fashion"
  | "Women's fashion"
  | "Kids' fashion"
  | 'Sneakers and footwear'
  | 'Electronics'
  | 'Smartphones and accessories'
  | 'Watches'
  | 'Jewellery'
  | 'Beauty and skincare'
  | 'Perfumes'
  | 'Home decor'
  | 'Furniture'
  | 'Kitchen products'
  | 'Sports and fitness'
  | 'Toys and games'
  | 'Books and stationery'
  | 'Bags and luggage'
  | 'Gifts and lifestyle'
  | 'Grocery and daily essentials';

export type StoreSector =
  | 'Fashion Outlets'
  | 'Electronics & Mobile'
  | 'Footwear & Sports'
  | 'Beauty & Fragrance'
  | 'Watches & Jewellery'
  | 'Home & Kitchen'
  | 'Books, Toys & Gifts'
  | 'Supermarket'
  | 'Restaurants & Cafes'
  | 'Cinema & Entertainment';

export type FloorNumber = 1 | 2 | 3;

export interface DemoMallLocation {
  id: string;
  name: string;
  city: string;
  address: string;
  hours: string;
}

export const DEMO_MALLS: DemoMallLocation[] = [
  {
    id: 'smartcity-blr',
    name: 'MALLORA Flagship Galleria',
    city: 'Bengaluru · Indiranagar',
    address: '100 Feet Road, Indiranagar, Bengaluru 560038',
    hours: '10:00 AM – 10:30 PM',
  },
  {
    id: 'orion-bom',
    name: 'MALLORA Waterfront Crest',
    city: 'Mumbai · Bandra Kurla',
    address: 'G Block BKC, Bandra East, Mumbai 400051',
    hours: '10:00 AM – 11:00 PM',
  },
  {
    id: 'cyberhub-del',
    name: 'MALLORA Horizon Central',
    city: 'Gurugram · DLF Phase 3',
    address: 'Cyber Corridor, Sector 24, Gurugram 122002',
    hours: '10:30 AM – 11:00 PM',
  },
];

export const ALL_PRODUCT_CATEGORIES: ProductCategory[] = [
  "Men's fashion",
  "Women's fashion",
  "Kids' fashion",
  'Sneakers and footwear',
  'Electronics',
  'Smartphones and accessories',
  'Watches',
  'Jewellery',
  'Beauty and skincare',
  'Perfumes',
  'Home decor',
  'Furniture',
  'Kitchen products',
  'Sports and fitness',
  'Toys and games',
  'Books and stationery',
  'Bags and luggage',
  'Gifts and lifestyle',
  'Grocery and daily essentials',
];

export interface Store {
  id: string;
  name: string;
  unit: string;
  floor: FloorNumber;
  wing: 'North Promenade' | 'West Wing' | 'East Wing' | 'South Promenade' | 'Sky Deck';
  sector: StoreSector;
  categories: string[];
  tagline: string;
  description: string;
  hours: string;
  featuredOffer?: string;
  rating: number;
  accentColor: string;
  emblemCode: string;
  trending?: boolean;
  // Coordinates on 1100x660 SVG floor plan
  mapRect: { x: number; y: number; w: number; h: number };
  entryPoint: { x: number; y: number };
}

export type AmenityType = 'elevator' | 'escalator' | 'stairs' | 'washroom' | 'atm' | 'entrance' | 'foodcourt' | 'infodesk';

export interface MapAmenity {
  id: string;
  floor: FloorNumber | 'all';
  type: AmenityType;
  label: string;
  shortLabel: string;
  x: number;
  y: number;
  w: number;
  h: number;
  entryPoint: { x: number; y: number };
}

export interface SmartOffer {
  id: string;
  title: string;
  subtitle: string;
  storeId: string;
  storeName: string;
  floor: FloorNumber;
  sector: StoreSector;
  discountLabel: string;
  promoCode: string;
  validUntil: string;
  terms: string;
  minSpend?: number;
}

export type DiningBrandKey =
  | 'mcdonalds'
  | 'kfc'
  | 'dominos'
  | 'pizza-hut'
  | 'burger-king'
  | 'starbucks'
  | 'subway'
  | 'ccd'
  | 'haldirams'
  | 'barbeque-nation'
  | 'chaayos'
  | 'pvr-inox'
  | 'cinepolis'
  | 'timezone'
  | 'bowling-alley'
  | 'kids-zone';

export type DiningFilterCategory =
  | 'Restaurants'
  | 'Cafés'
  | 'Fast Food'
  | 'Cinema'
  | 'Entertainment';

export interface DiningMenuPreviewItem {
  item: string;
  category: string;
  sampleNote: string;
}

export interface DiningVenue {
  id: string;
  storeId: string;
  brandKey: DiningBrandKey;
  name: string;
  type: 'Restaurants' | 'Cafes' | 'Cinemas' | 'Entertainment';
  filterCategories: DiningFilterCategory[];
  floor: FloorNumber;
  wing: string;
  unitLabel: string;
  cuisineOrExperience: string;
  priceForTwo: number;
  priceNote: string;
  rating: number;
  waitTimeMins: number;
  vegFriendly: boolean;
  highlights: string[];
  menuPreview: DiningMenuPreviewItem[];
  description: string;
  image: string;
  showtimes?: string[];
  experienceFormats?: string[];
  isSampleListing?: boolean;
}

export interface SampleMovie {
  id: string;
  title: string;
  genre: string;
  duration: string;
  language: string;
  ratingLabel: string;
  formatLabel: string;
  formats: string[];
  status: 'now_showing' | 'coming_soon';
  releaseLabel: string;
  posterImage: string;
  director: string;
  cast: string[];
  sampleTicketPrice: number;
  theatreIds: string[];
  sampleShowtimes: string[];
  cinemaShowtimes: Record<string, string[]>;
  gradient: string;
  accent: string;
  synopsis: string;
}

export const GENERATED_IMAGES = {
  heroMall: '/src/assets/images/hero_smartcity_mall_1796305845522.jpg',
  heroPastelMall: '/src/assets/images/hero_pastel_mall_1796386262859.jpg',
  storeFashionPastel: '/src/assets/images/store_fashion_pastel_1796386263695.jpg',
  storeBeautyPastel: '/src/assets/images/store_beauty_pastel_1796386263963.jpg',
  storeLifestylePastel: '/src/assets/images/store_lifestyle_pastel_1796386264296.jpg',
  headphones: '/src/assets/images/product_audio_headphones_1796305846021.jpg',
  perfume: '/src/assets/images/product_fragrance_bottle_1796305845373.jpg',
  watch: '/src/assets/images/product_chronograph_watch_1796305846640.jpg',
  sneakers: '/src/assets/images/product_artisan_sneakers_1796305846568.jpg',
  dining: '/src/assets/images/dining_rooftop_bistro_1796305846483.jpg',
  diningBurger: '/src/assets/images/dining_burger_meal_1796375073237.jpg',
  diningChicken: '/src/assets/images/dining_fried_chicken_1796375076214.jpg',
  diningPizza: '/src/assets/images/dining_woodfired_pizza_1796375075480.jpg',
  diningIndian: '/src/assets/images/dining_indian_feast_1796375074862.jpg',
  cinemaImax: '/src/assets/images/cinema_luxury_imax_1796375077241.jpg',
  arcadeZone: '/src/assets/images/arcade_bowling_zone_1796375080366.jpg',
  coverPizzaHut: '/src/assets/images/cover_pizza_hut_1796385649534.jpg',
  coverBurgerKing: '/src/assets/images/cover_burger_king_1796385648868.jpg',
  coverSubway: '/src/assets/images/cover_subway_1796385649679.jpg',
  coverCafeCoffeeDay: '/src/assets/images/cover_cafe_coffee_day_1796385649143.jpg',
  coverHaldirams: '/src/assets/images/cover_haldirams_1796385650471.jpg',
  coverChaayos: '/src/assets/images/cover_chaayos_1796385708687.jpg',
  coverCinepolis: '/src/assets/images/cover_cinepolis_1796385709007.jpg',
  coverBowlingAlley: '/src/assets/images/cover_bowling_alley_1796385709123.jpg',
  coverFunCity: '/src/assets/images/cover_fun_city_1796385710263.jpg',
  posterStellar: '/src/assets/images/poster_stellar_horizon_1796384639246.jpg',
  posterMonsoon: '/src/assets/images/poster_monsoon_indiranagar_1796384640477.jpg',
  posterShadow: '/src/assets/images/poster_shadow_protocol_1796384640259.jpg',
  posterPuffin: '/src/assets/images/poster_puffin_sky_kingdom_1796384641809.jpg',
  posterNeonRaga: '/src/assets/images/poster_neon_raga_1796384641649.jpg',
  posterSaffron: '/src/assets/images/poster_saffron_express_1796384643047.jpg',
  fashion: '/src/assets/images/mallora_fashion_apparel_1796307187112.jpg',
  smartphones: '/src/assets/images/mallora_smartphone_tech_1796307186952.jpg',
  skincare: '/src/assets/images/mallora_beauty_skincare_1796307187509.jpg',
  homeKitchen: '/src/assets/images/mallora_home_kitchen_1796307187251.jpg',
  bagsLuggage: '/src/assets/images/mallora_bags_luggage_1796307187483.jpg',
  lifestyleBooks: '/src/assets/images/mallora_lifestyle_books_1796307188966.jpg',
} as const;

// 14 exact architectural slots per floor on 1100x660 map
const FLOOR_SLOTS: {
  wing: Store['wing'];
  mapRect: { x: number; y: number; w: number; h: number };
  entryPoint: { x: number; y: number };
}[] = [
  // North Promenade (0..4)
  { wing: 'North Promenade', mapRect: { x: 55, y: 48, w: 185, h: 105 }, entryPoint: { x: 147, y: 188 } },
  { wing: 'North Promenade', mapRect: { x: 255, y: 48, w: 185, h: 105 }, entryPoint: { x: 347, y: 188 } },
  { wing: 'North Promenade', mapRect: { x: 455, y: 48, w: 190, h: 105 }, entryPoint: { x: 550, y: 188 } },
  { wing: 'North Promenade', mapRect: { x: 660, y: 48, w: 185, h: 105 }, entryPoint: { x: 752, y: 188 } },
  { wing: 'North Promenade', mapRect: { x: 860, y: 48, w: 185, h: 105 }, entryPoint: { x: 952, y: 188 } },
  // West Wing (5..6)
  { wing: 'West Wing', mapRect: { x: 55, y: 200, w: 175, h: 120 }, entryPoint: { x: 268, y: 260 } },
  { wing: 'West Wing', mapRect: { x: 55, y: 338, w: 175, h: 120 }, entryPoint: { x: 268, y: 398 } },
  // East Wing (7..8)
  { wing: 'East Wing', mapRect: { x: 870, y: 200, w: 175, h: 120 }, entryPoint: { x: 832, y: 260 } },
  { wing: 'East Wing', mapRect: { x: 870, y: 338, w: 175, h: 120 }, entryPoint: { x: 832, y: 398 } },
  // South Promenade (9..13)
  { wing: 'South Promenade', mapRect: { x: 55, y: 502, w: 185, h: 108 }, entryPoint: { x: 147, y: 468 } },
  { wing: 'South Promenade', mapRect: { x: 255, y: 502, w: 185, h: 108 }, entryPoint: { x: 347, y: 468 } },
  { wing: 'South Promenade', mapRect: { x: 455, y: 502, w: 190, h: 108 }, entryPoint: { x: 550, y: 468 } },
  { wing: 'South Promenade', mapRect: { x: 660, y: 502, w: 185, h: 108 }, entryPoint: { x: 752, y: 468 } },
  { wing: 'South Promenade', mapRect: { x: 860, y: 502, w: 185, h: 108 }, entryPoint: { x: 952, y: 468 } },
];

export const MAP_AMENITIES: MapAmenity[] = [
  {
    id: 'esc-west',
    floor: 'all',
    type: 'escalator',
    label: 'West Atrium Escalators',
    shortLabel: 'West Esc',
    x: 330,
    y: 252,
    w: 74,
    h: 44,
    entryPoint: { x: 300, y: 274 },
  },
  {
    id: 'esc-east',
    floor: 'all',
    type: 'escalator',
    label: 'East Atrium Escalators',
    shortLabel: 'East Esc',
    x: 696,
    y: 252,
    w: 74,
    h: 44,
    entryPoint: { x: 800, y: 274 },
  },
  {
    id: 'elev-central',
    floor: 'all',
    type: 'elevator',
    label: 'Central Panoramic Elevators',
    shortLabel: 'Elevators',
    x: 505,
    y: 238,
    w: 90,
    h: 42,
    entryPoint: { x: 550, y: 215 },
  },
  {
    id: 'stairs-west',
    floor: 'all',
    type: 'stairs',
    label: 'West Atrium Stairs',
    shortLabel: 'Stairs W',
    x: 418,
    y: 244,
    w: 64,
    h: 36,
    entryPoint: { x: 450, y: 215 },
  },
  {
    id: 'stairs-east',
    floor: 'all',
    type: 'stairs',
    label: 'East Atrium Stairs',
    shortLabel: 'Stairs E',
    x: 618,
    y: 244,
    w: 64,
    h: 36,
    entryPoint: { x: 650, y: 215 },
  },
  {
    id: 'washroom-nw',
    floor: 'all',
    type: 'washroom',
    label: 'North-West Restrooms & Lounge',
    shortLabel: 'WC',
    x: 330,
    y: 365,
    w: 68,
    h: 40,
    entryPoint: { x: 300, y: 385 },
  },
  {
    id: 'atm-se',
    floor: 'all',
    type: 'atm',
    label: 'Multi-Bank ATM & Cash Zone',
    shortLabel: 'ATM',
    x: 702,
    y: 365,
    w: 68,
    h: 40,
    entryPoint: { x: 800, y: 385 },
  },
  {
    id: 'main-entrance',
    floor: 1,
    type: 'entrance',
    label: 'Main Boulevard Entrance',
    shortLabel: 'Main Gate',
    x: 475,
    y: 616,
    w: 150,
    h: 32,
    entryPoint: { x: 448, y: 468 },
  },
  {
    id: 'west-entrance',
    floor: 1,
    type: 'entrance',
    label: 'West Plaza Entrance',
    shortLabel: 'West Gate',
    x: 16,
    y: 162,
    w: 44,
    h: 34,
    entryPoint: { x: 268, y: 184 },
  },
  {
    id: 'info-desk',
    floor: 1,
    type: 'infodesk',
    label: 'MALLORA Concierge Desk',
    shortLabel: 'Concierge',
    x: 495,
    y: 365,
    w: 110,
    h: 40,
    entryPoint: { x: 550, y: 445 },
  },
  {
    id: 'info-kiosk-f2',
    floor: 2,
    type: 'infodesk',
    label: 'Level 2 Wayfinding Desk',
    shortLabel: 'Info Desk',
    x: 495,
    y: 365,
    w: 110,
    h: 40,
    entryPoint: { x: 550, y: 445 },
  },
  {
    id: 'info-kiosk-f3',
    floor: 3,
    type: 'infodesk',
    label: 'SkyDeck Info Kiosk',
    shortLabel: 'Info Desk',
    x: 502,
    y: 414,
    w: 96,
    h: 30,
    entryPoint: { x: 550, y: 452 },
  },
  {
    id: 'food-court',
    floor: 3,
    type: 'foodcourt',
    label: 'SkyDeck Central Food Court',
    shortLabel: 'Food Court',
    x: 425,
    y: 300,
    w: 250,
    h: 105,
    entryPoint: { x: 550, y: 445 },
  },
];

interface RawStoreSeed {
  id: string;
  name: string;
  unit: string;
  floor: FloorNumber;
  slotIdx: number;
  sector: StoreSector;
  categories: string[];
  tagline: string;
  description: string;
  featuredOffer?: string;
  rating: number;
  accentColor: string;
  emblemCode: string;
  trending?: boolean;
}

const RAW_STORES: RawStoreSeed[] = [
  // FLOOR 1 (14 Stores — Fashion Anchor Outlets, Ethnic Wear, Watches & Fine Jewellery)
  {
    id: 'max-fashion',
    name: 'Max Fashion',
    unit: 'F1-101',
    floor: 1,
    slotIdx: 0,
    sector: 'Fashion Outlets',
    categories: ["Men's fashion", "Women's fashion", "Kids' fashion"],
    tagline: 'Everyday value apparel for men, women & kids',
    description: 'Accessible contemporary casualwear, denim, tees, and family wardrobe essentials (Demo store preview).',
    featuredOffer: 'Flat 15% off on ₹2,499+ apparel (Demo)',
    rating: 4.7,
    accentColor: '#1E3A8A',
    emblemCode: 'MX',
    trending: true,
  },
  {
    id: 'reliance-trends',
    name: 'Reliance Trends',
    unit: 'F1-102',
    floor: 1,
    slotIdx: 1,
    sector: 'Fashion Outlets',
    categories: ["Men's fashion", "Women's fashion", "Kids' fashion"],
    tagline: 'Multi-brand Indian & western daily fashion',
    description: 'Seasonal kurtas, smart-casual shirts, kids staples, and everyday denim curated for Indian shoppers.',
    featuredOffer: 'Buy 2, Get ₹500 off casuals (Demo)',
    rating: 4.6,
    accentColor: '#0F172A',
    emblemCode: 'RT',
  },
  {
    id: 'westside',
    name: 'Westside',
    unit: 'F1-103',
    floor: 1,
    slotIdx: 2,
    sector: 'Fashion Outlets',
    categories: ["Men's fashion", "Women's fashion", 'Home decor', 'Bags and luggage'],
    tagline: 'Curated modern fashion, footwear & studio homeware',
    description: 'Minimalist linen shirts, structured workwear, wrap dresses, handbags, and modern accent homeware.',
    featuredOffer: 'Flat ₹750 off orders above ₹3,999 (Demo)',
    rating: 4.8,
    accentColor: '#1D4ED8',
    emblemCode: 'WS',
    trending: true,
  },
  {
    id: 'zudio',
    name: 'Zudio',
    unit: 'F1-104',
    floor: 1,
    slotIdx: 3,
    sector: 'Fashion Outlets',
    categories: ["Men's fashion", "Women's fashion", "Kids' fashion"],
    tagline: 'Trend-forward youth fashion & everyday basics under ₹999',
    description: 'Fresh street-style tees, relaxed denim, kids hoodies, and affordable seasonal drops.',
    featuredOffer: 'Everyday tops & tees from ₹499 (Demo)',
    rating: 4.7,
    accentColor: '#334155',
    emblemCode: 'ZD',
    trending: true,
  },
  {
    id: 'pantaloons',
    name: 'Pantaloons',
    unit: 'F1-105',
    floor: 1,
    slotIdx: 4,
    sector: 'Fashion Outlets',
    categories: ["Men's fashion", "Women's fashion", "Kids' fashion"],
    tagline: 'Family fashion anchor across western & festive lines',
    description: 'Office trousers, festive ethnic sets, organic kids wear, and weekend casuals under one roof.',
    featuredOffer: 'Flat 25% off 3-piece kids combos (Demo)',
    rating: 4.7,
    accentColor: '#0284C7',
    emblemCode: 'PN',
  },
  {
    id: 'lifestyle',
    name: 'Lifestyle',
    unit: 'F1-106',
    floor: 1,
    slotIdx: 5,
    sector: 'Fashion Outlets',
    categories: ["Women's fashion", "Men's fashion", 'Watches', 'Bags and luggage'],
    tagline: 'Department store for fashion, watches & handbags',
    description: 'Multi-category fashion flagship featuring occasion apparel, structured totes, and accessories.',
    featuredOffer: 'Flat ₹1,000 off above ₹5,999 (Demo)',
    rating: 4.8,
    accentColor: '#4338CA',
    emblemCode: 'LS',
    trending: true,
  },
  {
    id: 'shoppers-stop',
    name: 'Shoppers Stop',
    unit: 'F1-107',
    floor: 1,
    slotIdx: 6,
    sector: 'Fashion Outlets',
    categories: ["Women's fashion", 'Watches', 'Bags and luggage', 'Gifts and lifestyle'],
    tagline: 'Premium fashion, luggage & designer gifting flagship',
    description: 'Refined womenswear, full-grain leather totes, cabin luggage, gift hampers, and dress watches.',
    featuredOffer: 'Complimentary gift wrap on hampers (Demo)',
    rating: 4.8,
    accentColor: '#0D9488',
    emblemCode: 'SS',
  },
  {
    id: 'hm',
    name: 'H&M',
    unit: 'F1-108',
    floor: 1,
    slotIdx: 7,
    sector: 'Fashion Outlets',
    categories: ["Men's fashion", "Women's fashion"],
    tagline: 'Contemporary Scandinavian everyday & trend apparel',
    description: 'Overshirts, wide-leg high-rise denim, knit cardigans, and tailored waistcoats.',
    rating: 4.7,
    accentColor: '#DC2626',
    emblemCode: 'HM',
  },
  {
    id: 'aurelia',
    name: 'Aurelia',
    unit: 'F1-109',
    floor: 1,
    slotIdx: 8,
    sector: 'Fashion Outlets',
    categories: ["Women's fashion"],
    tagline: 'Contemporary Indian kurtas, palazzos & workwear ethnics',
    description: 'Effortless daily ethnic wear crafted in breathable cotton, chanderi, and pastel weaves.',
    featuredOffer: 'Buy 2 kurtas, save 15% (Demo)',
    rating: 4.8,
    accentColor: '#9333EA',
    emblemCode: 'AU',
  },
  {
    id: 'biba',
    name: 'Biba',
    unit: 'F1-110',
    floor: 1,
    slotIdx: 9,
    sector: 'Fashion Outlets',
    categories: ["Women's fashion", "Kids' fashion"],
    tagline: 'Festive ethnic ensembles, dupattas & girls ethnic wear',
    description: 'Signature Chanderi kurta sets, Banarasi organza dupattas, and festive girls ethnic collections.',
    featuredOffer: 'Festive silk edit up to 20% off (Demo)',
    rating: 4.8,
    accentColor: '#BE123C',
    emblemCode: 'BB',
  },
  {
    id: 'manyavar',
    name: 'Manyavar',
    unit: 'F1-111',
    floor: 1,
    slotIdx: 10,
    sector: 'Fashion Outlets',
    categories: ["Men's fashion"],
    tagline: 'Celebration menswear, Nehru jackets & silk kurtas',
    description: 'Structured bandhgala Nehru waistcoats, festive silk kurtas, and celebration jackets.',
    rating: 4.9,
    accentColor: '#B45309',
    emblemCode: 'MV',
  },
  {
    id: 'allen-solly',
    name: 'Allen Solly',
    unit: 'F1-112',
    floor: 1,
    slotIdx: 11,
    sector: 'Fashion Outlets',
    categories: ["Men's fashion", "Women's fashion"],
    tagline: 'Friday dressing shirts, chinos & tailored blazers',
    description: 'Crisp Oxford shirts, Belgian linen blazers, pleated chinos, and relaxed smart-casuals.',
    featuredOffer: 'Flat ₹600 off formal pairings (Demo)',
    rating: 4.8,
    accentColor: '#1E293B',
    emblemCode: 'AS',
  },
  {
    id: 'titan',
    name: 'Titan',
    unit: 'F1-113',
    floor: 1,
    slotIdx: 12,
    sector: 'Watches & Jewellery',
    categories: ['Watches'],
    tagline: 'Analog dress watches, Edge timepieces & smartwatches',
    description: 'Classic chronographs, slim Edge mesh watches, field watches, and AMOLED smartwatches.',
    featuredOffer: '10% instant savings on watches (Demo)',
    rating: 4.9,
    accentColor: '#0F172A',
    emblemCode: 'TT',
    trending: true,
  },
  {
    id: 'tanishq',
    name: 'Tanishq',
    unit: 'F1-114',
    floor: 1,
    slotIdx: 13,
    sector: 'Watches & Jewellery',
    categories: ['Jewellery'],
    tagline: 'Hallmarked gold, diamond studs & modern bracelets',
    description: 'Certified diamond earrings, pearl pendants, sleek stacking rings, and contemporary daily jewellery.',
    featuredOffer: 'Up to 15% off diamond collections (Demo)',
    rating: 4.9,
    accentColor: '#7E22CE',
    emblemCode: 'TQ',
    trending: true,
  },

  // FLOOR 2 (14 Stores — Electronics, Footwear, Sports, Home, Toys & Books)
  {
    id: 'croma',
    name: 'Croma',
    unit: 'F2-201',
    floor: 2,
    slotIdx: 0,
    sector: 'Electronics & Mobile',
    categories: ['Electronics', 'Kitchen products'],
    tagline: 'Audio, displays, air purifiers & smart kitchen gear',
    description: 'ANC headphones, spatial speakers, HEPA purifiers, OLED monitors, and digital air fryers.',
    featuredOffer: '₹3,000 instant savings on ANC audio (Demo)',
    rating: 4.9,
    accentColor: '#0891B2',
    emblemCode: 'CR',
    trending: true,
  },
  {
    id: 'reliance-digital',
    name: 'Reliance Digital',
    unit: 'F2-202',
    floor: 2,
    slotIdx: 1,
    sector: 'Electronics & Mobile',
    categories: ['Electronics', 'Smartphones and accessories'],
    tagline: 'Gadgets, workspace peripherals, GaN hubs & audio',
    description: 'Mechanical keyboards, USB-C hubs, Bluetooth speakers, fitness bands, and charging accessories.',
    featuredOffer: '20% off workspace & desk bundles (Demo)',
    rating: 4.8,
    accentColor: '#4F46E5',
    emblemCode: 'RD',
    trending: true,
  },
  {
    id: 'samsung-store',
    name: 'Samsung Experience Store',
    unit: 'F2-203',
    floor: 2,
    slotIdx: 2,
    sector: 'Electronics & Mobile',
    categories: ['Smartphones and accessories', 'Watches', 'Electronics'],
    tagline: 'Galaxy 5G flagships, AMOLED watches & wireless buds',
    description: 'Experience 5G flagship phones, ANC earbuds, portable OLED displays, and wireless chargers.',
    featuredOffer: '₹5,000 exchange bonus on 5G flagships (Demo)',
    rating: 4.9,
    accentColor: '#0284C7',
    emblemCode: 'SM',
  },
  {
    id: 'oneplus-store',
    name: 'OnePlus Store',
    unit: 'F2-204',
    floor: 2,
    slotIdx: 3,
    sector: 'Electronics & Mobile',
    categories: ['Smartphones and accessories', 'Electronics'],
    tagline: 'Fast-charge 5G phones, GaN adapters & audio',
    description: 'Creator-grade 5G smartphones, 65W GaN fast chargers, aramid cases, and slim power banks.',
    featuredOffer: '₹2,000 instant accessory credit (Demo)',
    rating: 4.8,
    accentColor: '#DC2626',
    emblemCode: 'OP',
  },
  {
    id: 'bata',
    name: 'Bata',
    unit: 'F2-205',
    floor: 2,
    slotIdx: 4,
    sector: 'Footwear & Sports',
    categories: ['Sneakers and footwear'],
    tagline: 'Everyday loafers, Chelsea boots & comfort footwear',
    description: 'Hand-burnished leather boots, suede penny loafers, and cushioned everyday canvas sneakers.',
    rating: 4.7,
    accentColor: '#B91C1C',
    emblemCode: 'BT',
  },
  {
    id: 'skechers',
    name: 'Skechers',
    unit: 'F2-206',
    floor: 2,
    slotIdx: 5,
    sector: 'Footwear & Sports',
    categories: ['Sneakers and footwear', "Kids' fashion"],
    tagline: 'Slip-on walking shoes, arch-fit trainers & kids kicks',
    description: 'Breathable 3D knit slip-ons, cushioned daily walkers, recovery slides, and kids strap sneakers.',
    featuredOffer: 'Save ₹600 on Arch-Walk knit series (Demo)',
    rating: 4.8,
    accentColor: '#0E7490',
    emblemCode: 'SK',
  },
  {
    id: 'adidas',
    name: 'Adidas',
    unit: 'F2-207',
    floor: 2,
    slotIdx: 6,
    sector: 'Footwear & Sports',
    categories: ['Sneakers and footwear', 'Sports and fitness'],
    tagline: 'Court classics, marathon trainers & running layers',
    description: 'Retro basketball high-tops, marathon carbon trainers, and windproof running shells.',
    rating: 4.9,
    accentColor: '#0F172A',
    emblemCode: 'AD',
  },
  {
    id: 'puma',
    name: 'Puma',
    unit: 'F2-208',
    floor: 2,
    slotIdx: 7,
    sector: 'Footwear & Sports',
    categories: ['Sneakers and footwear', 'Sports and fitness'],
    tagline: 'Suede lifestyle drops, gym gear & training duffels',
    description: 'Street suede sneakers, breathable gym apparel, sports duffels, and everyday court lows.',
    rating: 4.8,
    accentColor: '#7C3AED',
    emblemCode: 'PM',
  },
  {
    id: 'nike',
    name: 'Nike',
    unit: 'F2-209',
    floor: 2,
    slotIdx: 8,
    sector: 'Footwear & Sports',
    categories: ['Sneakers and footwear', 'Sports and fitness'],
    tagline: 'Flagship running sneakers, court icons & performance gear',
    description: 'Signature suede street runners, carbon marathon trainers, and sweat-wicking athletic apparel.',
    featuredOffer: 'Flat 15% off launch footwear (Demo)',
    rating: 4.9,
    accentColor: '#059669',
    emblemCode: 'NK',
    trending: true,
  },
  {
    id: 'campus',
    name: 'Campus',
    unit: 'F2-210',
    floor: 2,
    slotIdx: 9,
    sector: 'Footwear & Sports',
    categories: ['Sneakers and footwear'],
    tagline: 'Value Indian running sneakers, slip-ons & slides',
    description: 'Lightweight knitted walkers, affordable court low-tops, and EVA recovery slides.',
    featuredOffer: 'Daily sneakers starting ₹1,190 (Demo)',
    rating: 4.6,
    accentColor: '#2563EB',
    emblemCode: 'CM',
  },
  {
    id: 'decathlon',
    name: 'Decathlon',
    unit: 'F2-211',
    floor: 2,
    slotIdx: 10,
    sector: 'Footwear & Sports',
    categories: ['Sports and fitness', 'Sneakers and footwear', 'Bags and luggage'],
    tagline: 'Trail shoes, badminton, yoga, cycling & gym gear',
    description: 'Waterproof trail hiking shoes, carbon badminton racquets, cork yoga mats, dumbbells, and helmets.',
    rating: 4.9,
    accentColor: '#0284C7',
    emblemCode: 'DC',
  },
  {
    id: 'home-centre',
    name: 'Home Centre',
    unit: 'F2-212',
    floor: 2,
    slotIdx: 11,
    sector: 'Home & Kitchen',
    categories: ['Home decor', 'Furniture', 'Kitchen products'],
    tagline: 'Furniture, lighting, stoneware & culinary cookware',
    description: 'Solid teak lounge chairs, ergonomic WFH chairs, standing desks, brass lamps, and cast iron cookware.',
    featuredOffer: 'Free white-glove furniture delivery (Demo)',
    rating: 4.8,
    accentColor: '#92400E',
    emblemCode: 'HC',
  },
  {
    id: 'hamleys',
    name: 'Hamleys',
    unit: 'F2-213',
    floor: 2,
    slotIdx: 12,
    sector: 'Books, Toys & Gifts',
    categories: ['Toys and games'],
    tagline: 'STEM robotics, magnetic tiles, plush & board games',
    description: 'Iconic toy store stocking robotics kits, weighted plush companions, RC stunt cars, and family board games.',
    featuredOffer: 'Flat ₹300 off STEM kits above ₹1,999 (Demo)',
    rating: 4.9,
    accentColor: '#EA580C',
    emblemCode: 'HL',
  },
  {
    id: 'crossword',
    name: 'Crossword',
    unit: 'F2-214',
    floor: 2,
    slotIdx: 13,
    sector: 'Books, Toys & Gifts',
    categories: ['Books and stationery', 'Gifts and lifestyle'],
    tagline: 'Bestselling books, fountain pens, journals & gifts',
    description: 'Hardcover monographs, daily planners, fountain pens, brass desk accessories, and birthday hampers.',
    featuredOffer: 'Free gift wrap & 20% off stationery sets (Demo)',
    rating: 4.9,
    accentColor: '#1E40AF',
    emblemCode: 'CW',
    trending: true,
  },

  // FLOOR 3 (14 Venues & Boutiques — Beauty, Jewellery, Miniso, Smart Bazaar, Dining & PVR Cinemas)
  {
    id: 'nykaa',
    name: 'Nykaa',
    unit: 'L3-301',
    floor: 3,
    slotIdx: 0,
    sector: 'Beauty & Fragrance',
    categories: ['Beauty and skincare', 'Perfumes'],
    tagline: 'Clinical skincare serums, lip tints & designer perfumes',
    description: 'Vitamin C & niacinamide serums, ceramide creams, SPF 50 fluids, velvet lip tints, and fragrances.',
    featuredOffer: 'Flat 15% off skincare & makeup ₹1,999+ (Demo)',
    rating: 4.9,
    accentColor: '#DB2777',
    emblemCode: 'NY',
    trending: true,
  },
  {
    id: 'sephora',
    name: 'Sephora',
    unit: 'L3-302',
    floor: 3,
    slotIdx: 1,
    sector: 'Beauty & Fragrance',
    categories: ['Beauty and skincare', 'Perfumes'],
    tagline: 'Prestige fragrances, discovery sets & skincare icons',
    description: 'Signature eau de parfum flacons, travel discovery sets, peptide eye serums, and luxury beauty.',
    featuredOffer: 'Complimentary perfume engraving & minis (Demo)',
    rating: 4.9,
    accentColor: '#0F172A',
    emblemCode: 'SP',
  },
  {
    id: 'pvr-cinemas',
    name: 'PVR Cinemas',
    unit: 'L3-303',
    floor: 3,
    slotIdx: 2,
    sector: 'Cinema & Entertainment',
    categories: ['Cinema'],
    tagline: 'Dual-Laser IMAX, P[XL] & Gold Class recliners',
    description: 'Six-screen flagship multiplex with heated leather recliners, Dolby Atmos, and gourmet cinema dining.',
    featuredOffer: '20% off Tue & Thu evening IMAX shows (Demo)',
    rating: 4.9,
    accentColor: '#4F46E5',
    emblemCode: 'PV',
    trending: true,
  },
  {
    id: 'forest-essentials',
    name: 'Forest Essentials',
    unit: 'L3-304',
    floor: 3,
    slotIdx: 3,
    sector: 'Beauty & Fragrance',
    categories: ['Beauty and skincare', 'Perfumes', 'Gifts and lifestyle'],
    tagline: 'Luxurious Ayurveda skincare, hydrosol mists & oud',
    description: 'Steam-distilled Kannauj rosewater mists, Ayurvedic oud extraits, jade facial tools, and gift sleeves.',
    rating: 4.9,
    accentColor: '#0D9488',
    emblemCode: 'FE',
  },
  {
    id: 'malabar-gold',
    name: 'Malabar Gold & Diamonds',
    unit: 'L3-305',
    floor: 3,
    slotIdx: 4,
    sector: 'Watches & Jewellery',
    categories: ['Jewellery'],
    tagline: 'Certified diamond studs, sterling cuffs & heritage craft',
    description: 'IGI-certified solitaire studs, brushed sterling cuffs, and modern herringbone chains.',
    rating: 4.9,
    accentColor: '#B45309',
    emblemCode: 'MG',
  },
  {
    id: 'kalyan-jewellers',
    name: 'Kalyan Jewellers',
    unit: 'L3-306',
    floor: 3,
    slotIdx: 5,
    sector: 'Watches & Jewellery',
    categories: ['Jewellery'],
    tagline: 'Fine rings, celestial bracelets & signature gifting',
    description: 'Bezel-set emerald onyx rings, tennis bracelets, sculpted hoops, and men’s titanium bracelets.',
    rating: 4.8,
    accentColor: '#9333EA',
    emblemCode: 'KJ',
  },
  {
    id: 'miniso',
    name: 'Miniso',
    unit: 'L3-307',
    floor: 3,
    slotIdx: 6,
    sector: 'Books, Toys & Gifts',
    categories: ['Gifts and lifestyle', 'Home decor', 'Bags and luggage'],
    tagline: 'Lifestyle gifts, tech organizers, mugs & home scents',
    description: 'Affordable birthday hampers, sunset lamps, flip clocks, reed diffusers, travel pouches, and umbrellas.',
    featuredOffer: 'Gift combos starting ₹650 + 10% off (Demo)',
    rating: 4.8,
    accentColor: '#E11D48',
    emblemCode: 'MN',
  },
  {
    id: 'reliance-smart',
    name: 'Reliance Smart Bazaar',
    unit: 'L3-308',
    floor: 3,
    slotIdx: 7,
    sector: 'Supermarket',
    categories: ['Grocery and daily essentials'],
    tagline: 'Gourmet pantry, fresh staples & household essentials',
    description: 'Single-estate coffee beans, olive oil, Himalayan honey, roasted nuts, organic oats, and daily needs.',
    featuredOffer: 'Save 15% on ₹1,200+ pantry baskets (Demo)',
    rating: 4.7,
    accentColor: '#16A34A',
    emblemCode: 'SB',
  },
  {
    id: 'starbucks',
    name: 'Starbucks',
    unit: 'L3-309',
    floor: 3,
    slotIdx: 8,
    sector: 'Restaurants & Cafes',
    categories: ['Dining'],
    tagline: 'Single-origin espresso, cold brew & bakery classics',
    description: 'Atrium-view flagship café serving Reserve pour-overs, iced lattes, and warm croissants.',
    featuredOffer: 'Complimentary butter croissant before 1 PM (Demo)',
    rating: 4.9,
    accentColor: '#15803D',
    emblemCode: 'SX',
    trending: true,
  },
  {
    id: 'mcdonalds',
    name: "McDonald's",
    unit: 'L3-310',
    floor: 3,
    slotIdx: 9,
    sector: 'Restaurants & Cafes',
    categories: ['Dining'],
    tagline: 'Burgers, McCafe espresso & family value meals',
    description: 'Quick-service Food Court favourite offering crispy burgers, fries, McCafe shakes, and family combos.',
    rating: 4.7,
    accentColor: '#CA8A04',
    emblemCode: 'MC',
  },
  {
    id: 'kfc',
    name: 'KFC',
    unit: 'L3-311',
    floor: 3,
    slotIdx: 10,
    sector: 'Restaurants & Cafes',
    categories: ['Dining'],
    tagline: 'Hot & crispy buckets, Zinger burgers & rice bowls',
    description: 'Crowd-pleasing crispy chicken buckets, spicy Zinger boxes, and quick dining counters.',
    rating: 4.7,
    accentColor: '#DC2626',
    emblemCode: 'KF',
  },
  {
    id: 'dominos',
    name: "Domino's",
    unit: 'L3-312',
    floor: 3,
    slotIdx: 11,
    sector: 'Restaurants & Cafes',
    categories: ['Dining'],
    tagline: 'Hand-tossed sourdough pizzas, garlic bread & lava cakes',
    description: 'Freshly baked pan & thin-crust pizzas served piping hot in the SkyDeck Food Court.',
    rating: 4.7,
    accentColor: '#1D4ED8',
    emblemCode: 'DM',
  },
  {
    id: 'chaayos',
    name: 'Chaayos',
    unit: 'L3-313',
    floor: 3,
    slotIdx: 12,
    sector: 'Restaurants & Cafes',
    categories: ['Dining'],
    tagline: 'Meri Wali Chai, bun maska & freshly baked snacks',
    description: 'Cozy Indian chai café offering customizable kulhad chai, bun omelette, and poha bowls.',
    rating: 4.8,
    accentColor: '#D97706',
    emblemCode: 'CY',
  },
  {
    id: 'timezone-arcade',
    name: 'Timezone Arcade',
    unit: 'L3-314',
    floor: 3,
    slotIdx: 13,
    sector: 'Cinema & Entertainment',
    categories: ['Entertainment'],
    tagline: 'Bowling lanes, VR simulators & family prize arcade',
    description: 'High-energy SkyDeck arcade with bowling lanes, racing rigs, claw machines, and VR quests.',
    featuredOffer: '₹999 Unlimited 60-min Arcade + VR Pass (Demo)',
    rating: 4.8,
    accentColor: '#06B6D4',
    emblemCode: 'TZ',
  },
];

export const MALL_STORES: Store[] = RAW_STORES.map((seed) => {
  const slot = FLOOR_SLOTS[seed.slotIdx];
  return {
    id: seed.id,
    name: seed.name,
    unit: seed.unit,
    floor: seed.floor,
    wing: seed.floor === 3 && slot.wing === 'North Promenade' ? 'Sky Deck' : slot.wing,
    sector: seed.sector,
    categories: seed.categories,
    tagline: seed.tagline,
    description: seed.description,
    hours: seed.floor === 3 ? '10:30 AM – 11:30 PM' : '10:00 AM – 10:00 PM',
    featuredOffer: seed.featuredOffer,
    rating: seed.rating,
    accentColor: seed.accentColor,
    emblemCode: seed.emblemCode,
    trending: seed.trending,
    mapRect: slot.mapRect,
    entryPoint: slot.entryPoint,
  };
});

export const MALL_OFFERS: SmartOffer[] = [
  {
    id: 'offer-nike-drop',
    title: 'Flat 15% Off Nike Launch Sneakers',
    subtitle: 'Valid across Nike performance runners and court classics',
    storeId: 'nike',
    storeName: 'Nike',
    floor: 2,
    sector: 'Footwear & Sports',
    discountLabel: '15% OFF',
    promoCode: 'NIKE15',
    validUntil: 'Demo Offer · Dec 2026',
    terms: 'Applicable on orders above ₹2,999 (Demo offer).',
    minSpend: 2999,
  },
  {
    id: 'offer-croma-audio',
    title: '₹3,000 Upgrade Bonus at Croma',
    subtitle: 'Instant cart savings on ANC headphones & wireless speakers',
    storeId: 'croma',
    storeName: 'Croma',
    floor: 2,
    sector: 'Electronics & Mobile',
    discountLabel: 'SAVE ₹3,000',
    promoCode: 'CROMA3K',
    validUntil: 'Demo Offer · Dec 2026',
    terms: 'Valid on electronics orders above ₹10,000 (Demo offer).',
    minSpend: 10000,
  },
  {
    id: 'offer-lifestyle-fashion',
    title: '₹1,000 Off at Lifestyle Fashion',
    subtitle: 'Refresh your workwear blazers, dresses & leather totes',
    storeId: 'lifestyle',
    storeName: 'Lifestyle',
    floor: 1,
    sector: 'Fashion Outlets',
    discountLabel: '₹1,000 OFF',
    promoCode: 'LIFESTYLE1K',
    validUntil: 'Demo Offer · Dec 2026',
    terms: 'Minimum cart value ₹5,999 (Demo offer).',
    minSpend: 5999,
  },
  {
    id: 'offer-nykaa-glow',
    title: '15% Off Nykaa Skincare & Lip Edit',
    subtitle: 'Savings on Vitamin C serums, ceramide creams & fragrances',
    storeId: 'nykaa',
    storeName: 'Nykaa',
    floor: 3,
    sector: 'Beauty & Fragrance',
    discountLabel: '15% OFF',
    promoCode: 'NYKAA15',
    validUntil: 'Demo Offer · All Week',
    terms: 'Valid on beauty orders above ₹1,999 (Demo offer).',
    minSpend: 1999,
  },
  {
    id: 'offer-titan-watches',
    title: '10% Instant Savings at Titan',
    subtitle: 'Applicable on Titan automatic, Edge slim & dress watches',
    storeId: 'titan',
    storeName: 'Titan',
    floor: 1,
    sector: 'Watches & Jewellery',
    discountLabel: '10% INSTANT',
    promoCode: 'TITAN10',
    validUntil: 'Demo Offer · Jan 2027',
    terms: 'Max savings ₹4,500 on orders above ₹3,000 (Demo offer).',
    minSpend: 3000,
  },
  {
    id: 'offer-miniso-gifts',
    title: '10% Off Miniso Gift & Desk Picks',
    subtitle: 'Curated birthday gifts, ambient lamps & organizers under ₹1,500',
    storeId: 'miniso',
    storeName: 'Miniso',
    floor: 3,
    sector: 'Books, Toys & Gifts',
    discountLabel: '10% OFF',
    promoCode: 'MINISO10',
    validUntil: 'Demo Offer · All Month',
    terms: 'Valid on all lifestyle & gift items (Demo offer).',
  },
  {
    id: 'offer-reliance-digital',
    title: '20% Off Reliance Digital Desk Bundles',
    subtitle: 'Pair mechanical keyboards, USB-C hubs & monitors',
    storeId: 'reliance-digital',
    storeName: 'Reliance Digital',
    floor: 2,
    sector: 'Electronics & Mobile',
    discountLabel: '20% OFF',
    promoCode: 'DESK20',
    validUntil: 'Demo Offer · Dec 2026',
    terms: 'Valid on orders above ₹2,500 (Demo offer).',
    minSpend: 2500,
  },
  {
    id: 'offer-pvr-imax',
    title: '20% Off PVR Cinemas Laser IMAX',
    subtitle: 'Present your MALLORA pass on Tue & Thu evening shows',
    storeId: 'pvr-cinemas',
    storeName: 'PVR Cinemas',
    floor: 3,
    sector: 'Cinema & Entertainment',
    discountLabel: '20% OFF',
    promoCode: 'PVR20',
    validUntil: 'Demo Offer · Tue & Thu',
    terms: 'Up to 4 tickets per demo booking.',
  },
  {
    id: 'offer-smart-bazaar',
    title: '15% Off Reliance Smart Bazaar Basket',
    subtitle: 'Save on cold-pressed oils, estate coffee & pantry staples',
    storeId: 'reliance-smart',
    storeName: 'Reliance Smart Bazaar',
    floor: 3,
    sector: 'Supermarket',
    discountLabel: '15% OFF',
    promoCode: 'SMART15',
    validUntil: 'Demo Offer · Weekends',
    terms: 'Minimum grocery basket ₹1,200 (Demo offer).',
    minSpend: 1200,
  },
  {
    id: 'offer-pantaloons-kids',
    title: '25% Off Pantaloons Kids Combos',
    subtitle: 'Mix & match cotton hoodies, tees and joggers',
    storeId: 'pantaloons',
    storeName: 'Pantaloons',
    floor: 1,
    sector: 'Fashion Outlets',
    discountLabel: '25% OFF',
    promoCode: 'KIDS25',
    validUntil: 'Demo Offer · Dec 2026',
    terms: 'Minimum spend ₹1,800 (Demo offer).',
    minSpend: 1800,
  },
];

export const DINING_VENUES: DiningVenue[] = [
  {
    id: 'dine-mcdonalds',
    storeId: 'mcdonalds',
    brandKey: 'mcdonalds',
    name: "McDonald's",
    type: 'Restaurants',
    filterCategories: ['Restaurants', 'Fast Food'],
    floor: 3,
    wing: 'South Promenade · SkyDeck Food Court',
    unitLabel: 'Unit F3-08 · SkyDeck Food Court',
    cuisineOrExperience: 'Burgers, Crispy Fries & McCafé Beverages',
    priceForTwo: 650,
    priceNote: 'Sample ~₹650 for two',
    rating: 4.7,
    waitTimeMins: 4,
    vegFriendly: true,
    highlights: ['McSpicy Paneer Meal', 'Peri-Peri Fries', 'McFlurry Oreo'],
    menuPreview: [
      { item: 'McSpicy Paneer Burger Meal', category: 'Signature Burger', sampleNote: 'Combo w/ Fries & Drink' },
      { item: 'McVeggie & Peri-Peri Fries', category: 'Classic Value', sampleNote: 'Vegetarian Favourite' },
      { item: 'McCafé Iced Americano', category: 'McCafé Bar', sampleNote: 'Freshly Brewed' },
      { item: 'McFlurry Oreo Crunch', category: 'Desserts', sampleNote: 'Soft Serve Swirl' },
    ],
    description:
      'Family-friendly quick-service counter on the SkyDeck Food Court serving signature burgers, golden fries, wraps, and McCafé espresso drinks.',
    image: GENERATED_IMAGES.diningBurger,
  },
  {
    id: 'dine-kfc',
    storeId: 'kfc',
    brandKey: 'kfc',
    name: 'KFC',
    type: 'Restaurants',
    filterCategories: ['Restaurants', 'Fast Food'],
    floor: 3,
    wing: 'South Promenade · SkyDeck Food Court',
    unitLabel: 'Unit F3-09 · SkyDeck Food Court',
    cuisineOrExperience: 'Crispy Chicken Buckets, Zinger Burgers & Bowls',
    priceForTwo: 780,
    priceNote: 'Sample ~₹780 for two',
    rating: 4.7,
    waitTimeMins: 6,
    vegFriendly: false,
    highlights: ['Hot & Crispy Bucket', 'Classic Zinger Box', 'Smoky Red Rice Bowl'],
    menuPreview: [
      { item: 'Hot & Crispy 8-Piece Bucket', category: 'Sharing Bucket', sampleNote: 'Group Favourite' },
      { item: 'Classic Chicken Zinger Box', category: 'Combo Meal', sampleNote: 'Burger, Wings & Fries' },
      { item: 'Smoky Red Grilled Chicken', category: 'Signature Roast', sampleNote: 'Spice-Glazed' },
      { item: 'Popcorn Chicken & Rice Bowl', category: 'Quick Bowl', sampleNote: 'All-Day Dining' },
    ],
    description:
      'Lively fried-chicken counter in the SkyDeck Food Court offering signature 11-herb buckets, spicy Zinger meals, and quick rice bowls.',
    image: GENERATED_IMAGES.diningChicken,
  },
  {
    id: 'dine-dominos',
    storeId: 'dominos',
    brandKey: 'dominos',
    name: "Domino's",
    type: 'Restaurants',
    filterCategories: ['Restaurants', 'Fast Food'],
    floor: 3,
    wing: 'South Promenade · SkyDeck Food Court',
    unitLabel: 'Unit F3-10 · SkyDeck Food Court',
    cuisineOrExperience: 'Cheese Burst Pizzas, Garlic Bread & Pasta',
    priceForTwo: 850,
    priceNote: 'Sample ~₹850 for two',
    rating: 4.7,
    waitTimeMins: 8,
    vegFriendly: true,
    highlights: ['Farmhouse Cheese Burst', 'Stuffed Garlic Bread', 'Choco Lava Cake'],
    menuPreview: [
      { item: 'Farmhouse Cheese Burst Pizza', category: 'Hand-Tossed', sampleNote: 'Crisp Bell Peppers & Olives' },
      { item: 'Peppy Paneer Pan Pizza', category: 'Indian Twist', sampleNote: 'Spiced Paneer & Paprika' },
      { item: 'Stuffed Cheesy Garlic Bread', category: 'Oven Sides', sampleNote: 'Jalapeño & Corn' },
      { item: 'Warm Choco Lava Cake', category: 'Desserts', sampleNote: 'Molten Dark Chocolate' },
    ],
    description:
      'Hot oven-baked pizzas, stuffed garlic breads, and molten chocolate desserts served fast between shopping runs and cinema showtimes.',
    image: GENERATED_IMAGES.diningPizza,
  },
  {
    id: 'dine-pizza-hut',
    storeId: 'food-court',
    brandKey: 'pizza-hut',
    name: 'Pizza Hut',
    type: 'Restaurants',
    filterCategories: ['Restaurants', 'Fast Food'],
    floor: 3,
    wing: 'SkyDeck Food Court · Central Zone',
    unitLabel: 'Sample Zone FC-04 · SkyDeck Food Court',
    cuisineOrExperience: 'Pan Pizzas, Melts, Pastas & Family Combos',
    priceForTwo: 900,
    priceNote: 'Sample ~₹900 for two',
    rating: 4.6,
    waitTimeMins: 9,
    vegFriendly: true,
    isSampleListing: true,
    highlights: ['Tandoori Paneer Pan Pizza', 'Loaded Cheesy Melts', 'Baked Masala Penne'],
    menuPreview: [
      { item: 'Signature Pan Margherita', category: 'Classic Pan', sampleNote: 'Golden Crispy Crust' },
      { item: 'Tandoori Paneer & Red Paprika', category: 'Desi Feast', sampleNote: 'Vegetarian Choice' },
      { item: 'Cheesy Momo Mia / Melts', category: 'Hot Sides', sampleNote: 'Crispy Folded Crust' },
      { item: 'Oven-Baked Alfredo Pasta', category: 'Italian Sides', sampleNote: 'Garlic Bread Pair' },
    ],
    description:
      'Signature deep-pan pizzas, crispy cheesy melts, and family sharing boxes in the central SkyDeck dining pavilion.',
    image: GENERATED_IMAGES.coverPizzaHut,
  },
  {
    id: 'dine-burger-king',
    storeId: 'food-court',
    brandKey: 'burger-king',
    name: 'Burger King',
    type: 'Restaurants',
    filterCategories: ['Restaurants', 'Fast Food'],
    floor: 3,
    wing: 'SkyDeck Food Court · West Counter',
    unitLabel: 'Sample Zone FC-05 · SkyDeck Food Court',
    cuisineOrExperience: 'Flame-Grilled Whoppers, Crispy Veg & Shakes',
    priceForTwo: 620,
    priceNote: 'Sample ~₹620 for two',
    rating: 4.6,
    waitTimeMins: 5,
    vegFriendly: true,
    isSampleListing: true,
    highlights: ['Crispy Veg Whopper', 'Fiery Chicken Burger', 'Chocolate Thick Shake'],
    menuPreview: [
      { item: 'Veg Whopper Jr. Meal', category: 'Flame-Grilled', sampleNote: 'Signature Sesame Bun' },
      { item: 'Crispy Chicken Royale', category: 'Crispy Classic', sampleNote: 'Lettuce & Mayo' },
      { item: 'Cheesy Loaded King Fries', category: 'Sides', sampleNote: 'Jalapeño Cheese Dip' },
      { item: 'Belgian Chocolate Shake', category: 'Beverages', sampleNote: 'Chilled Thick Shake' },
    ],
    description:
      'Home of the Whopper with flame-grilled patties, crunchy veg burgers, cheesy fries, and chilled thick shakes.',
    image: GENERATED_IMAGES.coverBurgerKing,
  },
  {
    id: 'dine-starbucks',
    storeId: 'starbucks',
    brandKey: 'starbucks',
    name: 'Starbucks',
    type: 'Cafes',
    filterCategories: ['Cafés'],
    floor: 3,
    wing: 'South Promenade · Atrium Terrace',
    unitLabel: 'Unit F3-07 · Atrium Terrace',
    cuisineOrExperience: 'Reserve Espresso, Cold Brew & Artisan Bakery',
    priceForTwo: 950,
    priceNote: 'Sample ~₹950 for two',
    rating: 4.9,
    waitTimeMins: 5,
    vegFriendly: true,
    highlights: ['Single-Origin Pour Over', 'Java Chip Frappuccino', 'Butter Croissant'],
    menuPreview: [
      { item: 'Iced Caramel Macchiato', category: 'Espresso Classics', sampleNote: 'Arabica Roast' },
      { item: 'Java Chip Frappuccino', category: 'Blended Cold', sampleNote: 'Mocha & Choco Chips' },
      { item: 'Vanilla Sweet Cream Cold Brew', category: 'Cold Brew', sampleNote: '20-Hour Steeped' },
      { item: 'French Butter Croissant', category: 'Bakery Case', sampleNote: 'Freshly Warmed' },
    ],
    description:
      'Sunlit specialty coffee house overlooking the central atrium with handcrafted espresso beverages, cold brews, and warm bakery pairings.',
    image: GENERATED_IMAGES.dining,
  },
  {
    id: 'dine-subway',
    storeId: 'food-court',
    brandKey: 'subway',
    name: 'Subway',
    type: 'Restaurants',
    filterCategories: ['Restaurants', 'Fast Food'],
    floor: 3,
    wing: 'SkyDeck Food Court · Fresh Counter',
    unitLabel: 'Sample Zone FC-06 · SkyDeck Food Court',
    cuisineOrExperience: 'Fresh Toasted Subs, Wraps & Garden Salads',
    priceForTwo: 600,
    priceNote: 'Sample ~₹600 for two',
    rating: 4.5,
    waitTimeMins: 4,
    vegFriendly: true,
    isSampleListing: true,
    highlights: ['Paneer Tikka Sub', 'Roasted Chicken Strip', 'Double Choco Cookie'],
    menuPreview: [
      { item: 'Paneer Tikka 6-Inch Sub', category: 'Fresh Subs', sampleNote: 'Multigrain Honey Oat' },
      { item: 'Peri-Peri Chicken Wrap', category: 'Signature Wraps', sampleNote: 'Grilled & Customised' },
      { item: 'Aloo Patty Garden Salad', category: 'Fresh Bowls', sampleNote: 'Crisp Veggies & Mint Mayo' },
      { item: 'Double Chocolate Chip Cookie', category: 'Bakery Sweet', sampleNote: 'Freshly Baked' },
    ],
    description:
      'Made-to-order toasted subs, protein wraps, and customisable garden salads baked on five gourmet artisan breads.',
    image: GENERATED_IMAGES.coverSubway,
  },
  {
    id: 'dine-ccd',
    storeId: 'food-court',
    brandKey: 'ccd',
    name: 'Café Coffee Day',
    type: 'Cafes',
    filterCategories: ['Cafés'],
    floor: 3,
    wing: 'SkyDeck Promenade · East Lounge',
    unitLabel: 'Sample Zone FC-07 · SkyDeck Lounge',
    cuisineOrExperience: 'Indian Estate Espresso, Cold Coffee & Sandwiches',
    priceForTwo: 550,
    priceNote: 'Sample ~₹550 for two',
    rating: 4.6,
    waitTimeMins: 4,
    vegFriendly: true,
    isSampleListing: true,
    highlights: ['Devil’s Own Cold Coffee', 'Classic Cappuccino', 'Tandoori Paneer Sandwich'],
    menuPreview: [
      { item: 'Devil’s Own Iced Coffee', category: 'Signature Cold', sampleNote: 'Whipped Cream & Fudge' },
      { item: 'Chikmagalur Classic Cappuccino', category: 'Hot Espresso', sampleNote: '100% Indian Arabica' },
      { item: 'Smoked Chicken / Paneer Toastie', category: 'Cafe Bites', sampleNote: 'Grilled Ciabatta' },
      { item: 'Sizzling Chocolate Brownie', category: 'Desserts', sampleNote: 'Vanilla Ice Cream' },
    ],
    description:
      'Relaxed mall café lounge pouring Chikmagalur estate espresso, signature Devil’s Own cold coffee, and toasted café bites.',
    image: GENERATED_IMAGES.coverCafeCoffeeDay,
  },
  {
    id: 'dine-haldirams',
    storeId: 'food-court',
    brandKey: 'haldirams',
    name: "Haldiram's",
    type: 'Restaurants',
    filterCategories: ['Restaurants', 'Fast Food'],
    floor: 3,
    wing: 'SkyDeck Food Court · Heritage Pavilion',
    unitLabel: 'Sample Zone FC-08 · SkyDeck Food Court',
    cuisineOrExperience: 'North Indian Thalis, Chaat & Traditional Sweets',
    priceForTwo: 700,
    priceNote: 'Sample ~₹700 for two',
    rating: 4.8,
    waitTimeMins: 6,
    vegFriendly: true,
    isSampleListing: true,
    highlights: ['Raj Kachori Chaat', 'Chole Bhature', 'Kaju Katli & Gulab Jamun'],
    menuPreview: [
      { item: 'Special Royal Raj Kachori', category: 'Street Chaat', sampleNote: '100% Pure Vegetarian' },
      { item: 'Purani Dilli Chole Bhature', category: 'All-Day Meals', sampleNote: 'Served w/ Pickle & Lassi' },
      { item: 'Deluxe North Indian Thali', category: 'Full Platter', sampleNote: 'Dal Makhani, Paneer & Naan' },
      { item: 'Warm Gulab Jamun & Kaju Katli', category: 'Mithai Bar', sampleNote: 'Ghee-Crafted Sweets' },
    ],
    description:
      'Beloved 100% vegetarian Indian dining destination serving crisp street chaat, hot chole bhature, royal thalis, and heritage mithai.',
    image: GENERATED_IMAGES.coverHaldirams,
  },
  {
    id: 'dine-barbeque-nation',
    storeId: 'food-court',
    brandKey: 'barbeque-nation',
    name: 'Barbeque Nation',
    type: 'Restaurants',
    filterCategories: ['Restaurants'],
    floor: 3,
    wing: 'Sky Deck · Fine Dining Terrace',
    unitLabel: 'Sample Zone SD-03 · SkyDeck Terrace',
    cuisineOrExperience: 'Live Table Grill, Kebabs & Grand Buffet',
    priceForTwo: 1850,
    priceNote: 'Sample ~₹1,850 for two',
    rating: 4.8,
    waitTimeMins: 12,
    vegFriendly: true,
    isSampleListing: true,
    highlights: ['Live Coal Table Grill', 'Cajun Spiced Potatoes', 'Kulfi & Gulab Jamun Bar'],
    menuPreview: [
      { item: 'Cajun Spiced Baby Potatoes', category: 'Live Grill Veg', sampleNote: 'Unlimited Starters' },
      { item: 'Angara Chicken & Seekh Kebabs', category: 'Live Grill Non-Veg', sampleNote: 'Smoky Table Skewers' },
      { item: 'Dum Biryani & Curry Buffet', category: 'Main Course', sampleNote: '40+ Buffet Spread' },
      { item: 'Assorted Kulfi & Dessert Bar', category: 'Live Desserts', sampleNote: '6 Flavours' },
    ],
    description:
      'Celebratory dine-in restaurant featuring interactive live table grills, unlimited smoky kebabs, rich Indian buffets, and live kulfi stations.',
    image: GENERATED_IMAGES.diningIndian,
  },
  {
    id: 'dine-chaayos',
    storeId: 'chaayos',
    brandKey: 'chaayos',
    name: 'Chaayos',
    type: 'Cafes',
    filterCategories: ['Cafés'],
    floor: 3,
    wing: 'South Promenade',
    unitLabel: 'Unit F3-11 · South Promenade',
    cuisineOrExperience: 'Meri Wali Chai & Desi Café Snacks',
    priceForTwo: 480,
    priceNote: 'Sample ~₹480 for two',
    rating: 4.8,
    waitTimeMins: 3,
    vegFriendly: true,
    highlights: ['Kulhad Masala Chai', 'Bun Maska', 'Modi Nagar Shikanji'],
    menuPreview: [
      { item: 'Kulhad Adrak Tulsi Chai', category: 'Hot Chai', sampleNote: '12+ Customisations' },
      { item: 'Warm Butter Bun Maska', category: 'Bakery Classic', sampleNote: 'Chai-Time Favourite' },
      { item: 'Keema / Paneer Pav', category: 'Hot Bites', sampleNote: 'Toasted Brioche Pav' },
    ],
    description:
      'Warm tea bar serving 12+ customised Indian chai blends alongside crispy snacks, bun maska, and all-day bites.',
    image: GENERATED_IMAGES.coverChaayos,
  },
  {
    id: 'dine-pvr-cinemas',
    storeId: 'pvr-cinemas',
    brandKey: 'pvr-inox',
    name: 'PVR INOX',
    type: 'Cinemas',
    filterCategories: ['Cinema', 'Entertainment'],
    floor: 3,
    wing: 'Sky Deck · North Cinema Wing',
    unitLabel: 'Unit F3-13 · Sky Deck Multiplex',
    cuisineOrExperience: 'Dual-Laser IMAX, 4DX & Gold Class Recliners',
    priceForTwo: 1400,
    priceNote: 'Sample ~₹700 / seat',
    rating: 4.9,
    waitTimeMins: 0,
    vegFriendly: true,
    highlights: ['4K Dual-Laser IMAX', 'Heated Leather Recliners', 'Gourmet Caramel Popcorn'],
    experienceFormats: ['IMAX Laser', 'INSIGNIA Gold', 'Dolby Atmos', '4DX Motion'],
    menuPreview: [
      { item: 'Large Tub Caramel & Cheese Popcorn', category: 'Cinema Concessions', sampleNote: 'Combo Upgrade' },
      { item: 'Crispy Cheese Nachos w/ Salsa', category: 'Lounge Dining', sampleNote: 'In-Seat Service' },
      { item: 'Artisan Iced Latte & Brownie', category: 'PVR Café', sampleNote: 'Interval Delivery' },
    ],
    description:
      'Six-screen flagship multiplex with 4K Dual-Laser IMAX projection, heated plush recliners, Dolby Atmos acoustics, and in-seat gourmet dining.',
    image: GENERATED_IMAGES.cinemaImax,
    showtimes: ['12:45 PM', '3:50 PM', '7:15 PM', '10:30 PM'],
  },
  {
    id: 'dine-cinepolis',
    storeId: 'pvr-cinemas',
    brandKey: 'cinepolis',
    name: 'Cinépolis',
    type: 'Cinemas',
    filterCategories: ['Cinema', 'Entertainment'],
    floor: 3,
    wing: 'Sky Deck · East Cinema Atrium',
    unitLabel: 'Sample Zone SD-04 · Sky Deck Cinema',
    cuisineOrExperience: 'VIP Luxury Screens, MacroXE & Dolby 7.1',
    priceForTwo: 1300,
    priceNote: 'Sample ~₹650 / seat',
    rating: 4.8,
    waitTimeMins: 0,
    vegFriendly: true,
    isSampleListing: true,
    highlights: ['MacroXE Giant Screen', 'VIP Plush Recliners', 'Coffee Tree Lounge'],
    experienceFormats: ['MacroXE', 'VIP Recliner', '3D Digital', 'Dolby 7.1'],
    menuPreview: [
      { item: 'Zebra Choco-Caramel Popcorn', category: 'Cinépolis Café', sampleNote: 'Signature Treat' },
      { item: 'Peri-Peri Fries & Mojito', category: 'VIP Lounge', sampleNote: 'Served at Seat' },
      { item: 'Coffee Tree Cold Brew', category: 'Café Bar', sampleNote: 'Pre-Show Lounge' },
    ],
    description:
      'Premium international multiplex offering MacroXE wall-to-wall screens, VIP recliner auditoriums, and the Coffee Tree gourmet lounge.',
    image: GENERATED_IMAGES.coverCinepolis,
    showtimes: ['1:30 PM', '4:45 PM', '8:00 PM', '11:00 PM'],
  },
  {
    id: 'dine-timezone',
    storeId: 'timezone-arcade',
    brandKey: 'timezone',
    name: 'Timezone Gaming Zone',
    type: 'Entertainment',
    filterCategories: ['Entertainment'],
    floor: 3,
    wing: 'South Promenade · Play Arena',
    unitLabel: 'Unit F3-12 · South Promenade',
    cuisineOrExperience: 'VR Arenas, Racing Sims & Prize Arcade',
    priceForTwo: 1500,
    priceNote: 'Sample ~₹750 / player card',
    rating: 4.8,
    waitTimeMins: 5,
    vegFriendly: true,
    highlights: ['4-Player VR Co-Op', 'F1 Motion Racing Rigs', 'Claw & Redemption Shop'],
    experienceFormats: ['VR Arena', 'Arcade Sims', 'Bumper Cars', 'Prize Vault'],
    menuPreview: [
      { item: 'Power Card · 60 Min Unlimited Blue Games', category: 'Play Pass', sampleNote: 'Sample Demo Pass' },
      { item: 'VR Motion Quest Session', category: 'Virtual Reality', sampleNote: '2–4 Players' },
      { item: 'Family Arcade & Prize Bundle', category: 'Weekend Deal', sampleNote: 'Bonus Tickets' },
    ],
    description:
      'Vibrant neon gaming hub packed with multiplayer VR simulators, motion racing cockpits, basketball hoops, and an expansive prize shop.',
    image: GENERATED_IMAGES.arcadeZone,
    showtimes: ['Open Walk-In 11 AM – 11 PM'],
  },
  {
    id: 'dine-bowling-alley',
    storeId: 'timezone-arcade',
    brandKey: 'bowling-alley',
    name: 'SkyDeck Strike Bowling Alley',
    type: 'Entertainment',
    filterCategories: ['Entertainment'],
    floor: 3,
    wing: 'Sky Deck · Neon Social Wing',
    unitLabel: 'Sample Zone SD-05 · Sky Deck',
    cuisineOrExperience: '8-Lane Boutique Cosmic Bowling & Mocktail Lounge',
    priceForTwo: 1200,
    priceNote: 'Sample ~₹600 / game',
    rating: 4.8,
    waitTimeMins: 10,
    vegFriendly: true,
    isSampleListing: true,
    highlights: ['Glow-in-Dark Lanes', 'Auto Bumper Kids Mode', 'Trackside Finger Food'],
    experienceFormats: ['8 Cosmic Lanes', 'VIP Party Bay', 'Bumper Lanes'],
    menuPreview: [
      { item: 'Single Game Per Player + Shoe Rental', category: 'Lane Session', sampleNote: 'Sample Rate' },
      { item: 'Cosmic Hour Group Lane (Up to 6)', category: 'Party Booking', sampleNote: 'Private Seating' },
      { item: 'Loaded Nachos & Berry Mocktail', category: 'Lane Side Bites', sampleNote: 'Served to Lane' },
    ],
    description:
      'Boutique cosmic bowling alley featuring 8 glowing lanes, digital scoring, optional kids bumpers, and trackside snack platters.',
    image: GENERATED_IMAGES.coverBowlingAlley,
    showtimes: ['11:30 AM – 11:00 PM (Hourly Slots)'],
  },
  {
    id: 'dine-kids-zone',
    storeId: 'timezone-arcade',
    brandKey: 'kids-zone',
    name: "Fun City Kids' Adventure Zone",
    type: 'Entertainment',
    filterCategories: ['Entertainment'],
    floor: 3,
    wing: 'South Promenade · Family Corner',
    unitLabel: 'Sample Zone F3-14 · Family Corner',
    cuisineOrExperience: 'Soft-Play Castle, Trampolines & Toddler Rides',
    priceForTwo: 900,
    priceNote: 'Sample ~₹450 / child pass',
    rating: 4.9,
    waitTimeMins: 0,
    vegFriendly: true,
    isSampleListing: true,
    highlights: ['3-Level Soft Play Castle', 'Toddler Sensory Park', 'Supervised Drop-In Care'],
    experienceFormats: ['Ages 2–10', 'Soft Play', 'Trampoline Deck', 'Birthday Pods'],
    menuPreview: [
      { item: '90-Minute Soft Play Explorer Pass', category: 'Play Zone', sampleNote: 'Includes Grip Socks' },
      { item: 'Toddler Carousel & Mini Train', category: 'Little Kids', sampleNote: 'Ages 2–5 Safe Zone' },
      { item: 'Parent Lounge Espresso & Muffin', category: 'Parent Deck', sampleNote: 'Clear Sightlines' },
    ],
    description:
      'Bright padded adventure castle with slides, ball pits, mini trampolines, and supervised toddler zones so parents can relax comfortably.',
    image: GENERATED_IMAGES.coverFunCity,
    showtimes: ['10:30 AM – 9:30 PM Daily'],
  },
];

export const SAMPLE_MOVIES: SampleMovie[] = [
  {
    id: 'movie-stellar-odyssey',
    title: 'Stellar Horizon: Beyond Orbit',
    genre: 'Sci-Fi',
    duration: '2h 28m',
    language: 'English · Hindi',
    ratingLabel: 'UA 13+',
    formatLabel: 'IMAX · DOLBY ATMOS · 4K',
    formats: ['IMAX', 'Dolby Atmos', '4K'],
    status: 'now_showing',
    releaseLabel: 'Now Showing (Demo)',
    posterImage: GENERATED_IMAGES.posterStellar,
    director: 'Vikramaditya Nair (Demo)',
    cast: ['Rohan Deshmukh', 'Elena Vance', 'Kabir Sethi', 'Dr. Maya Rao'],
    sampleTicketPrice: 520,
    theatreIds: ['dine-pvr-cinemas', 'dine-cinepolis'],
    sampleShowtimes: ['12:45 PM', '3:50 PM', '7:15 PM', '10:30 PM'],
    cinemaShowtimes: {
      'dine-pvr-cinemas': ['12:45 PM', '3:50 PM', '7:15 PM', '10:30 PM'],
      'dine-cinepolis': ['1:20 PM', '4:35 PM', '8:10 PM'],
    },
    gradient: 'from-indigo-950 via-purple-900 to-fuchsia-900',
    accent: 'linear-gradient(135deg, #f59e0b, #ec4899)',
    synopsis:
      'Original Demo Film: Deep-space salvage commander Arjun Rao boards a drifting orbital sanctuary around Kepler-186f and uncovers Earth’s lost deep-cosmos archive before a solar storm closes the jump window.',
  },
  {
    id: 'movie-monsoon-rhapsody',
    title: 'Monsoon in Indiranagar',
    genre: 'Romance',
    duration: '2h 12m',
    language: 'Hindi · English Sub',
    ratingLabel: 'U',
    formatLabel: 'DOLBY ATMOS · 4K',
    formats: ['Dolby Atmos', '4K'],
    status: 'now_showing',
    releaseLabel: 'Now Showing (Demo)',
    posterImage: GENERATED_IMAGES.posterMonsoon,
    director: 'Ananya Kulkarni (Demo)',
    cast: ['Siddharth Menon', 'Tara Krishnan', 'Devika Bose', 'Kunal Kapoor'],
    sampleTicketPrice: 380,
    theatreIds: ['dine-pvr-cinemas', 'dine-cinepolis'],
    sampleShowtimes: ['1:30 PM', '4:45 PM', '8:00 PM'],
    cinemaShowtimes: {
      'dine-pvr-cinemas': ['1:30 PM', '4:45 PM', '8:00 PM'],
      'dine-cinepolis': ['12:15 PM', '3:30 PM', '6:50 PM', '9:45 PM'],
    },
    gradient: 'from-violet-950 via-fuchsia-900 to-rose-800',
    accent: 'linear-gradient(135deg, #fb7185, #fbbf24)',
    synopsis:
      'Original Demo Film: Across rain-washed Bengaluru boulevards and late-night filter coffee cafés, two indie sound designers collaborate on a stage musical that turns fleeting monsoon evenings into an unforgettable love story.',
  },
  {
    id: 'movie-shadow-protocol',
    title: 'Shadow Protocol: Zero Hour',
    genre: 'Action Thriller',
    duration: '2h 19m',
    language: 'English · Hindi · Tamil',
    ratingLabel: 'UA 16+',
    formatLabel: 'IMAX · 4DX · 4K',
    formats: ['IMAX', '4K', 'Dolby Atmos'],
    status: 'now_showing',
    releaseLabel: 'Now Showing (Demo)',
    posterImage: GENERATED_IMAGES.posterShadow,
    director: 'Marcus Chen (Demo)',
    cast: ['Arjun Malhotra', 'Nadia Sterling', 'Vikram Rathore', 'Kenji Sato'],
    sampleTicketPrice: 490,
    theatreIds: ['dine-pvr-cinemas', 'dine-cinepolis'],
    sampleShowtimes: ['2:15 PM', '5:30 PM', '9:15 PM', '11:00 PM'],
    cinemaShowtimes: {
      'dine-pvr-cinemas': ['2:15 PM', '5:30 PM', '9:15 PM'],
      'dine-cinepolis': ['1:00 PM', '4:15 PM', '7:45 PM', '11:00 PM'],
    },
    gradient: 'from-slate-950 via-blue-950 to-cyan-900',
    accent: 'linear-gradient(135deg, #06b6d4, #6366f1)',
    synopsis:
      'Original Demo Film: When an encrypted blackout threatens Asia’s smart transit grid, an ex-intelligence specialist has 90 rain-drenched minutes across neon skyscrapers to intercept the rogue cipher key.',
  },
  {
    id: 'movie-sky-kingdom',
    title: 'Puffin & The Sky Kingdom',
    genre: 'Animation',
    duration: '1h 44m',
    language: 'English · Hindi',
    ratingLabel: 'U',
    formatLabel: 'REALD 3D · 4K',
    formats: ['4K', 'Dolby Atmos'],
    status: 'now_showing',
    releaseLabel: 'Now Showing (Demo)',
    posterImage: GENERATED_IMAGES.posterPuffin,
    director: 'Meera & Liam Varma (Demo)',
    cast: ['Zoya Akhtar (Voice)', 'Rishi Varma (Voice)', 'Aditi Sharma (Voice)'],
    sampleTicketPrice: 340,
    theatreIds: ['dine-pvr-cinemas', 'dine-cinepolis'],
    sampleShowtimes: ['11:15 AM', '1:45 PM', '4:15 PM'],
    cinemaShowtimes: {
      'dine-pvr-cinemas': ['11:15 AM', '1:45 PM', '4:15 PM'],
      'dine-cinepolis': ['10:45 AM', '1:15 PM', '3:45 PM'],
    },
    gradient: 'from-emerald-950 via-teal-800 to-amber-700',
    accent: 'linear-gradient(135deg, #10b981, #facc15)',
    synopsis:
      'Original Demo Film: A spirited young puffin with brass aviator goggles glides above emerald waterfall islands to rescue the floating Sky Kingdom’s glowing sun lantern before dusk.',
  },
  {
    id: 'movie-neon-raga',
    title: 'Neon Raga: Cyber Symphony',
    genre: 'Musical',
    duration: '2h 06m',
    language: 'Hindi · English',
    ratingLabel: 'UA 13+',
    formatLabel: 'DOLBY ATMOS · 4K',
    formats: ['Dolby Atmos', '4K'],
    status: 'coming_soon',
    releaseLabel: 'Demo Release · Dec 18, 2026',
    posterImage: GENERATED_IMAGES.posterNeonRaga,
    director: 'Rhea Deshpande (Demo)',
    cast: ['Aisha Kapoor', 'Neil Chatterjee', 'Zayn Khan'],
    sampleTicketPrice: 440,
    theatreIds: ['dine-pvr-cinemas', 'dine-cinepolis'],
    sampleShowtimes: ['Coming Soon · Demo Preview'],
    cinemaShowtimes: {
      'dine-pvr-cinemas': ['Advance Demo Alert'],
      'dine-cinepolis': ['Advance Demo Alert'],
    },
    gradient: 'from-fuchsia-950 via-purple-900 to-cyan-900',
    accent: 'linear-gradient(135deg, #ec4899, #06b6d4)',
    synopsis:
      'Original Demo Preview: In 2048 New Delhi, a rebel classical guitarist blends holographic ragas with electronic synth waves to reignite a silent metropolis.',
  },
  {
    id: 'movie-saffron-express',
    title: 'The Saffron Express',
    genre: 'Adventure',
    duration: '2h 15m',
    language: 'English · Hindi',
    ratingLabel: 'UA 13+',
    formatLabel: 'IMAX · 4K',
    formats: ['IMAX', '4K'],
    status: 'coming_soon',
    releaseLabel: 'Demo Release · Jan 09, 2027',
    posterImage: GENERATED_IMAGES.posterSaffron,
    director: 'Kabir Bedi Jr. (Demo)',
    cast: ['Ishaan Verma', 'Clara Montgomery', 'Raghavendra Rao'],
    sampleTicketPrice: 460,
    theatreIds: ['dine-pvr-cinemas', 'dine-cinepolis'],
    sampleShowtimes: ['Coming Soon · Demo Preview'],
    cinemaShowtimes: {
      'dine-pvr-cinemas': ['Advance Demo Alert'],
      'dine-cinepolis': ['Advance Demo Alert'],
    },
    gradient: 'from-amber-950 via-stone-900 to-emerald-950',
    accent: 'linear-gradient(135deg, #f59e0b, #10b981)',
    synopsis:
      'Original Demo Preview: Aboard a vintage steam locomotive crossing misty Himalayan stone viaducts, seven strangers race to decode a century-old royal compass.',
  },
];

export function getStoreCoverImage(storeId: string, sector?: StoreSector): string {
  switch (storeId) {
    case 'mcdonalds':
      return GENERATED_IMAGES.diningBurger;
    case 'kfc':
      return GENERATED_IMAGES.diningChicken;
    case 'dominos':
      return GENERATED_IMAGES.diningPizza;
    case 'starbucks':
      return GENERATED_IMAGES.dining;
    case 'chaayos':
      return GENERATED_IMAGES.coverChaayos;
    case 'pvr-cinemas':
      return GENERATED_IMAGES.cinemaImax;
    case 'timezone-arcade':
      return GENERATED_IMAGES.arcadeZone;
    case 'nykaa':
      return GENERATED_IMAGES.storeBeautyPastel;
    case 'sephora':
      return GENERATED_IMAGES.perfume;
    case 'forest-essentials':
      return GENERATED_IMAGES.skincare;
    case 'croma':
      return GENERATED_IMAGES.headphones;
    case 'reliance-digital':
    case 'samsung-store':
    case 'oneplus-store':
      return GENERATED_IMAGES.smartphones;
    case 'titan':
      return GENERATED_IMAGES.watch;
    case 'tanishq':
    case 'malabar-gold':
    case 'kalyan-jewellers':
      return GENERATED_IMAGES.storeBeautyPastel;
    case 'home-centre':
    case 'reliance-smart':
      return GENERATED_IMAGES.homeKitchen;
    case 'crossword':
      return GENERATED_IMAGES.lifestyleBooks;
    case 'hamleys':
    case 'miniso':
      return GENERATED_IMAGES.storeLifestylePastel;
    case 'shoppers-stop':
    case 'lifestyle':
      return GENERATED_IMAGES.bagsLuggage;
    case 'westside':
    case 'zudio':
    case 'hm':
    case 'aurelia':
    case 'biba':
    case 'allen-solly':
      return GENERATED_IMAGES.storeFashionPastel;
    case 'max-fashion':
    case 'reliance-trends':
    case 'pantaloons':
    case 'manyavar':
      return GENERATED_IMAGES.fashion;
    case 'nike':
    case 'adidas':
    case 'puma':
    case 'skechers':
    case 'bata':
    case 'campus':
    case 'decathlon':
      return GENERATED_IMAGES.sneakers;
    default:
      if (sector === 'Beauty & Fragrance') return GENERATED_IMAGES.storeBeautyPastel;
      if (sector === 'Electronics & Mobile') return GENERATED_IMAGES.smartphones;
      if (sector === 'Footwear & Sports') return GENERATED_IMAGES.sneakers;
      if (sector === 'Home & Kitchen' || sector === 'Supermarket') return GENERATED_IMAGES.homeKitchen;
      if (sector === 'Books, Toys & Gifts') return GENERATED_IMAGES.storeLifestylePastel;
      if (sector === 'Cinema & Entertainment') return GENERATED_IMAGES.cinemaImax;
      if (sector === 'Restaurants & Cafes') return GENERATED_IMAGES.dining;
      return GENERATED_IMAGES.storeFashionPastel;
  }
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
