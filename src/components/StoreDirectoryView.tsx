import React, { useState, useMemo } from 'react';
import { Search, MapPin, ShoppingBag, Star, Sparkles } from 'lucide-react';
import { MALL_STORES, StoreSector, FloorNumber, getStoreCoverImage } from '../data/mallData';
import { MALL_PRODUCTS } from '../data/productsData';
import { StoreBrandLogo } from './BrandLogo';
import { getPastelScheme } from '../utils/pastelTheme';

interface StoreDirectoryViewProps {
  onLocateStore: (storeId: string, floor: FloorNumber) => void;
  onFilterStoreInFinder: (storeId: string) => void;
}

const SECTORS: ('All' | StoreSector)[] = [
  'All',
  'Fashion Outlets',
  'Electronics & Mobile',
  'Footwear & Sports',
  'Beauty & Fragrance',
  'Watches & Jewellery',
  'Home & Kitchen',
  'Books, Toys & Gifts',
  'Supermarket',
  'Restaurants & Cafes',
  'Cinema & Entertainment',
];

export const StoreDirectoryView: React.FC<StoreDirectoryViewProps> = ({
  onLocateStore,
  onFilterStoreInFinder,
}) => {
  const [search, setSearch] = useState('');
  const [selectedSector, setSelectedSector] = useState<'All' | StoreSector>('All');
  const [floorFilter, setFloorFilter] = useState<'all' | FloorNumber>('all');

  const filteredStores = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MALL_STORES.filter((store) => {
      if (selectedSector !== 'All' && store.sector !== selectedSector) return false;
      if (floorFilter !== 'all' && store.floor !== floorFilter) return false;
      if (q) {
        const hay = `${store.name} ${store.sector} ${store.tagline} ${store.unit} ${store.id} ${store.categories.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, selectedSector, floorFilter]);

  return (
    <div className="space-y-6 pb-16 pt-2">
      {/* Bright Pastel Header Banner */}
      <div className="rounded-3xl border border-[#B9C9FF]/70 bg-gradient-to-r from-[#DDF3FF] via-[#F3F0FF] to-[#FFE0EC] p-6 shadow-sm sm:p-7">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[#3B267D] border border-[#C6BAFF]">
          42 Stores Across 3 Floors · Official Brand Showcase
        </p>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#243B70] sm:text-3xl">
          MALLORA Store Directory
        </h1>
        <p className="mt-1 text-sm text-[#243B70]/80">
          Browse all 42 fashion outlets, electronics flagships, beauty boutiques, supermarkets, dining, and cinemas.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="space-y-3 rounded-2xl border border-[#B9C9FF]/70 bg-white p-4 shadow-[0_10px_28px_-14px_rgba(36,59,112,0.16)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4F6BFF]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search stores by name, unit (e.g. F2-205), or category..."
              className="h-11 w-full rounded-xl border border-[#B9C9FF] bg-[#F5F9FF] pl-10 pr-4 text-sm text-[#243B70] placeholder:text-[#243B70]/45 focus:border-[#6366F1] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1 rounded-xl border border-[#C6BAFF] bg-[#F3F0FF]/70 p-1">
            {(['all', 1, 2, 3] as const).map((fl) => (
              <button
                key={String(fl)}
                type="button"
                onClick={() => setFloorFilter(fl)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                  floorFilter === fl
                    ? 'bg-[#243B70] text-white shadow-2xs'
                    : 'text-[#243B70]/75 hover:bg-white hover:text-[#243B70]'
                }`}
              >
                {fl === 'all' ? 'All Floors' : `Floor ${fl}`}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 border-t border-[#EEF2FF] pt-3">
          {SECTORS.map((sec, idx) => {
            const scheme = getPastelScheme(idx);
            const active = selectedSector === sec;
            return (
              <button
                key={sec}
                type="button"
                onClick={() => setSelectedSector(sec)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-r from-[#3B82F6] to-[#6366F1] text-white shadow-xs'
                    : `${scheme.tint} text-[#243B70] border ${scheme.border} hover:opacity-90`
                }`}
              >
                {sec}
              </button>
            );
          })}
        </div>
      </div>

      {/* Store Grid (42 Stores with Large Cover Photos, Logos & Pastel Shadows) */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filteredStores.map((store, index) => {
          const itemCount = MALL_PRODUCTS.filter((p) => p.storeId === store.id).length;
          const scheme = getPastelScheme(index);
          const coverImage = getStoreCoverImage(store.id, store.sector);

          return (
            <article
              key={store.id}
              className={`group flex flex-col justify-between overflow-hidden rounded-3xl border bg-white transition-all duration-300 hover:-translate-y-1 ${scheme.border} ${scheme.hoverBorder} ${scheme.shadow}`}
            >
              <div>
                {/* Large Realistic Store Cover Photo */}
                <div className="relative aspect-video w-full overflow-hidden border-b border-[#EEF2FF]">
                  <img
                    src={coverImage}
                    alt={`${store.name} showcase`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white via-transparent to-[#243B70]/15" />

                  <div className="absolute left-3 top-3 flex items-center gap-1.5">
                    <span
                      className={`rounded-xl border border-white/80 px-2.5 py-1 font-mono-tabular text-[11px] font-bold shadow-sm ${scheme.badgeBg} ${scheme.badgeText}`}
                    >
                      Floor {store.floor} · {store.unit}
                    </span>
                  </div>

                  <div className="absolute right-3 top-3">
                    <span className="inline-flex items-center gap-1 rounded-xl bg-white/95 px-2.5 py-1 font-mono-tabular text-xs font-bold text-[#243B70] shadow-sm">
                      <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                      {store.rating.toFixed(1)}
                    </span>
                  </div>
                </div>

                {/* Brand Logo + Identity Block */}
                <div className="px-5 pt-4">
                  <div className={`flex items-center justify-between gap-3 rounded-2xl border p-3 ${scheme.tint} ${scheme.border}`}>
                    <StoreBrandLogo
                      storeId={store.id}
                      name={store.name}
                      accentColor={store.accentColor}
                      size="lg"
                    />
                    <div className="text-right">
                      <span className={`inline-block rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${scheme.badgeBg} ${scheme.badgeText}`}>
                        {store.sector}
                      </span>
                      <p className="mt-1 font-mono-tabular text-[10px] font-semibold text-[#243B70]/65">
                        {store.wing}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3.5">
                    <h2 className="truncate font-display text-lg font-extrabold text-[#243B70]">
                      {store.name}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#243B70]/75">
                      {store.description}
                    </p>
                  </div>

                  {store.featuredOffer && (
                    <p
                      className={`mt-3 flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold ${scheme.border} ${scheme.badgeBg} ${scheme.badgeText}`}
                    >
                      <Sparkles className="h-3.5 w-3.5 shrink-0" />
                      <span>{store.featuredOffer}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F0F4FF] px-5 pb-5 pt-4">
                <span className="text-[11px] font-medium text-[#243B70]/65">{store.hours}</span>
                <div className="flex items-center gap-2">
                  {itemCount > 0 && (
                    <button
                      type="button"
                      onClick={() => onFilterStoreInFinder(store.id)}
                      className="flex items-center gap-1 rounded-xl bg-[#243B70] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#1B2D58] whitespace-nowrap"
                    >
                      <ShoppingBag className="h-3 w-3 text-[#DDF3FF]" />
                      Items ({itemCount})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onLocateStore(store.id, store.floor)}
                    className={`flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold text-[#243B70] transition-colors whitespace-nowrap ${scheme.border} ${scheme.tint} hover:opacity-90`}
                  >
                    <MapPin className="h-3 w-3 text-[#3B82F6]" />
                    Map
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
