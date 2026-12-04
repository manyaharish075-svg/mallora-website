import React, { useState, useMemo } from 'react';
import {
  X,
  ShoppingBag,
  Store as StoreIcon,
  MapPin,
  Trash2,
  Plus,
  Minus,
  Bookmark,
  Heart,
  Tag,
  ArrowRight,
  Sparkles,
  Check,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';
import { FloorNumber, MALL_OFFERS, formatINR } from '../data/mallData';
import { Product } from '../data/productsData';
import { ProductVisual } from './ProductVisual';
import { BagItem } from './ModalsAndDrawer';

export interface SavedForLaterItem {
  product: Product;
  variant: string;
  savedAt: string;
}

interface SmartMultiStoreCartProps {
  open: boolean;
  items: BagItem[];
  savedForLater: SavedForLaterItem[];
  wishlistIds: string[];
  appliedPromoCode: string | null;
  onClose: () => void;
  onUpdateQty: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onSaveForLater: (item: BagItem) => void;
  onMoveToCartFromSaved: (item: SavedForLaterItem) => void;
  onRemoveSavedItem: (productId: string, variant: string) => void;
  onMoveToWishlist: (item: BagItem) => void;
  onApplyPromoCode: (code: string | null, discountAmount: number) => void;
  onProceedToCheckout: () => void;
  onLocateStore: (storeId: string, floor: FloorNumber, productId?: string) => void;
  onContinueShopping: () => void;
}

export const SmartMultiStoreCart: React.FC<SmartMultiStoreCartProps> = ({
  open,
  items,
  savedForLater,
  wishlistIds,
  appliedPromoCode,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onSaveForLater,
  onMoveToCartFromSaved,
  onRemoveSavedItem,
  onMoveToWishlist,
  onApplyPromoCode,
  onProceedToCheckout,
  onLocateStore,
  onContinueShopping,
}) => {
  const [promoInput, setPromoInput] = useState(appliedPromoCode || '');
  const [promoError, setPromoError] = useState('');
  const [promoSuccess, setPromoSuccess] = useState<string | null>(null);

  // Group items by store for clear multi-store fulfillment
  const storeGroups = useMemo(() => {
    const groups: Record<
      string,
      {
        storeId: string;
        storeName: string;
        floor: FloorNumber;
        storeLocation: string;
        items: BagItem[];
        subtotal: number;
      }
    > = {};

    for (const item of items) {
      const sId = item.product.storeId;
      if (!groups[sId]) {
        groups[sId] = {
          storeId: sId,
          storeName: item.product.storeName,
          floor: item.product.floor,
          storeLocation: item.product.storeLocation,
          items: [],
          subtotal: 0,
        };
      }
      groups[sId].items.push(item);
      groups[sId].subtotal += item.product.price * item.quantity;
    }

    return Object.values(groups).sort((a, b) => a.floor - b.floor || a.storeName.localeCompare(b.storeName));
  }, [items]);

  const rawSubtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const totalItemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  // Calculate savings from original prices
  const catalogSavings = items.reduce((sum, item) => {
    if (item.product.originalPrice && item.product.originalPrice > item.product.price) {
      return sum + (item.product.originalPrice - item.product.price) * item.quantity;
    }
    return sum;
  }, 0);

  // Calculate promo discount
  const promoDiscount = useMemo(() => {
    if (!appliedPromoCode) return 0;
    const match = MALL_OFFERS.find((o) => o.promoCode.toUpperCase() === appliedPromoCode.toUpperCase());
    if (!match) return 0;
    if (match.minSpend && rawSubtotal < match.minSpend) return 0;

    if (match.promoCode === 'NIKE15') return Math.round(rawSubtotal * 0.15);
    if (match.promoCode === 'CROMA3K' && rawSubtotal >= 10000) return 3000;
    if (match.promoCode === 'LIFESTYLE1K' && rawSubtotal >= 5999) return 1000;
    if (match.promoCode === 'TITAN10' && rawSubtotal >= 3000)
      return Math.min(4500, Math.round(rawSubtotal * 0.1));
    if (match.promoCode === 'NYKAA15' && rawSubtotal >= 1999) return Math.round(rawSubtotal * 0.15);
    if (match.promoCode === 'DESK20' && rawSubtotal >= 2500) return Math.round(rawSubtotal * 0.2);
    if (match.promoCode === 'KIDS25' && rawSubtotal >= 1800) return Math.round(rawSubtotal * 0.25);
    if (match.promoCode === 'SMART15' && rawSubtotal >= 1200) return Math.round(rawSubtotal * 0.15);
    return Math.round(rawSubtotal * 0.1);
  }, [appliedPromoCode, rawSubtotal]);

  const totalPayable = Math.max(0, rawSubtotal - promoDiscount);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = promoInput.trim().toUpperCase();
    if (!clean) {
      onApplyPromoCode(null, 0);
      setPromoSuccess(null);
      setPromoError('');
      return;
    }

    const offer = MALL_OFFERS.find((o) => o.promoCode.toUpperCase() === clean);
    if (!offer) {
      setPromoError('Invalid promo code. Try NIKE15, CROMA3K, TITAN10, or DESK20 from Exclusive Deals.');
      setPromoSuccess(null);
      return;
    }

    if (offer.minSpend && rawSubtotal < offer.minSpend) {
      setPromoError(`Code ${clean} requires a minimum cart value of ${formatINR(offer.minSpend)}.`);
      setPromoSuccess(null);
      return;
    }

    setPromoError('');
    let calculated = 0;
    if (offer.promoCode === 'NIKE15') calculated = Math.round(rawSubtotal * 0.15);
    else if (offer.promoCode === 'CROMA3K') calculated = 3000;
    else if (offer.promoCode === 'LIFESTYLE1K') calculated = 1000;
    else if (offer.promoCode === 'TITAN10') calculated = Math.min(4500, Math.round(rawSubtotal * 0.1));
    else if (offer.promoCode === 'NYKAA15') calculated = Math.round(rawSubtotal * 0.15);
    else if (offer.promoCode === 'DESK20') calculated = Math.round(rawSubtotal * 0.2);
    else if (offer.promoCode === 'KIDS25') calculated = Math.round(rawSubtotal * 0.25);
    else if (offer.promoCode === 'SMART15') calculated = Math.round(rawSubtotal * 0.15);
    else calculated = Math.round(rawSubtotal * 0.1);

    onApplyPromoCode(clean, calculated);
    setPromoSuccess(`Applied code ${clean} — saving ${formatINR(calculated)}!`);
  };

  const handleRemovePromo = () => {
    onApplyPromoCode(null, 0);
    setPromoInput('');
    setPromoSuccess(null);
    setPromoError('');
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#243B70]/35 backdrop-blur-xs transition-opacity"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="MALLORA Smart Shopping Cart"
    >
      <aside
        className="flex h-full w-full max-w-xl flex-col border-l border-[#B9C9FF] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cart Header */}
        <div className="flex items-center justify-between border-b border-[#B9C9FF]/60 bg-gradient-to-r from-[#DDF3FF] via-[#F3F0FF] to-[#FFE0EC] px-6 py-4.5 text-[#243B70]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#243B70] text-[#DDF3FF] font-bold shadow-xs">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base font-extrabold text-[#243B70]">Smart Shopping Cart</h2>
                <span className="rounded-full bg-white/90 border border-[#B9C9FF] px-2 py-0.5 font-mono-tabular text-xs font-bold text-[#4F46E5]">
                  {totalItemCount} {totalItemCount === 1 ? 'item' : 'items'}
                </span>
              </div>
              <p className="text-[11px] text-[#243B70]/75">
                Multi-Store In-Mall Fulfilment · {storeGroups.length} {storeGroups.length === 1 ? 'Store' : 'Stores'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#B9C9FF] bg-white/85 text-[#243B70] hover:bg-white"
            aria-label="Close cart drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto bg-[#F8FAFF] px-5 py-5 sm:px-6">
          {items.length === 0 ? (
            <div className="flex min-h-[380px] flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <ShoppingBag className="h-8 w-8 text-slate-400" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-[#243B70]">Your Cart is Empty</h3>
              <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-500">
                Add products from Max, Reliance Trends, Westside, Croma, Reliance Digital, Shoppers Stop, and 42 mall stores.
              </p>
              <button
                type="button"
                onClick={onContinueShopping}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#243B70] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1b2d56]"
              >
                <span>Continue Shopping Mall</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Store-Wise Grouped Items */}
              {storeGroups.map((group) => (
                <div
                  key={group.storeId}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
                >
                  {/* Store Header Banner */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-4 py-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-700 font-bold text-xs">
                        <StoreIcon className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="truncate font-display text-xs font-bold text-[#243B70]">
                          {group.storeName}
                        </h4>
                        <p className="flex items-center gap-1 text-[11px] text-slate-500">
                          <MapPin className="h-3 w-3 text-cyan-600 shrink-0" />
                          <span>Floor {group.floor} · {group.storeLocation}</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular text-xs font-bold text-[#243B70]">
                        Subtotal: {formatINR(group.subtotal)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onLocateStore(group.storeId, group.floor);
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold text-slate-700 hover:border-cyan-500 hover:text-cyan-700"
                        title="View Store on Mall Map"
                      >
                        Map
                      </button>
                    </div>
                  </div>

                  {/* Items in this Store */}
                  <div className="divide-y divide-slate-100 p-3">
                    {group.items.map((item) => {
                      const lineCost = item.product.price * item.quantity;
                      const hasLineSavings = item.product.originalPrice && item.product.originalPrice > item.product.price;
                      const isWished = wishlistIds.includes(item.product.id);

                      return (
                        <div key={`${item.product.id}-${item.variant}`} className="py-3 first:pt-1 last:pb-1">
                          <div className="flex gap-3">
                            <ProductVisual
                              image={item.product.image}
                              artworkType={item.product.artworkType}
                              colorHex={item.product.colorHex}
                              secondaryHex={item.product.secondaryHex}
                              alt={item.product.name}
                              className="h-18 w-18 shrink-0 rounded-xl border border-slate-100"
                            />
                            <div className="flex flex-1 flex-col justify-between min-w-0">
                              <div>
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="truncate text-[10px] font-bold uppercase tracking-wider text-violet-700">
                                      {item.product.brand}
                                    </p>
                                    <h5 className="line-clamp-1 font-display text-xs font-bold text-[#243B70]">
                                      {item.product.name}
                                    </h5>
                                    <p className="text-[11px] text-slate-500">
                                      Variant: <span className="font-medium text-slate-700">{item.variant}</span>
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => onRemoveItem(item.product.id, item.variant)}
                                    className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                                    aria-label={`Remove ${item.product.name} from cart`}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>

                              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                                {/* Quantity Controls */}
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => onUpdateQty(item.product.id, item.variant, -1)}
                                    className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                                    aria-label="Decrease quantity"
                                  >
                                    <Minus className="h-3 w-3" />
                                  </button>
                                  <span className="w-5 text-center font-mono-tabular text-xs font-bold text-[#243B70]">
                                    {item.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onUpdateQty(item.product.id, item.variant, 1)}
                                    className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                                    aria-label="Increase quantity"
                                  >
                                    <Plus className="h-3 w-3" />
                                  </button>
                                </div>

                                {/* Line Price */}
                                <div className="text-right">
                                  <span className="font-mono-tabular text-xs font-bold text-[#243B70]">
                                    {formatINR(lineCost)}
                                  </span>
                                  {hasLineSavings && (
                                    <span className="ml-1.5 font-mono-tabular text-[10px] text-slate-400 line-through">
                                      {formatINR((item.product.originalPrice ?? 0) * item.quantity)}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Secondary Actions: Save for Later & Move to Wishlist */}
                              <div className="mt-2 flex flex-wrap items-center gap-3 border-t border-slate-50 pt-2 text-[11px]">
                                <button
                                  type="button"
                                  onClick={() => onSaveForLater(item)}
                                  className="inline-flex items-center gap-1 text-slate-600 hover:text-violet-700 font-medium"
                                >
                                  <Bookmark className="h-3 w-3" />
                                  <span>Save for Later</span>
                                </button>
                                <span className="text-slate-300">·</span>
                                <button
                                  type="button"
                                  onClick={() => onMoveToWishlist(item)}
                                  className="inline-flex items-center gap-1 text-slate-600 hover:text-rose-600 font-medium"
                                >
                                  <Heart className={`h-3 w-3 ${isWished ? 'fill-rose-500 text-rose-500' : ''}`} />
                                  <span>{isWished ? 'In Wishlist' : 'Move to Wishlist'}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Saved for Later Section */}
              {savedForLater.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <div className="flex items-center gap-2">
                      <Bookmark className="h-4 w-4 text-violet-700" />
                      <h4 className="font-display text-xs font-bold text-[#243B70]">
                        Saved for Later ({savedForLater.length})
                      </h4>
                    </div>
                  </div>
                  <div className="mt-3 divide-y divide-slate-100">
                    {savedForLater.map((item) => (
                      <div key={`saved-${item.product.id}-${item.variant}`} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ProductVisual
                            image={item.product.image}
                            artworkType={item.product.artworkType}
                            colorHex={item.product.colorHex}
                            secondaryHex={item.product.secondaryHex}
                            alt={item.product.name}
                            className="h-12 w-12 shrink-0 rounded-lg border border-slate-100"
                          />
                          <div className="min-w-0">
                            <h5 className="truncate text-xs font-bold text-[#243B70]">{item.product.name}</h5>
                            <p className="text-[11px] text-slate-500">
                              {item.variant} · {formatINR(item.product.price)} · {item.product.storeName}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onMoveToCartFromSaved(item)}
                            className="rounded-lg bg-[#243B70] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#1b2d56]"
                          >
                            Move to Cart
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveSavedItem(item.product.id, item.variant)}
                            className="p-1 text-slate-400 hover:text-rose-600"
                            aria-label={`Remove saved item ${item.product.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Cart Footer: Promo Code, Pricing Breakdown & Checkout Trigger */}
        {items.length > 0 && (
          <div className="border-t border-slate-200 bg-white px-5 py-4 sm:px-6">
            {/* Promo Code Input */}
            <form onSubmit={handleApplyPromo} className="mb-3">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Enter coupon (e.g. NIKE15, CROMA3K, TITAN10)"
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-[#243B70] placeholder:text-slate-400 focus:border-violet-500 focus:outline-none uppercase"
                  />
                </div>
                {appliedPromoCode ? (
                  <button
                    type="button"
                    onClick={handleRemovePromo}
                    className="h-9 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-[#243B70] hover:border-violet-400"
                  >
                    Apply
                  </button>
                )}
              </div>
              {promoError && <p className="mt-1 text-[11px] text-rose-600">{promoError}</p>}
              {promoSuccess && <p className="mt-1 text-[11px] font-semibold text-emerald-700">{promoSuccess}</p>}
            </form>

            {/* Calculations Breakdown */}
            <div className="space-y-1.5 border-t border-slate-100 pt-3 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Items Subtotal ({totalItemCount} items across {storeGroups.length} stores)</span>
                <span className="font-mono-tabular font-medium text-[#243B70]">{formatINR(rawSubtotal)}</span>
              </div>
              {catalogSavings > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Store Catalogue Discount</span>
                  <span className="font-mono-tabular font-semibold">-{formatINR(catalogSavings)}</span>
                </div>
              )}
              {promoDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>MALLORA Promo Savings ({appliedPromoCode})</span>
                  <span className="font-mono-tabular font-bold">-{formatINR(promoDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>In-Mall Store Pickup Fee</span>
                <span className="font-semibold text-emerald-700">FREE</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-[#243B70]">
                <span>Total Payable</span>
                <span className="font-mono-tabular text-base text-[#243B70]">{formatINR(totalPayable)}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={onContinueShopping}
                className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-[#243B70] hover:border-violet-400 sm:w-1/3"
              >
                <span>Continue Shopping</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onProceedToCheckout();
                }}
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-500 px-5 text-xs font-bold text-slate-950 shadow-sm transition-opacity hover:opacity-95"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Proceed to Checkout · {formatINR(totalPayable)}</span>
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
