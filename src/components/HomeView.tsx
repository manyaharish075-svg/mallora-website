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
  Film,
  ShoppingBag,
} from 'lucide-react';
import {
  MALL_STORES,
  MALL_OFFERS,
  DINING_VENUES,
  SAMPLE_MOVIES,
  GENERATED_IMAGES,
  ALL_PRODUCT_CATEGORIES,
  ProductCategory,
  FloorNumber,
  getStoreCoverImage,
} from '../data/mallData';
import { MALL_PRODUCTS, Product } from '../data/productsData';
import { ProductCard } from './ProductCard';
import { BrandLogoMark, MoviePosterVisual, VenueVisual } from './BrandMedia';
import { StoreBrandLogo } from './BrandLogo';
import { getPastelScheme } from '../utils/pastelTheme';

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
  onOpenDiningVenue?: (venueId?: string) => void;
  onOpenMovie?: (movieId: string) => void;
}

const PROMO_SLIDES = [
  {
    id: 'slide-ai',
    kicker: 'LUXURY PASTEL MALL EXPERIENCE · 42 BRANDS & 155+ ITEMS',
    title: 'Your Entire Mall. Brighter, Smarter, Colourful.',
    subtitle:
      'Explore sunlit flagship boutiques, ask MALLORA AI for multi-store gift bundles under ₹5,000, and navigate every floor in vibrant clarity.',
    ctaLabel: 'Explore Mall',
    action: 'finder' as AppSection,
    secondaryCta: 'Ask MALLORA AI',
    secondaryAction: 'assistant' as AppSection,
    image: GENERATED_IMAGES.heroPastelMall,
    accent: 'from-[#DDF3FF] via-[#F2EEFF] to-[#FFE0EC]',
  },
  {
    id: 'slide-tech',
    kicker: 'FLOOR 2 TECH, BEAUTY & SNEAKER FEST',
    title: 'Flagship Smartphones, Fragrances & Launch Sneakers',
    subtitle:
      'Save up to ₹5,000 on Samsung & OnePlus 5G phones, ₹3,000 at Croma, and 15% on Nike & Nykaa favourites.',
    ctaLabel: 'Explore Mall',
    action: 'finder' as AppSection,
    secondaryCta: 'Browse Deals',
    secondaryAction: 'offers' as AppSection,
    image: GENERATED_IMAGES.storeBeautyPastel,
    accent: 'from-[#DCD5FF] via-[#DDF3FF] to-[#D7F7E8]',
  },
  {
    id: 'slide-dining',
    kicker: 'FLOOR 3 SKYDECK · FOOD, CINEMA & PLAY',
    title: '11 Dining Favourites, PVR INOX, Cinépolis & Bowling',
    subtitle:
      'Dine at McDonald’s, KFC, Domino’s, Pizza Hut, Burger King, Starbucks, Subway, Café Coffee Day, Haldiram’s & Barbeque Nation — plus cinema and bowling.',
    ctaLabel: 'Explore Mall',
    action: 'dining' as AppSection,
    secondaryCta: 'Food & Cinema',
    secondaryAction: 'dining' as AppSection,
    image: GENERATED_IMAGES.storeFashionPastel,
    accent: 'from-[#FFF0C2] via-[#FFE0EC] to-[#DCD5FF]',
  },
];

interface FeaturedPastelTile {
  id: string;
  label: string;
  subtitle: string;
  bgClass: string;
  borderClass: string;
  iconBgClass: string;
  iconColorClass: string;
  icon: React.ComponentType<{ className?: string }>;
  category?: ProductCategory;
  navigateSection?: AppSection;
}

