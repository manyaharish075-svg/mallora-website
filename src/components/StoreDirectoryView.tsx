import React, { useState, useMemo } from 'react';
import { Search, MapPin, ShoppingBag, Star, Sparkles } from 'lucide-react';
import { MALL_STORES, StoreSector, FloorNumber } from '../data/mallData';
import { MALL_PRODUCTS } from '../data/productsData';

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
        const hay = `${store.name} ${store.sector} ${store.tagline} ${store.unit} ${store.categories.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, selectedSector, floorFilter]);

  return (
    <div className="space-y-6 pb-16 pt-2">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-semibold text-violet-700">42 Fictional Demo Stores Across 3 Floors</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B1228] sm:text-3xl">
          MALLORA Store Directory
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Browse fashion outlets, electronics shops, bookstores, toy shops, supermarket, dining, and cinemas.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search stores by name, unit (e.g. F2-205), or category..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-[#0B1228] placeholder:text-slate-400 focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
            {(['all', 1, 2, 3] as const).map((fl) => (
              <button
                key={String(fl)}
                type="button"
                onClick={() => setFloorFilter(fl)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  floorFilter === fl
                    ? 'bg-[#0B1228] text-white'
                    : 'text-slate-600 hover:text-[#0B1228]'
                }`}
              >
                {fl === 'all' ? 'All Floors' : `Floor ${fl}`}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
          {SECTORS.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setSelectedSector(sec)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                selectedSector === sec
                  ? 'bg-violet-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {sec}
            </button>
          ))}
        </div>
      </div>

      {/* Store Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filteredStores.map((store) => {
          const itemCount = MALL_PRODUCTS.filter((p) => p.storeId === store.id).length;
          return (
            <article
              key={store.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold text-white shadow-sm"
                      style={{ backgroundColor: store.accentColor }}
                    >
                      {store.emblemCode}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-violet-700">
                        Floor {store.floor} · {store.wing} · {store.unit}
                      </p>
                      <h2 className="truncate font-display text-base font-bold text-[#0B1228]">
                        {store.name}
                      </h2>
                    </div>
                  </div>
                  <span className="flex shrink-0 items-center gap-1 font-mono-tabular text-xs font-semibold text-slate-700">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {store.rating.toFixed(1)}
                  </span>
                </div>

                <p className="mt-3 text-xs font-semibold text-slate-500">{store.sector}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{store.description}</p>

                {store.featuredOffer && (
                  <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-cyan-50 px-3 py-2 text-xs font-medium text-cyan-900">
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-cyan-600" />
                    <span>{store.featuredOffer}</span>
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                <span className="text-[11px] text-slate-500">{store.hours}</span>
                <div className="flex items-center gap-2">
                  {itemCount > 0 && (
                    <button
                      type="button"
                      onClick={() => onFilterStoreInFinder(store.id)}
                      className="flex items-center gap-1 rounded-lg bg-[#0B1228] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E293B]"
                    >
                      <ShoppingBag className="h-3 w-3 text-cyan-300" />
                      Items ({itemCount})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onLocateStore(store.id, store.floor)}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0B1228] hover:border-cyan-500"
                  >
                    <MapPin className="h-3 w-3 text-cyan-600" />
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
