import React, { useState } from 'react';
import {
  X,
  MapPin,
  ShoppingBag,
  Check,
  Plus,
  Minus,
  Trash2,
  Tag,
  Star,
  Heart,
  Scale,
  ListPlus,
} from 'lucide-react';
import { MALL_OFFERS, formatINR, FloorNumber } from '../data/mallData';
import { Product } from '../data/productsData';
import { ProductVisual } from './ProductVisual';
import { ShoppingList } from './ShoppingToolsViews';

export interface BagItem {
  product: Product;
  variant: string;
  quantity: number;
}

interface ProductDetailModalProps {
  product: Product | null;
  isWishlisted: boolean;
  isCompared: boolean;
  shoppingLists: ShoppingList[];
  onClose: () => void;
  onAddToBag: (product: Product, variant: string) => void;
  onToggleWishlist: (productId: string) => void;
  onToggleCompare: (productId: string) => void;
  onAddToList: (listId: string, productId: string) => void;
  onLocateStore: (storeId: string, floor: FloorNumber, productId?: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isWishlisted,
  isCompared,
  shoppingLists,
  onClose,
  onAddToBag,
  onToggleWishlist,
  onToggleCompare,
  onAddToList,
  onLocateStore,
}) => {
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [listFeedback, setListFeedback] = useState<string | null>(null);

  if (!product) return null;

  const activeVariant =
    selectedVariant && product.variants.includes(selectedVariant)
      ? selectedVariant
      : product.variants[0];

  const savings = product.originalPrice ? product.originalPrice - product.price : 0;

  const handleAdd = () => {
    onAddToBag(product, activeVariant);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1400);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#243B70]/35 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div
        className="relative grid max-h-[92vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-3xl border border-[#B9C9FF] bg-white shadow-2xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-lg border border-[#B9C9FF]/70 bg-white/95 text-[#243B70] transition-colors hover:bg-[#DDF3FF]"
          aria-label="Close product details"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Product Visual & Quick Actions */}
        <div className="flex flex-col justify-between bg-gradient-to-br from-[#F5F9FF] via-[#F9F6FF] to-[#FFF5F9] p-6">
          <div>
            <ProductVisual
              image={product.image}
              artworkType={product.artworkType}
              colorHex={product.colorHex}
              secondaryHex={product.secondaryHex}
              alt={product.name}
              className="aspect-[4/3] w-full rounded-2xl border border-[#B9C9FF]/60 bg-white"
            />
            <div className="mt-4 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-colors ${
                  isWishlisted
                    ? 'border-rose-500 bg-rose-50 text-rose-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-rose-300'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
                {isWishlisted ? 'Saved to Wishlist' : 'Add to Wishlist'}
              </button>
              <button
                type="button"
                onClick={() => onToggleCompare(product.id)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-colors ${
                  isCompared
                    ? 'border-violet-600 bg-violet-50 text-violet-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300'
                }`}
              >
                <Scale className="h-3.5 w-3.5" />
                {isCompared ? 'In Compare' : 'Compare'}
              </button>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-slate-600">
            <span>
              {product.storeName} · Floor {product.floor} · {product.storeLocation}
            </span>
            <span className="flex items-center gap-1 font-mono-tabular font-semibold text-[#243B70]">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {product.rating.toFixed(1)} ({product.reviewCount})
            </span>
          </div>
        </div>

        {/* Right: Product Info & Add to Cart */}
        <div className="flex flex-col justify-between p-6 md:p-8">
          <div>
            <p className="text-xs font-semibold text-violet-700">
              {product.brand} · {product.category}
            </p>
            <h2 id="pdp-title" className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#243B70]">
              {product.name}
            </h2>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="font-mono-tabular text-2xl font-bold text-[#243B70]">
                {formatINR(product.price)}
              </span>
              {product.originalPrice && (
                <>
                  <span className="font-mono-tabular text-sm text-slate-400 line-through">
                    {formatINR(product.originalPrice)}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700">
                    Save {formatINR(savings)} (Demo)
                  </span>
                </>
              )}
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">{product.description}</p>

            {/* Variant Selector */}
            <div className="mt-5">
              <span className="block text-xs font-semibold text-[#243B70]">Select Option</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const selected = variant === activeVariant;
                  return (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`min-h-[38px] rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        selected
                          ? 'border-[#243B70] bg-[#243B70] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {variant}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Key Specs */}
            <div className="mt-5 border-t border-slate-100 pt-4">
              <span className="block text-xs font-semibold text-[#243B70]">Key Details</span>
              <ul className="mt-2 grid grid-cols-1 gap-1.5 text-xs text-slate-600 sm:grid-cols-2">
                {product.specs.map((spec) => (
                  <li key={spec} className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 shrink-0 text-cyan-600" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Add to Shopping List */}
            {shoppingLists.length > 0 && (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex items-center gap-1 text-xs font-semibold text-slate-600">
                    <ListPlus className="h-3.5 w-3.5 text-violet-600" />
                    Add to List:
                  </span>
                  {shoppingLists.map((list) => (
                    <button
                      key={list.id}
                      type="button"
                      onClick={() => {
                        onAddToList(list.id, product.id);
                        setListFeedback(list.name);
                        setTimeout(() => setListFeedback(null), 1500);
                      }}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-[#243B70] hover:border-violet-400"
                    >
                      + {list.name}
                    </button>
                  ))}
                  {listFeedback && (
                    <span className="text-[11px] font-semibold text-emerald-700">
                      Added to {listFeedback}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-col gap-2.5 border-t border-slate-100 pt-4 sm:flex-row">
            <button
              type="button"
              onClick={handleAdd}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#243B70] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1b2d56] whitespace-nowrap"
            >
              {addedFeedback ? (
                <Check className="h-4 w-4 text-emerald-400" />
              ) : (
                <ShoppingBag className="h-4 w-4 text-cyan-300" />
              )}
              {addedFeedback ? 'Added to Cart' : 'Add to Cart'}
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onLocateStore(product.storeId, product.floor, product.id);
              }}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-[#243B70] transition-colors hover:border-cyan-500 whitespace-nowrap shrink-0"
            >
              <MapPin className="h-4 w-4 text-cyan-600" />
              View Store (F{product.floor})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ShoppingBagDrawerProps {
  open: boolean;
  items: BagItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onClearBag: () => void;
  onOrderConfirmed: (order: { id: string; date: string; total: number; itemsCount: number }) => void;
  onLocateStore: (storeId: string, floor: FloorNumber) => void;
}

export const ShoppingBagDrawer: React.FC<ShoppingBagDrawerProps> = ({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
  onOrderConfirmed,
  onLocateStore,
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');
  const [orderConfirmedId, setOrderConfirmedId] = useState<string | null>(null);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  let discount = 0;
  if (appliedCode) {
    const offer = MALL_OFFERS.find((o) => o.promoCode.toUpperCase() === appliedCode.toUpperCase());
    if (offer) {
      if (offer.promoCode === 'NIKE15') discount = Math.round(subtotal * 0.15);
      else if (offer.promoCode === 'CROMA3K' && subtotal >= 10000) discount = 3000;
      else if (offer.promoCode === 'LIFESTYLE1K' && subtotal >= 5999) discount = 1000;
      else if (offer.promoCode === 'TITAN10' && subtotal >= 3000)
        discount = Math.min(4500, Math.round(subtotal * 0.1));
      else if (offer.promoCode === 'NYKAA15' && subtotal >= 1999) discount = Math.round(subtotal * 0.15);
      else if (offer.promoCode === 'DESK20' && subtotal >= 2500) discount = Math.round(subtotal * 0.2);
      else if (offer.promoCode === 'KIDS25' && subtotal >= 1800) discount = Math.round(subtotal * 0.25);
      else if (offer.promoCode === 'SMART15' && subtotal >= 1200) discount = Math.round(subtotal * 0.15);
      else if (offer.promoCode === 'PVR20') discount = Math.round(subtotal * 0.2);
      else discount = Math.round(subtotal * 0.1);
    }
  }

  const finalTotal = Math.max(0, subtotal - discount);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    const match = MALL_OFFERS.find((o) => o.promoCode === cleaned);
    if (!match) {
      setPromoError('Invalid MALLORA promo code. Check Exclusive Deals for valid demo codes.');
      setAppliedCode(null);
      return;
    }
    if (match.minSpend && subtotal < match.minSpend) {
      setPromoError(`Minimum cart value of ${formatINR(match.minSpend)} required for ${cleaned}.`);
      setAppliedCode(null);
      return;
    }
    setPromoError('');
    setAppliedCode(cleaned);
  };

  const handleReservePickup = () => {
    const id = `MLR-${Math.floor(1000 + Math.random() * 9000)}`;
    const today = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    onOrderConfirmed({
      id,
      date: today,
      total: finalTotal,
      itemsCount: totalCount,
    });
    setOrderConfirmedId(id);
    onClearBag();
    setAppliedCode(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#243B70]/35 backdrop-blur-sm" onClick={onClose}>
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-[#B9C9FF] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        aria-label="MALLORA Shopping Cart"
      >
        <div className="flex items-center justify-between border-b border-[#B9C9FF]/60 bg-gradient-to-r from-[#DDF3FF] via-[#F3F0FF] to-[#FFE0EC] px-6 py-5 text-[#243B70]">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#243B70]">MALLORA Shopping Cart</h2>
            <p className="text-xs text-[#243B70]/75">Demo express in-mall pickup reservation</p>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#B9C9FF] bg-white/85 text-[#243B70] hover:bg-white"
            aria-label="Close cart"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-[#F8FAFF] px-6 py-5">
          {orderConfirmedId ? (
            <div className="rounded-2xl border border-emerald-200 bg-white p-6 text-center shadow-xs">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <Check className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-[#243B70]">
                Demo Reservation #{orderConfirmedId} Confirmed
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Your demo order has been saved to your MALLORA Customer Account. Present code{' '}
                <span className="font-mono-tabular font-bold text-violet-700">{orderConfirmedId}</span> at the store counter.
              </p>
              <button
                onClick={() => {
                  setOrderConfirmedId(null);
                  onClose();
                }}
                className="mt-6 w-full rounded-xl bg-[#243B70] px-4 py-2.5 text-sm font-semibold text-white"
              >
                Continue Shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-slate-300" />
              <p className="mt-4 font-display text-base font-bold text-[#243B70]">Your cart is empty</p>
              <p className="mt-1 text-sm text-slate-500">
                Explore 155+ products across 42 stores or ask MALLORA AI for picks.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={`${item.product.id}-${item.variant}`}
                  className="flex gap-3.5 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs"
                >
                  <ProductVisual
                    image={item.product.image}
                    artworkType={item.product.artworkType}
                    colorHex={item.product.colorHex}
                    secondaryHex={item.product.secondaryHex}
                    alt={item.product.name}
                    className="h-20 w-20 shrink-0 rounded-xl border border-slate-200"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-[#243B70]">{item.product.name}</h3>
                        <p className="text-xs text-slate-500">
                          {item.variant} · {item.product.storeName} (F{item.product.floor})
                        </p>
                      </div>
                      <button
                        onClick={() => onRemoveItem(item.product.id, item.variant)}
                        className="p-1 text-slate-400 hover:text-rose-600"
                        aria-label={`Remove ${item.product.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => onUpdateQty(item.product.id, item.variant, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-5 text-center font-mono-tabular text-xs font-bold text-[#243B70]">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQty(item.product.id, item.variant, 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            onClose();
                            onLocateStore(item.product.storeId, item.product.floor);
                          }}
                          className="ml-1 text-xs font-semibold text-cyan-700 hover:underline"
                        >
                          Map
                        </button>
                      </div>
                      <span className="font-mono-tabular text-sm font-bold text-[#243B70]">
                        {formatINR(item.product.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && !orderConfirmedId && (
          <div className="border-t border-slate-200 bg-white px-6 py-5">
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (e.g. NIKE15, CROMA3K, DESK20)"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-[#243B70] placeholder:text-slate-400 focus:border-violet-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-[#243B70] hover:border-violet-400 whitespace-nowrap"
              >
                Apply
              </button>
            </form>
            {promoError && <p className="mt-1.5 text-xs text-rose-600">{promoError}</p>}
            {appliedCode && (
              <p className="mt-1.5 text-xs font-medium text-emerald-700">
                Code {appliedCode} applied — saving {formatINR(discount)}
              </p>
            )}

            <div className="mt-4 space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal ({totalCount} items)</span>
                <span className="font-mono-tabular font-medium text-[#243B70]">{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>MALLORA Demo Savings</span>
                  <span className="font-mono-tabular font-semibold">-{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-[#243B70]">
                <span>Demo Total</span>
                <span className="font-mono-tabular">{formatINR(finalTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReservePickup}
              className="mt-4 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition-opacity hover:opacity-95"
            >
              Confirm Demo Pickup Order
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