const FEATURED_CATEGORY_TILES: FeaturedPastelTile[] = [
  {
    id: 'tile-fashion',
    label: 'Fashion',
    subtitle: 'Apparel & Ethnic',
    bgClass: 'bg-[#FFE0EC]',
    borderClass: 'border-[#FFB9D3]',
    iconBgClass: 'bg-white/90',
    iconColorClass: 'text-[#8F1D4E]',
    icon: Shirt,
    category: "Women's fashion",
  },
  {
    id: 'tile-electronics',
    label: 'Electronics',
    subtitle: 'Phones & Audio',
    bgClass: 'bg-[#DDF3FF]',
    borderClass: 'border-[#A9DCFF]',
    iconBgClass: 'bg-white/90',
    iconColorClass: 'text-[#164E8A]',
    icon: Headphones,
    category: 'Electronics',
  },
  {
    id: 'tile-beauty',
    label: 'Beauty',
    subtitle: 'Skincare & Scent',
    bgClass: 'bg-[#DCD5FF]',
    borderClass: 'border-[#C1B5FF]',
    iconBgClass: 'bg-white/90',
    iconColorClass: 'text-[#3B267D]',
    icon: Sparkles,
    category: 'Beauty and skincare',
  },
  {
    id: 'tile-footwear',
    label: 'Footwear',
    subtitle: 'Sneakers & Sports',
    bgClass: 'bg-[#D7F7E8]',
    borderClass: 'border-[#9EE7C6]',
    iconBgClass: 'bg-white/90',
    iconColorClass: 'text-[#0F5D42]',
    icon: Footprints,
    category: 'Sneakers and footwear',
  },
  {
    id: 'tile-home',
    label: 'Home',
    subtitle: 'Decor & Kitchen',
    bgClass: 'bg-[#FFF0C2]',
    borderClass: 'border-[#F7DA82]',
    iconBgClass: 'bg-white/90',
    iconColorClass: 'text-[#7A4B00]',
    icon: Sofa,
    category: 'Home decor',
  },
  {
    id: 'tile-grocery',
    label: 'Grocery',
    subtitle: 'Smart Bazaar',
    bgClass: 'bg-[#EEFCF5]',
    borderClass: 'border-[#A7E9CA]',
    iconBgClass: 'bg-white/90',
    iconColorClass: 'text-[#0F5D42]',
    icon: ShoppingBasket,
    category: 'Grocery and daily essentials',
  },
  {
    id: 'tile-dining',
    label: 'Dining',
    subtitle: '11 Restaurants & Cafés',
    bgClass: 'bg-[#FFBFA8]/70',
    borderClass: 'border-[#FFAD90]',
    iconBgClass: 'bg-white/90',
    iconColorClass: 'text-[#8C2F12]',
    icon: Utensils,
    navigateSection: 'dining',
  },
  {
    id: 'tile-entertainment',
    label: 'Entertainment',
    subtitle: 'Cinema, Bowling & Play',
    bgClass: 'bg-[#B9C9FF]/75',
    borderClass: 'border-[#9CB1FF]',
    iconBgClass: 'bg-white/90',
    iconColorClass: 'text-[#243B70]',
    icon: Film,
    navigateSection: 'dining',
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
  onOpenDiningVenue,
  onOpenMovie,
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
    <div className="space-y-11 pb-14 pt-2">
      {/* 1. Bright Luxury Pastel Hero Section */}
      <section
        className={`relative overflow-hidden rounded-3xl border border-[#B9C9FF]/70 bg-gradient-to-br ${slide.accent} text-[#243B70] shadow-[0_20px_48px_-20px_rgba(36,59,112,0.22)]`}
      >
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-between p-6 sm:p-9 lg:col-span-7">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B9C9FF] bg-white/90 px-3.5 py-1 text-[11px] font-bold tracking-wide text-[#4F46E5] shadow-2xs">
                <Sparkles className="h-3.5 w-3.5 text-[#EC4899]" />
                {slide.kicker}
              </span>
              <h1 className="mt-3.5 font-display text-3xl font-extrabold leading-tight tracking-tight text-[#243B70] sm:text-4xl lg:text-[42px] [text-wrap:balance]">
                {slide.title}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#243B70]/80 sm:text-[15px]">
                {slide.subtitle}
              </p>

              {/* Primary Explore Mall CTA + Key Tools */}
              <div className="mt-6 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate(slide.action)}
                  className="flex min-h-[44px] items-center gap-2 rounded-2xl bg-gradient-to-r from-[#3B82F6] via-[#6366F1] to-[#EC4899] px-6 py-2.5 text-sm font-extrabold text-white shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg whitespace-nowrap"
                >
                  <ShoppingBag className="h-4 w-4 text-[#FFF0C2]" />
                  {slide.ctaLabel}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(slide.secondaryAction)}
                  className="flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#C6BAFF] bg-white/95 px-4 py-2 text-xs font-bold text-[#243B70] shadow-xs transition-colors hover:bg-[#DCD5FF]/50 whitespace-nowrap"
                >
                  <Sparkles className="h-4 w-4 text-[#6366F1]" />
                  {slide.secondaryCta}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('map')}
                  className="flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#A9DCFF] bg-[#DDF3FF]/85 px-4 py-2 text-xs font-bold text-[#243B70] transition-colors hover:bg-[#DDF3FF] whitespace-nowrap"
                >
                  <Compass className="h-4 w-4 text-[#0284C7]" />
                  3-Floor Mall Map
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('gifts')}
                  className="flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#FFC0D8] bg-[#FFE0EC]/85 px-4 py-2 text-xs font-bold text-[#243B70] transition-colors hover:bg-[#FFE0EC] whitespace-nowrap"
                >
                  <Gift className="h-4 w-4 text-[#DB2777]" />
                  Gift Finder
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('dining')}
                  className="flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#F7DA82] bg-[#FFF0C2]/85 px-4 py-2 text-xs font-bold text-[#243B70] transition-colors hover:bg-[#FFF0C2] whitespace-nowrap"
                >
                  <Utensils className="h-4 w-4 text-[#B45309]" />
                  Food &amp; Cinema
                </button>
              </div>
            </div>

            {/* Quick AI Prompt Chips + Carousel Controls */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#243B70]/10 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-[#3B267D]">Try MALLORA AI:</span>
                <button
                  type="button"
                  onClick={() => onAskAi('I need a birthday gift, sneakers and a watch under ₹5,000')}
                  className="rounded-xl border border-white/80 bg-white/85 px-3 py-1.5 text-[11px] font-semibold text-[#243B70] shadow-2xs hover:bg-white"
                >
                  Gift + Sneakers + Watch under ₹5,000
                </button>
                <button
                  type="button"
                  onClick={() => onAskAi('Compare top wireless headphones and earbuds under ₹18,000')}
                  className="rounded-xl border border-white/80 bg-white/85 px-3 py-1.5 text-[11px] font-semibold text-[#243B70] shadow-2xs hover:bg-white"
                >
                  Compare Audio Gear
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSlideIdx((i) => (i - 1 + PROMO_SLIDES.length) % PROMO_SLIDES.length)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#B9C9FF] bg-white/90 text-[#243B70] shadow-2xs hover:bg-white"
                  aria-label="Previous banner"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="font-mono-tabular text-xs font-bold text-[#243B70]">
                  {slideIdx + 1}/{PROMO_SLIDES.length}
                </span>
                <button
                  type="button"
                  onClick={() => setSlideIdx((i) => (i + 1) % PROMO_SLIDES.length)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#B9C9FF] bg-white/90 text-[#243B70] shadow-2xs hover:bg-white"
                  aria-label="Next banner"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="relative min-h-[250px] overflow-hidden lg:col-span-5">
            <img
              src={slide.image}
              alt={slide.title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover lg:absolute lg:inset-0"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#F2EEFF]/65 via-transparent to-transparent lg:via-transparent" />
          </div>
        </div>
      </section>

      {/* 2. Luxury Pastel Category Tiles + Full 19-Category Strip */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#243B70] sm:text-xl">
              Explore Mall Categories
            </h2>
            <p className="text-xs text-[#243B70]/70">
              Jump directly to Fashion, Electronics, Beauty, Footwear, Home, Grocery, Dining &amp; Entertainment
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('finder')}
            className="flex items-center gap-1 rounded-xl border border-[#B9C9FF] bg-[#EEF2FF] px-3 py-1.5 text-xs font-bold text-[#243B70] hover:bg-[#DDF3FF]"
          >
            All {MALL_PRODUCTS.length} Products <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* 8 Prominent Pastel Category Tiles */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {FEATURED_CATEGORY_TILES.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={() => {
                  if (tile.navigateSection) {
                    onNavigate(tile.navigateSection);
                  } else if (tile.category) {
                    onSelectCategory(tile.category);
                  }
                }}
                className={`group flex flex-col items-start justify-between rounded-2xl border p-3.5 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${tile.bgClass} ${tile.borderClass}`}
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-2xs transition-transform group-hover:scale-105 ${tile.iconBgClass}`}
                >
                  <Icon className={`h-5 w-5 ${tile.iconColorClass}`} />
                </div>
                <div className="mt-3">
                  <p className="font-display text-sm font-extrabold text-[#243B70]">{tile.label}</p>
                  <p className="text-[10px] font-semibold text-[#243B70]/70">{tile.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Quick 19-Category Scroll Strip */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 pt-1">
          {ALL_PRODUCT_CATEGORIES.map((cat, idx) => {
            const Icon = getCategoryIcon(cat);
            const scheme = getPastelScheme(idx);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className={`flex shrink-0 items-center gap-2 rounded-xl border bg-white px-3 py-2 text-left shadow-2xs transition-all hover:-translate-y-0.5 ${scheme.border} ${scheme.hoverBorder}`}
              >
                <div className={`flex h-7 w-7 items-center justify-center rounded-lg ${scheme.iconBg}`}>
                  <Icon className={`h-3.5 w-3.5 ${scheme.badgeText}`} />
                </div>
                <span className="text-xs font-semibold text-[#243B70] whitespace-nowrap">{cat}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Exclusive Mall Deals Bar */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#243B70] sm:text-xl">
              Exclusive Mall Deals (Demo Offers)
            </h2>
            <p className="text-xs text-[#243B70]/70">Tap any promo code to copy and apply in your cart</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('offers')}
            className="flex items-center gap-1 rounded-xl border border-[#FFC0D8] bg-[#FFF2F7] px-3 py-1.5 text-xs font-bold text-[#8F1D4E] hover:bg-[#FFE0EC]"
          >
            Offers Centre <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {exclusiveDeals.map((offer, idx) => {
            const scheme = getPastelScheme(idx);
            return (
              <div
                key={offer.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-4 transition-all hover:-translate-y-0.5 ${scheme.border} ${scheme.shadow}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2.5">
                    <StoreBrandLogo
                      storeId={offer.storeId}
                      name={offer.storeName}
                      size="sm"
                    />
                    <div className="text-right">
                      <span
                        className={`inline-block rounded-lg px-2 py-0.5 font-mono-tabular text-[11px] font-extrabold ${scheme.badgeBg} ${scheme.badgeText}`}
                      >
                        {offer.discountLabel}
                      </span>
                      <p className="mt-0.5 text-[11px] font-medium text-[#243B70]/65">
                        {offer.storeName} · Floor {offer.floor}
                      </p>
                    </div>
                  </div>
                  <h3 className="mt-3 font-display text-sm font-bold text-[#243B70]">{offer.title}</h3>
                  <p className="mt-1 text-xs text-[#243B70]/75">{offer.subtitle}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#F0F4FF] pt-3">
                  <button
                    type="button"
                    onClick={() => handleCopyCode(offer.promoCode)}
                    className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono-tabular text-[11px] font-bold text-[#243B70] transition-colors ${scheme.border} ${scheme.tint}`}
                  >
                    {copiedCode === offer.promoCode ? (
                      <Check className="h-3 w-3 text-[#0F5D42]" />
                    ) : (
                      <Tag className="h-3 w-3 text-[#4F46E5]" />
                    )}
                    {copiedCode === offer.promoCode ? 'Copied' : offer.promoCode}
                  </button>
                  <button
                    type="button"
                    onClick={() => onLocateStore(offer.storeId, offer.floor)}
                    className="text-xs font-bold text-[#4F46E5] hover:underline"
                  >
                    Map →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Trending Products */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#243B70] sm:text-xl">
              Trending Across MALLORA
            </h2>
            <p className="text-xs text-[#243B70]/70">Popular in-mall picks across fashion, tech, watches &amp; gifting</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('finder')}
            className="flex items-center gap-1 rounded-xl border border-[#B6E2FC] bg-[#F0F9FF] px-3 py-1.5 text-xs font-bold text-[#164E8A] hover:bg-[#DDF3FF]"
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

      {/* 5. Trending Mall Flagships (Large Cover Photos + Pastel Cards) */}
      <section className="rounded-3xl border border-[#B9C9FF]/70 bg-gradient-to-br from-[#F0F9FF] via-[#F4F0FF] to-[#FFF2F7] p-5 shadow-sm sm:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-block rounded-full bg-white/90 px-3 py-0.5 text-[11px] font-bold text-[#4F46E5] border border-[#C6BAFF]">
              42 Stores Across 3 Floors
            </span>
            <h2 className="mt-1.5 font-display text-xl font-extrabold text-[#243B70] sm:text-2xl">
              Trending Mall Flagships
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('stores')}
            className="flex items-center gap-1.5 rounded-2xl bg-[#243B70] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#1B2D58]"
          >
            <StoreIcon className="h-3.5 w-3.5 text-[#DDF3FF]" />
            Full Store Directory ({MALL_STORES.length})
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {trendingStores.map((store, idx) => {
            const scheme = getPastelScheme(idx);
            const coverImage = getStoreCoverImage(store.id, store.sector);
            return (
              <article
                key={store.id}
                className={`group flex flex-col justify-between overflow-hidden rounded-2xl border bg-white transition-all duration-300 hover:-translate-y-1 ${scheme.border} ${scheme.shadow}`}
              >
                <div>
                  <div className="relative aspect-video w-full overflow-hidden border-b border-[#EEF2FF]">
                    <img
                      src={coverImage}
                      alt={store.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent" />
                    <span
                      className={`absolute left-2.5 top-2.5 rounded-lg border border-white/80 px-2 py-0.5 font-mono-tabular text-[10px] font-bold shadow-2xs ${scheme.badgeBg} ${scheme.badgeText}`}
                    >
                      Floor {store.floor} · {store.unit}
                    </span>
                    <span className="absolute right-2.5 top-2.5 rounded-lg bg-white/95 px-2 py-0.5 font-mono-tabular text-[10px] font-bold text-[#243B70] shadow-2xs">
                      ★ {store.rating.toFixed(1)}
                    </span>
                  </div>

                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <StoreBrandLogo
                        storeId={store.id}
                        name={store.name}
                        accentColor={store.accentColor}
                        size="md"
                      />
                    </div>
                    <p className={`mt-2.5 inline-block rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${scheme.badgeBg} ${scheme.badgeText}`}>
                      {store.sector}
                    </p>
                    <h3 className="mt-1 truncate font-display text-sm font-extrabold text-[#243B70]">
                      {store.name}
                    </h3>
                    <p className="mt-0.5 line-clamp-2 text-xs text-[#243B70]/75">{store.tagline}</p>
                    {store.featuredOffer && (
                      <p className={`mt-2 line-clamp-1 rounded-lg px-2 py-1 text-[10px] font-bold ${scheme.tint} ${scheme.badgeText}`}>
                        {store.featuredOffer}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t border-[#F0F4FF] px-4 pb-4 pt-3">
                  <button
                    type="button"
                    onClick={() => onFilterStoreInFinder(store.id)}
                    className="flex-1 rounded-xl bg-[#243B70] py-2 text-xs font-bold text-white transition-colors hover:bg-[#1B2D58]"
                  >
                    Shop Store
                  </button>
                  <button
                    type="button"
                    onClick={() => onLocateStore(store.id, store.floor)}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border text-[#243B70] transition-colors ${scheme.border} ${scheme.tint}`}
                    aria-label={`Locate ${store.name} on map`}
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#3B82F6]" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 5B. Warm Peach, Yellow & Blush Food Dining + Luminous Lavender/Sky Cinema */}
      <section className="space-y-6 rounded-3xl border border-[#FFCBB8] bg-gradient-to-br from-[#FFF9E6] via-[#FFF2EC] to-[#FFF2F7] p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#FFD6C6] pb-4">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#FFAD90] bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#8C2F12]">
              <Utensils className="h-3.5 w-3.5 text-[#EA580C]" /> Floor 3 SkyDeck · Food, Dining &amp; Cinema
            </p>
            <h2 className="mt-2 font-display text-xl font-extrabold text-[#243B70] sm:text-2xl">
              Food, Dining, Cinema &amp; Entertainment
            </h2>
            <p className="mt-1 text-xs text-[#243B70]/80 sm:text-sm">
              11 restaurants &amp; cafés plus PVR INOX, Cinépolis, Timezone Arcade, Strike Bowling &amp; Kids’ Adventure Zone.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('dining')}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#F97316] via-[#EC4899] to-[#8B5CF6] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95"
          >
            Explore All Food &amp; Cinema <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Food & Dining 11 Brands Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {DINING_VENUES.filter((v) => v.type === 'Restaurants' || v.type === 'Cafes').map((venue, idx) => {
            const warmTint = idx % 3 === 0 ? 'border-[#FFAD90] bg-[#FFF2EC]' : idx % 3 === 1 ? 'border-[#F7DA82] bg-[#FFF9E6]' : 'border-[#FFC0D8] bg-[#FFF2F7]';
            const warmBadge = idx % 3 === 0 ? 'bg-[#FFE2D6] text-[#8C2F12]' : idx % 3 === 1 ? 'bg-[#FFF0C2] text-[#7A4B00]' : 'bg-[#FFE0EC] text-[#8F1D4E]';
            return (
              <article
                key={venue.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#FFCBB8] bg-white shadow-[0_10px_28px_-12px_rgba(249,115,22,0.22)] transition-all hover:-translate-y-1 hover:shadow-lg"
              >
                <div className={`flex items-center justify-between gap-2 border-b px-3.5 py-2.5 ${warmTint}`}>
                  <BrandLogoMark brandKey={venue.brandKey} size="sm" />
                  <div className="text-right font-mono-tabular text-[10px]">
                    <span className="font-bold text-[#243B70]">★ {venue.rating.toFixed(1)}</span>
                    <p className={`mt-0.5 rounded px-1.5 py-0.5 font-bold ${warmBadge}`}>
                      Floor {venue.floor}
                    </p>
                  </div>
                </div>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => (onOpenDiningVenue ? onOpenDiningVenue(venue.id) : onNavigate('dining'))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (onOpenDiningVenue) onOpenDiningVenue(venue.id);
                      else onNavigate('dining');
                    }
                  }}
                  className="relative cursor-pointer overflow-hidden"
                >
                  <VenueVisual
                    image={venue.image}
                    brandKey={venue.brandKey}
                    title={venue.name}
                    className="aspect-video w-full"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#243B70]/75 via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 left-3 right-3 text-white">
                    <h3 className="truncate font-display text-sm font-extrabold">{venue.name}</h3>
                    <p className="truncate text-[11px] font-medium text-[#FFF0C2]">{venue.cuisineOrExperience}</p>
                  </div>
                </div>
                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <div>
                    <p className="truncate text-[11px] font-bold text-[#8C2F12]">{venue.unitLabel}</p>
                    <p className="mt-1 line-clamp-2 text-[11px] text-[#243B70]/75">{venue.description}</p>
                    <p className="mt-2 inline-block rounded-lg bg-[#FFF9E6] px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-[#7A4B00]">
                      {venue.priceNote}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => (onOpenDiningVenue ? onOpenDiningVenue(venue.id) : onNavigate('dining'))}
                      className="flex-1 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EC4899] py-2 text-[11px] font-bold text-white transition-opacity hover:opacity-95"
                    >
                      View Details
                    </button>
                    <button
                      type="button"
                      onClick={() => onLocateStore(venue.storeId, venue.floor)}
                      className="rounded-xl border border-[#FFCBB8] bg-[#FFF2EC] px-2.5 py-2 text-[11px] font-bold text-[#8C2F12] hover:bg-[#FFE2D6]"
                      aria-label={`Locate ${venue.name} on map`}
                    >
                      Map
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Luminous Lavender, Sky & Periwinkle Cinema & Entertainment Showcase */}
        <div className="rounded-3xl border border-[#C6BAFF] bg-gradient-to-br from-[#F2EEFF] via-[#EBF7FF] to-[#FFF0F6] p-5 text-[#243B70] shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#3B267D] border border-[#C6BAFF]">
                Cinema &amp; Play Arenas · Sample Schedules
              </p>
              <h3 className="mt-1.5 font-display text-lg font-extrabold text-[#243B70] sm:text-xl">
                PVR INOX, Cinépolis, Gaming, Bowling &amp; Kids’ Zone
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('dining')}
              className="rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#EC4899] px-4 py-2 text-xs font-bold text-white shadow-xs transition-opacity hover:opacity-95"
            >
              Showtimes &amp; Tickets →
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            {DINING_VENUES.filter((v) => v.type === 'Cinemas' || v.type === 'Entertainment').map((venue, idx) => {
              const scheme = getPastelScheme(idx + 1);
              return (
                <button
                  key={venue.id}
                  type="button"
                  onClick={() => (onOpenDiningVenue ? onOpenDiningVenue(venue.id) : onNavigate('dining'))}
                  className={`group flex flex-col overflow-hidden rounded-2xl border bg-white text-left transition-all hover:-translate-y-0.5 ${scheme.border} ${scheme.shadow}`}
                >
                  <div className={`flex w-full items-center justify-between gap-2 border-b px-3 py-2 ${scheme.tint} ${scheme.border}`}>
                    <BrandLogoMark brandKey={venue.brandKey} size="sm" />
                    <span className="font-mono-tabular text-[10px] font-bold text-[#243B70]">
                      F{venue.floor} · ★ {venue.rating.toFixed(1)}
                    </span>
                  </div>
                  <div className="relative w-full overflow-hidden">
                    <VenueVisual
                      image={venue.image}
                      brandKey={venue.brandKey}
                      title={venue.name}
                      className="aspect-video w-full"
                    />
                  </div>
                  <div className="p-3">
                    <h4 className="truncate font-display text-sm font-extrabold text-[#243B70]">{venue.name}</h4>
                    <p className="mt-0.5 line-clamp-1 text-[11px] font-medium text-[#243B70]/75">
                      {venue.cuisineOrExperience}
                    </p>
                    <p className={`mt-1.5 inline-block rounded px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold ${scheme.badgeBg} ${scheme.badgeText}`}>
                      {venue.unitLabel}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 border-t border-[#C6BAFF]/60 pt-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#3B267D]">
                Now Showing · Demo Poster Lineup (Original Demo Films)
              </p>
              <span className="text-[11px] font-medium text-[#243B70]/75">
                Click any movie poster for details, formats &amp; interactive demo seat selection
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {SAMPLE_MOVIES.filter((m) => m.status === 'now_showing').map((movie, idx) => {
                const scheme = getPastelScheme(idx);
                return (
                  <button
                    key={movie.id}
                    type="button"
                    onClick={() => (onOpenMovie ? onOpenMovie(movie.id) : onNavigate('dining'))}
                    className={`group flex flex-col overflow-hidden rounded-2xl border bg-white p-2.5 text-left transition-all duration-300 hover:-translate-y-1 ${scheme.border} ${scheme.shadow}`}
                  >
                    <MoviePosterVisual
                      posterImage={movie.posterImage}
                      title={movie.title}
                      genre={movie.genre}
                      gradient={movie.gradient}
                      accent={movie.accent}
                      formatLabel={movie.formatLabel}
                      ratingLabel={movie.ratingLabel}
                      status={movie.status}
                    />
                    <div className="mt-2.5 flex flex-1 flex-col justify-between space-y-1.5 px-0.5">
                      <div>
                        <p className="line-clamp-1 font-display text-xs font-extrabold text-[#243B70] group-hover:text-[#4F46E5]">
                          {movie.title}
                        </p>
                        <p className="mt-0.5 truncate text-[10px] font-medium text-[#243B70]/70">
                          {movie.genre} · {movie.duration} · {movie.language}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {movie.formats.slice(0, 2).map((fmt) => (
                          <span
                            key={fmt}
                            className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold ${scheme.badgeBg} ${scheme.badgeText}`}
                          >
                            {fmt}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center justify-between pt-1 font-mono-tabular text-[10px]">
                        <span className="rounded bg-[#D7F7E8] px-1.5 py-0.5 font-bold text-[#0F5D42]">
                          Demo: {movie.sampleShowtimes[0]}
                        </span>
                        <span className="font-bold text-[#4F46E5]">Book Tickets →</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Bestsellers & New Arrivals Showcase */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 rounded-2xl border border-[#C6BAFF] bg-[#F3F0FF] p-1">
            <button
              type="button"
              onClick={() => setShowcaseTab('bestsellers')}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                showcaseTab === 'bestsellers'
                  ? 'bg-[#243B70] text-white shadow-xs'
                  : 'text-[#243B70]/75 hover:bg-white hover:text-[#243B70]'
              }`}
            >
              Bestsellers
            </button>
            <button
              type="button"
              onClick={() => setShowcaseTab('new')}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                showcaseTab === 'new'
                  ? 'bg-[#243B70] text-white shadow-xs'
                  : 'text-[#243B70]/75 hover:bg-white hover:text-[#243B70]'
              }`}
            >
              New Arrivals
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('finder')}
            className="flex items-center gap-1 text-xs font-bold text-[#4F46E5] hover:underline"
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
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#DCD5FF]">
                <Sparkles className="h-4 w-4 text-[#3B267D]" />
              </div>
              <h2 className="font-display text-lg font-extrabold text-[#243B70] sm:text-xl">
                Recommended For You
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('itinerary')}
              className="rounded-xl border border-[#A7E9CA] bg-[#EEFCF5] px-3 py-1.5 text-xs font-bold text-[#0F5D42] hover:bg-[#D7F7E8]"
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
            <h2 className="mb-4 font-display text-lg font-extrabold text-[#243B70] sm:text-xl">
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
