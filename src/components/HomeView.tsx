import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Tag,
  Copy,
  Check,
  MapPin,
  Store as StoreIcon,
  Gift,
  Compass,
  Shirt,
  Watch,
  Smartphone,
  Headphones,
  Footprints,
  Sofa,
  Utensils,
  BookOpen,
  ShoppingBasket,
  Briefcase,
  Gem,
  Dumbbell,
  Gamepad2,
  Lamp,
} from 'lucide-react';
import {
  MALL_STORES,
  MALL_OFFERS,
  GENERATED_IMAGES,
  ALL_PRODUCT_CATEGORIES,
  ProductCategory,
  FloorNumber,
  formatINR,
} from '../data/mallData';
import { MALL_PRODUCTS, Product } from '../data/productsData';
import { ProductCard } from './ProductCard';

export type AppSection =
  | 'home'
  | 'assistant'
  | 'finder'
  | 'map'
  | 'stores'
  | 'offers'
  | 'itinerary'
  | 'dining'
  | 'gifts'
  | 'lists'
  | 'orders'
  | 'checkout'
  | 'store-portal'
  | 'admin';

interface HomeViewProps {
  wishlistIds: string[];
  compareIds: string[];
  recentlyViewedIds: string[];
  onNavigate: (section: AppSection) => void;
  onSelectCategory: (category: ProductCategory) => void;
  onAskAi: (prompt: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onToggleCompare: (productId: string) => void;
  onLocateStore: (storeId: string, floor: FloorNumber, productId?: string) => void;
  onFilterStoreInFinder: (storeId: string) => void;
}

const PROMO_SLIDES = [
  {
    id: 'slide-ai',
    kicker: 'MALLORA AI CONCIERGE · DEMO CATALOGUE',
    title: 'Your Entire Mall. One Intelligent Destination.',
    subtitle:
      'Ask for multi-item bundles like "birthday gift, sneakers and a watch under ₹5,000" — get live rupee totals and a floor-by-floor route.',
    ctaLabel: 'Ask MALLORA AI',
    action: 'assistant' as AppSection,
    image: GENERATED_IMAGES.heroMall,
    accent: 'from-[#0B1228] via-[#131C3E] to-[#1E1B4B]',
  },
  {
    id: 'slide-tech',
    kicker: 'FLOOR 2 TECH & SNEAKER FEST',
    title: 'Flagship Smartphones, Spatial Audio & Launch Drops',
    subtitle:
      'Save up to ₹5,000 on Samsung & OnePlus 5G phones, ₹3,000 at Croma, and 15% on Nike launch sneakers.',
    ctaLabel: 'Explore Floor 2 Deals',
    action: 'offers' as AppSection,
    image: GENERATED_IMAGES.smartphones,
    accent: 'from-[#0B1228] via-[#0F2744] to-[#083344]',
  },
  {
    id: 'slide-dining',
    kicker: 'FLOOR 3 SKYDECK & PVR CINEMAS',
    title: 'Reserve Espresso, Quick Bites & Dual-Laser IMAX',
    subtitle:
      'Reserve demo tables at Starbucks, McDonald’s, KFC, Domino’s & Chaayos or book PVR Cinemas Laser IMAX recliners.',
    ctaLabel: 'Discover Food & Cinema',
    action: 'dining' as AppSection,
    image: GENERATED_IMAGES.dining,
    accent: 'from-[#0B1228] via-[#1E1B4B] to-[#311042]',
  },
];

function getCategoryIcon(cat: ProductCategory) {
  switch (cat) {
    case "Men's fashion":
    case "Women's fashion":
    case "Kids' fashion":
      return Shirt;
    case 'Sneakers and footwear':
      return Footprints;
    case 'Electronics':
      return Headphones;
    case 'Smartphones and accessories':
      return Smartphone;
    case 'Watches':
      return Watch;
    case 'Jewellery':
      return Gem;
    case 'Beauty and skincare':
    case 'Perfumes':
      return Sparkles;
    case 'Home decor':
      return Lamp;
    case 'Furniture':
      return Sofa;
    case 'Kitchen products':
      return Utensils;
    case 'Sports and fitness':
      return Dumbbell;
    case 'Toys and games':
      return Gamepad2;
    case 'Books and stationery':
      return BookOpen;
    case 'Bags and luggage':
      return Briefcase;
    case 'Gifts and lifestyle':
      return Gift;
    case 'Grocery and daily essentials':
      return ShoppingBasket;
  }
}

export const HomeView: React.FC<HomeViewProps> = ({
  wishlistIds,
  compareIds,
  recentlyViewedIds,
  onNavigate,
  onSelectCategory,
  onAskAi,
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
  onToggleCompare,
  onLocateStore,
  onFilterStoreInFinder,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [showcaseTab, setShowcaseTab] = useState<'bestsellers' | 'new'>('bestsellers');

  const slide = PROMO_SLIDES[slideIdx];
  const trendingProducts = MALL_PRODUCTS.filter((p) => p.trending).slice(0, 8);
  const bestsellers = MALL_PRODUCTS.filter((p) => p.bestseller).slice(0, 8);
  const newArrivals = MALL_PRODUCTS.filter((p) => p.newArrival).slice(0, 8);
  const trendingStores = MALL_STORES.filter((s) => s.trending).slice(0, 8);
  const exclusiveDeals = MALL_OFFERS.slice(0, 4);

  const recentlyViewed = recentlyViewedIds
    .map((id) => MALL_PRODUCTS.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p))
    .slice(0, 4);

  // Personalised Recommendations based on recently viewed or wishlist categories
  const seedIds = [...recentlyViewedIds, ...wishlistIds];
  const seedCategories = new Set(
    seedIds
      .map((id) => MALL_PRODUCTS.find((p) => p.id === id)?.category)
      .filter((c): c is ProductCategory => Boolean(c))
  );
  const recommendedProducts = (
    seedCategories.size > 0
      ? MALL_PRODUCTS.filter((p) => seedCategories.has(p.category) && !seedIds.includes(p.id))
      : MALL_PRODUCTS.filter((p) => p.giftFriendly || p.rating >= 4.9)
  ).slice(0, 4);

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // ignore clipboard restriction
    }
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1500);
  };

  return (
    <div className="space-y-10 pb-14 pt-2">
      {/* 1. Promotional Hero Carousel + Quick AI Actions */}
      <section className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${slide.accent} text-white shadow-lg`}>
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-between p-6 sm:p-9 lg:col-span-7">
            <div>
              <p className="text-xs font-semibold tracking-wide text-cyan-300">{slide.kicker}</p>
              <h1 className="mt-2.5 font-display text-2xl font-bold leading-tight tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                {slide.title}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-200">{slide.subtitle}</p>

              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate(slide.action)}
                  className="flex min-h-[42px] items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2 text-xs font-bold text-slate-950 transition-opacity hover:opacity-95"
                >
                  <Sparkles className="h-4 w-4" />
                  {slide.ctaLabel}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('map')}
                  className="flex min-h-[42px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm hover:bg-white/20"
                >
                  <Compass className="h-4 w-4 text-cyan-300" />
                  3-Floor Mall Map
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('gifts')}
                  className="flex min-h-[42px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm hover:bg-white/20"
                >
                  <Gift className="h-4 w-4 text-violet-300" />
                  Gift Finder
                </button>
              </div>
            </div>

            {/* Quick AI Bundle Prompt Chips + Carousel Controls */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-medium text-cyan-200">Try AI:</span>
                <button
                  type="button"
                  onClick={() => onAskAi('I need a birthday gift, sneakers and a watch under ₹5,000')}
                  className="rounded-lg bg-white/10 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-white/20"
                >
                  Gift + Sneakers + Watch under ₹5,000
                </button>
                <button
                  type="button"
                  onClick={() => onAskAi('Compare top wireless headphones and earbuds under ₹18,000')}
                  className="rounded-lg bg-white/10 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-white/20"
                >
                  Compare Audio Gear
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSlideIdx((i) => (i - 1 + PROMO_SLIDES.length) % PROMO_SLIDES.length)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/20"
                  aria-label="Previous banner"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="font-mono-tabular text-xs text-slate-300">
                  {slideIdx + 1}/{PROMO_SLIDES.length}
                </span>
                <button
                  type="button"
                  onClick={() => setSlideIdx((i) => (i + 1) % PROMO_SLIDES.length)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/20"
                  aria-label="Next banner"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="relative min-h-[220px] lg:col-span-5">
            <img
              src={slide.image}
              alt={slide.title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover lg:absolute lg:inset-0"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B1228]/80 via-transparent to-transparent lg:via-[#0B1228]/15" />
          </div>
        </div>
      </section>

      {/* 2. Shop by Category Strip (19 Categories) */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#0B1228] sm:text-xl">
            Shop 19 Categories Across the Mall
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('finder')}
            className="flex items-center gap-1 text-xs font-semibold text-violet-700 hover:underline"
          >
            All {MALL_PRODUCTS.length} Products <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-2">
          {ALL_PRODUCT_CATEGORIES.map((cat) => {
            const Icon = getCategoryIcon(cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className="flex shrink-0 items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left shadow-xs transition-all hover:border-violet-400 hover:shadow-sm"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-[#0B1228]">
                  <Icon className="h-4 w-4 text-violet-700" />
                </div>
                <span className="text-xs font-semibold text-[#0B1228] whitespace-nowrap">{cat}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Exclusive Mall Deals Bar */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1228] sm:text-xl">
              Exclusive Mall Deals (Demo Offers)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('offers')}
            className="flex items-center gap-1 text-xs font-semibold text-violet-700 hover:underline"
          >
            Offers Centre <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {exclusiveDeals.map((offer) => (
            <div
              key={offer.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-500">
                    {offer.storeName} · Floor {offer.floor}
                  </span>
                  <span className="font-mono-tabular text-xs font-bold text-cyan-700">
                    {offer.discountLabel}
                  </span>
                </div>
                <h3 className="mt-1.5 font-display text-sm font-bold text-[#0B1228]">{offer.title}</h3>
                <p className="mt-1 text-xs text-slate-600">{offer.subtitle}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => handleCopyCode(offer.promoCode)}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono-tabular text-[11px] font-bold text-[#0B1228] hover:border-cyan-500"
                >
                  {copiedCode === offer.promoCode ? (
                    <Check className="h-3 w-3 text-emerald-600" />
                  ) : (
                    <Tag className="h-3 w-3 text-violet-600" />
                  )}
                  {copiedCode === offer.promoCode ? 'Copied' : offer.promoCode}
                </button>
                <button
                  type="button"
                  onClick={() => onLocateStore(offer.storeId, offer.floor)}
                  className="text-xs font-semibold text-violet-700 hover:underline"
                >
                  Map
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Trending Products */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1228] sm:text-xl">
              Trending Across MALLORA
            </h2>
            <p className="text-xs text-slate-500">Popular in-mall picks across fashion, tech, watches & gifting</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('finder')}
            className="flex items-center gap-1 text-xs font-semibold text-violet-700 hover:underline"
          >
            Browse Catalogue <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {trendingProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              isCompared={compareIds.includes(product.id)}
              onSelectProduct={onSelectProduct}
              onAddToCart={onAddToCart}
              onToggleWishlist={onToggleWishlist}
              onToggleCompare={onToggleCompare}
              onLocateStore={onLocateStore}
            />
          ))}
        </div>
      </section>

      {/* 5. Trending Stores Strip */}
      <section className="rounded-2xl border border-slate-200 bg-[#0B1228] p-6 text-white sm:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-cyan-300">42 Stores Across 3 Floors</p>
            <h2 className="mt-0.5 font-display text-xl font-bold text-white">Trending Mall Flagships</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('stores')}
            className="flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            <StoreIcon className="h-3.5 w-3.5 text-cyan-300" />
            Full Store Directory ({MALL_STORES.length})
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {trendingStores.map((store) => (
            <div
              key={store.id}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
            >
              <div className="flex items-start gap-3">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-display text-xs font-bold text-white ring-1 ring-white/20"
                  style={{ backgroundColor: store.accentColor }}
                >
                  {store.emblemCode}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-cyan-300">
                    Floor {store.floor} · {store.unit}
                  </p>
                  <h3 className="truncate font-display text-sm font-bold text-white">{store.name}</h3>
                  <p className="mt-0.5 truncate text-xs text-slate-300">{store.tagline}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3">
                <button
                  type="button"
                  onClick={() => onFilterStoreInFinder(store.id)}
                  className="flex-1 rounded-lg bg-white/10 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
                >
                  Shop Store
                </button>
                <button
                  type="button"
                  onClick={() => onLocateStore(store.id, store.floor)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-cyan-300 hover:bg-white/10"
                  aria-label={`Locate ${store.name} on map`}
                >
                  <MapPin className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Bestsellers & New Arrivals Showcase */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setShowcaseTab('bestsellers')}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                showcaseTab === 'bestsellers'
                  ? 'bg-[#0B1228] text-white'
                  : 'text-slate-600 hover:text-[#0B1228]'
              }`}
            >
              Bestsellers
            </button>
            <button
              type="button"
              onClick={() => setShowcaseTab('new')}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                showcaseTab === 'new'
                  ? 'bg-[#0B1228] text-white'
                  : 'text-slate-600 hover:text-[#0B1228]'
              }`}
            >
              New Arrivals
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('finder')}
            className="flex items-center gap-1 text-xs font-semibold text-violet-700 hover:underline"
          >
            View All <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(showcaseTab === 'bestsellers' ? bestsellers : newArrivals).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              isCompared={compareIds.includes(product.id)}
              onSelectProduct={onSelectProduct}
              onAddToCart={onAddToCart}
              onToggleWishlist={onToggleWishlist}
              onToggleCompare={onToggleCompare}
              onLocateStore={onLocateStore}
            />
          ))}
        </div>
      </section>

      {/* 7. AI Personalised Recommendations & Recently Viewed */}
      <section className="space-y-8">
        <div>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-violet-600" />
              <h2 className="font-display text-lg font-bold text-[#0B1228] sm:text-xl">
                Recommended For You
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('itinerary')}
              className="text-xs font-semibold text-cyan-700 hover:underline"
            >
              Build AI Budget Trip →
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recommendedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                isCompared={compareIds.includes(product.id)}
                onSelectProduct={onSelectProduct}
                onAddToCart={onAddToCart}
                onToggleWishlist={onToggleWishlist}
                onToggleCompare={onToggleCompare}
                onLocateStore={onLocateStore}
              />
            ))}
          </div>
        </div>

        {recentlyViewed.length > 0 && (
          <div>
            <h2 className="mb-4 font-display text-lg font-bold text-[#0B1228] sm:text-xl">
              Recently Viewed
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {recentlyViewed.map((product) => (
                <ProductCard
                  key={`recent-${product.id}`}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  isCompared={compareIds.includes(product.id)}
                  onSelectProduct={onSelectProduct}
                  onAddToCart={onAddToCart}
                  onToggleWishlist={onToggleWishlist}
                  onToggleCompare={onToggleCompare}
                  onLocateStore={onLocateStore}
                />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
