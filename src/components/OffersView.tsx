import React, { useState } from 'react';
import { Tag, Copy, Check, MapPin, ShoppingBag, Sparkles } from 'lucide-react';
import { MALL_OFFERS, FloorNumber, StoreSector, formatINR } from '../data/mallData';
import { StoreBrandLogo } from './BrandLogo';
import { getPastelScheme } from '../utils/pastelTheme';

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
      <div className="border-b border-[#B9C9FF]/60 pb-5">
        <p className="text-xs font-bold text-[#4F46E5]">MALLORA Rewards · Demo Promotions</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#243B70] sm:text-3xl">
          Exclusive Mall Deals &amp; Promo Codes
        </h1>
        <p className="mt-1.5 text-sm text-[#243B70]/75">
          Copy any demo promo code below to apply instant cart savings in your MALLORA Pickup Cart.
        </p>
      </div>

      {/* Featured Pastel Luxury Banner */}
      <section className="grid grid-cols-1 items-center gap-6 rounded-3xl border border-[#B9C9FF]/70 bg-gradient-to-br from-[#DDF3FF] via-[#F3F0FF] to-[#FFE0EC] p-7 text-[#243B70] shadow-[0_14px_34px_-16px_rgba(36,59,112,0.18)] sm:p-9 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-bold text-[#4F46E5] border border-[#B9C9FF]/60">
            <Sparkles className="h-3.5 w-3.5" />
            Featured Floor 2 Deal · Demo Offer
          </p>
          <h2 className="mt-3 font-display text-2xl font-extrabold text-[#243B70] sm:text-3xl">
            Save ₹3,000 at Croma &amp; 15% Off Nike Launch Sneakers
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#243B70]/80">
            Apply CROMA3K on orders above ₹10,000 or NIKE15 on footwear purchases above ₹2,999 in your cart.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end">
          <button
            type="button"
            onClick={() => handleCopy('CROMA3K')}
            className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#243B70] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#1b2d56] whitespace-nowrap"
          >
            {copiedCode === 'CROMA3K' ? <Check className="h-4 w-4 text-[#D7F7E8]" /> : <Copy className="h-4 w-4 text-[#DDF3FF]" />}
            {copiedCode === 'CROMA3K' ? 'Copied CROMA3K' : 'Copy Code: CROMA3K'}
          </button>
          <button
            type="button"
            onClick={() => onLocateStore('croma', 2)}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#B9C9FF] bg-white/90 px-4 py-2.5 text-xs font-bold text-[#243B70] hover:bg-white whitespace-nowrap"
          >
            <MapPin className="h-4 w-4 text-[#4F46E5]" />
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
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all whitespace-nowrap ${
              selectedSector === sec
                ? 'bg-gradient-to-r from-[#DDF3FF] via-[#DCD5FF] to-[#FFE0EC] border border-[#B9C9FF] text-[#243B70] shadow-xs'
                : 'border border-[#B9C9FF]/50 bg-white text-[#243B70]/80 hover:border-[#B9C9FF] hover:bg-[#F5F9FF]'
            }`}
          >
            {sec}
          </button>
        ))}
      </div>

      {/* Offers Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {filteredOffers.map((offer, idx) => {
          const isCopied = copiedCode === offer.promoCode;
          const scheme = getPastelScheme(idx);
          return (
            <article
              key={offer.id}
              className={`flex flex-col justify-between rounded-2xl border ${scheme.border} bg-white p-6 transition-all hover:-translate-y-0.5 ${scheme.shadow}`}
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <StoreBrandLogo
                      storeId={offer.storeId}
                      name={offer.storeName}
                      size="md"
                    />
                    <div>
                      <p className="text-xs font-semibold text-[#243B70]/65">
                        {offer.storeName} · Floor {offer.floor} · {offer.sector}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-bold text-[#243B70]">
                        {offer.title}
                      </h3>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full border ${scheme.border} ${scheme.badgeBg} px-3 py-1 font-mono-tabular text-xs font-extrabold ${scheme.badgeText}`}>
                    {offer.discountLabel}
                  </span>
                </div>

                <p className="mt-2.5 text-sm text-[#243B70]/80">{offer.subtitle}</p>
                <p className="mt-3 text-xs text-[#243B70]/60">
                  {offer.terms}
                  {offer.minSpend ? ` · Min spend ${formatINR(offer.minSpend)}` : ''} · {offer.validUntil}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#B9C9FF]/40 pt-4">
                <button
                  type="button"
                  onClick={() => handleCopy(offer.promoCode)}
                  className={`flex min-h-[38px] items-center gap-2 rounded-xl border ${scheme.border} ${scheme.tint} px-3.5 py-1.5 font-mono-tabular text-xs font-bold text-[#243B70] hover:brightness-95`}
                >
                  {isCopied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Tag className="h-3.5 w-3.5 text-[#4F46E5]" />
                  )}
                  {isCopied ? 'Copied!' : offer.promoCode}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onFilterStoreInFinder(offer.storeId)}
                    className="flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#243B70] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1b2d56] whitespace-nowrap"
                  >
                    <ShoppingBag className="h-3.5 w-3.5 text-[#DDF3FF]" />
                    Shop Store
                  </button>
                  <button
                    type="button"
                    onClick={() => onLocateStore(offer.storeId, offer.floor)}
                    className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#B9C9FF] bg-[#F5F9FF] px-3 py-1.5 text-xs font-semibold text-[#243B70] hover:bg-[#DDF3FF] whitespace-nowrap"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#4F46E5]" />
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
