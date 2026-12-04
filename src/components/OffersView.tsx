import React, { useState } from 'react';
import { Tag, Copy, Check, MapPin, ShoppingBag } from 'lucide-react';
import { MALL_OFFERS, FloorNumber, StoreSector, formatINR } from '../data/mallData';

interface OffersViewProps {
  onLocateStore: (storeId: string, floor: FloorNumber) => void;
  onFilterStoreInFinder: (storeId: string) => void;
}

const OFFER_SECTORS: ('All' | StoreSector)[] = [
  'All',
  'Fashion Outlets',
  'Electronics & Mobile',
  'Footwear & Sports',
  'Beauty & Fragrance',
  'Watches & Jewellery',
  'Books, Toys & Gifts',
  'Supermarket',
  'Cinema & Entertainment',
];

export const OffersView: React.FC<OffersViewProps> = ({
  onLocateStore,
  onFilterStoreInFinder,
}) => {
  const [selectedSector, setSelectedSector] = useState<'All' | StoreSector>('All');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const filteredOffers =
    selectedSector === 'All'
      ? MALL_OFFERS
      : MALL_OFFERS.filter((o) => o.sector === selectedSector);

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Ignore clipboard permission restrictions
    }
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  return (
    <div className="space-y-8 pb-16 pt-2">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-semibold text-violet-700">MALLORA Rewards · Demo Promotions</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B1228] sm:text-3xl">
          Exclusive Mall Deals & Promo Codes
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Copy any demo promo code below to apply instant cart savings in your MALLORA Pickup Cart.
        </p>
      </div>

      {/* Featured Editorial Banner */}
      <section className="grid grid-cols-1 items-center gap-6 rounded-2xl bg-[#0B1228] p-7 text-white shadow-lg sm:p-9 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="text-xs font-semibold text-cyan-300">Featured Floor 2 Deal · Demo Offer</p>
          <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
            Save ₹3,000 at Croma & 15% Off Nike Launch Sneakers
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
            Apply CROMA3K on orders above ₹10,000 or NIKE15 on footwear purchases above ₹2,999 in your cart.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end">
          <button
            type="button"
            onClick={() => handleCopy('CROMA3K')}
            className="flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-xs font-bold text-slate-950 whitespace-nowrap"
          >
            {copiedCode === 'CROMA3K' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copiedCode === 'CROMA3K' ? 'Copied CROMA3K' : 'Copy Code: CROMA3K'}
          </button>
          <button
            type="button"
            onClick={() => onLocateStore('croma', 2)}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20 whitespace-nowrap"
          >
            <MapPin className="h-4 w-4 text-cyan-300" />
            Floor 2 Map
          </button>
        </div>
      </section>

      {/* Sector Filter */}
      <div className="flex flex-wrap gap-1.5">
        {OFFER_SECTORS.map((sec) => (
          <button
            key={sec}
            type="button"
            onClick={() => setSelectedSector(sec)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              selectedSector === sec
                ? 'bg-[#0B1228] text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-violet-400'
            }`}
          >
            {sec}
          </button>
        ))}
      </div>

      {/* Offers Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {filteredOffers.map((offer) => {
          const isCopied = copiedCode === offer.promoCode;
          return (
            <article
              key={offer.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      {offer.storeName} · Floor {offer.floor} · {offer.sector}
                    </p>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-[#0B1228]">
                      {offer.title}
                    </h3>
                  </div>
                  <span className="shrink-0 font-mono-tabular text-sm font-bold text-cyan-700">
                    {offer.discountLabel}
                  </span>
                </div>

                <p className="mt-2 text-sm text-slate-600">{offer.subtitle}</p>
                <p className="mt-3 text-xs text-slate-500">
                  {offer.terms}
                  {offer.minSpend ? ` · Min spend ${formatINR(offer.minSpend)}` : ''} · {offer.validUntil}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => handleCopy(offer.promoCode)}
                  className="flex min-h-[38px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 font-mono-tabular text-xs font-bold text-[#0B1228] hover:border-cyan-500"
                >
                  {isCopied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Tag className="h-3.5 w-3.5 text-violet-600" />
                  )}
                  {isCopied ? 'Copied!' : offer.promoCode}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onFilterStoreInFinder(offer.storeId)}
                    className="flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#0B1228] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1E293B] whitespace-nowrap"
                  >
                    <ShoppingBag className="h-3.5 w-3.5 text-cyan-300" />
                    Shop Store
                  </button>
                  <button
                    type="button"
                    onClick={() => onLocateStore(offer.storeId, offer.floor)}
                    className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0B1228] hover:border-violet-400 whitespace-nowrap"
                  >
                    <MapPin className="h-3.5 w-3.5 text-violet-600" />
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
