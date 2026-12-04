import React, { useState } from 'react';
import {
  Gift,
  Heart,
  ListChecks,
  Plus,
  Trash2,
  Check,
  ShoppingBag,
  Scale,
  X,
  User,
  Award,
  MapPin,
} from 'lucide-react';
import { FloorNumber, formatINR, DEMO_MALLS } from '../data/mallData';
import { MALL_PRODUCTS, Product } from '../data/productsData';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';

export interface ShoppingList {
  id: string;
  name: string;
  productIds: string[];
  checkedIds: string[];
}

// 1. GIFT FINDER VIEW
interface GiftFinderViewProps {
  wishlistIds: string[];
  compareIds: string[];
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onToggleCompare: (productId: string) => void;
  onLocateStore: (storeId: string, floor: FloorNumber, productId?: string) => void;
  onAskAi: (prompt: string) => void;
}

const RECIPIENTS = [
  { id: 'all', label: 'All Gifts' },
  { id: 'birthday', label: 'Birthday' },
  { id: 'tech', label: 'Tech & Desk' },
  { id: 'luxury', label: 'Fragrance & Jewellery' },
  { id: 'kids', label: 'Kids & Games' },
  { id: 'home', label: 'Home & Gourmet' },
] as const;

export const GiftFinderView: React.FC<GiftFinderViewProps> = ({
  wishlistIds,
  compareIds,
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
  onToggleCompare,
  onLocateStore,
  onAskAi,
}) => {
  const [maxBudget, setMaxBudget] = useState<number>(2500);
  const [recipient, setRecipient] = useState<string>('all');

  const giftProducts = MALL_PRODUCTS.filter((p) => {
    if (p.price > maxBudget) return false;
    if (recipient === 'all') return Boolean(p.giftFriendly) || p.price <= 2500;
    if (recipient === 'birthday') return Boolean(p.giftFriendly);
    if (recipient === 'tech') return p.category === 'Electronics' || p.category === 'Smartphones and accessories' || p.category === 'Watches';
    if (recipient === 'luxury') return p.category === 'Perfumes' || p.category === 'Jewellery' || p.category === 'Beauty and skincare';
    if (recipient === 'kids') return p.category === "Kids' fashion" || p.category === 'Toys and games';
    if (recipient === 'home') return p.category === 'Home decor' || p.category === 'Kitchen products' || p.category === 'Books and stationery' || p.category === 'Gifts and lifestyle';
    return true;
  }).slice(0, 20);

  return (
    <div className="space-y-6 pb-16 pt-2">
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#0B1228] p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-semibold text-cyan-300">MALLORA Gift Studio · Demo Recommendations</p>
          <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Curated Gift Finder</h1>
          <p className="mt-1 max-w-xl text-sm text-slate-300">
            Find birthday, anniversary, and festive gifts across 42 stores by occasion and rupee budget.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onAskAi(`Suggest 3 thoughtful gifts under ₹${maxBudget} with store locations`)}
          className="flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-xs font-bold text-slate-950"
        >
          <Gift className="h-4 w-4" />
          Ask AI Gift Advisor
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap gap-1.5">
          {RECIPIENTS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRecipient(r.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                recipient === r.id ? 'bg-[#0B1228] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-600">Max Budget:</span>
          {[1000, 1500, 2500, 5000, 15000].map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => setMaxBudget(amt)}
              className={`rounded-lg px-2.5 py-1 font-mono-tabular text-xs font-bold ${
                maxBudget === amt
                  ? 'bg-violet-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {formatINR(amt)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {giftProducts.map((product) => (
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
  );
};

// 2. WISHLIST & SHOPPING LISTS VIEW
interface WishlistAndListsViewProps {
  wishlistIds: string[];
  compareIds: string[];
  shoppingLists: ShoppingList[];
  onCreateList: (name: string) => void;
  onToggleListItemCheck: (listId: string, productId: string) => void;
  onRemoveFromList: (listId: string, productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onToggleCompare: (productId: string) => void;
  onLocateStore: (storeId: string, floor: FloorNumber, productId?: string) => void;
}

export const WishlistAndListsView: React.FC<WishlistAndListsViewProps> = ({
  wishlistIds,
  compareIds,
  shoppingLists,
  onCreateList,
  onToggleListItemCheck,
  onRemoveFromList,
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
  onToggleCompare,
  onLocateStore,
}) => {
  const [newListName, setNewListName] = useState('');
  const [tab, setTab] = useState<'wishlist' | 'lists'>('wishlist');

  const wishlistedProducts = wishlistIds
    .map((id) => MALL_PRODUCTS.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    onCreateList(newListName.trim());
    setNewListName('');
  };

  return (
    <div className="space-y-6 pb-16 pt-2">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-semibold text-violet-700">Saved Items & Trip Checklists</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0B1228] sm:text-3xl">
            Wishlist & Shopping Lists
          </h1>
        </div>
        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setTab('wishlist')}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold ${
              tab === 'wishlist' ? 'bg-[#0B1228] text-white' : 'text-slate-600'
            }`}
          >
            <Heart className="h-3.5 w-3.5" />
            Wishlist ({wishlistedProducts.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('lists')}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold ${
              tab === 'lists' ? 'bg-[#0B1228] text-white' : 'text-slate-600'
            }`}
          >
            <ListChecks className="h-3.5 w-3.5" />
            Shopping Lists ({shoppingLists.length})
          </button>
        </div>
      </div>

      {tab === 'wishlist' ? (
        wishlistedProducts.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <Heart className="mx-auto h-9 w-9 text-slate-300" />
            <p className="mt-3 font-display text-lg font-bold text-[#0B1228]">Your wishlist is empty</p>
            <p className="mt-1 text-sm text-slate-500">Tap the heart icon on any product to save it here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {wishlistedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={true}
                isCompared={compareIds.includes(product.id)}
                onSelectProduct={onSelectProduct}
                onAddToCart={onAddToCart}
                onToggleWishlist={onToggleWishlist}
                onToggleCompare={onToggleCompare}
                onLocateStore={onLocateStore}
              />
            ))}
          </div>
        )
      ) : (
        <div className="space-y-6">
          <form onSubmit={handleCreate} className="flex max-w-md gap-2">
            <input
              type="text"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              placeholder="New list name (e.g., Diwali Gifts, Tech Upgrade)..."
              className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-xs text-[#0B1228] focus:border-violet-500 focus:outline-none"
            />
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-xl bg-[#0B1228] px-4 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Create List
            </button>
          </form>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {shoppingLists.map((list) => {
              const items = list.productIds
                .map((id) => MALL_PRODUCTS.find((p) => p.id === id))
                .filter((p): p is Product => Boolean(p));
              const listTotal = items.reduce((s, p) => s + p.price, 0);

              return (
                <div key={list.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <h2 className="font-display text-base font-bold text-[#0B1228]">{list.name}</h2>
                      <p className="text-xs text-slate-500">
                        {items.length} items · Est. {formatINR(listTotal)}
                      </p>
                    </div>
                  </div>

                  {items.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-400">
                      Open any product detail modal and click "Add to List" to populate this checklist.
                    </p>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {items.map((p) => {
                        const checked = list.checkedIds.includes(p.id);
                        return (
                          <div
                            key={p.id}
                            className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 p-2.5"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => onToggleListItemCheck(list.id, p.id)}
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                                  checked
                                    ? 'border-emerald-600 bg-emerald-600 text-white'
                                    : 'border-slate-300 bg-white'
                                }`}
                              >
                                {checked && <Check className="h-3 w-3" />}
                              </button>
                              <div className="min-w-0">
                                <button
                                  type="button"
                                  onClick={() => onSelectProduct(p)}
                                  className={`truncate text-left text-xs font-semibold ${
                                    checked ? 'text-slate-400 line-through' : 'text-[#0B1228]'
                                  }`}
                                >
                                  {p.name}
                                </button>
                                <p className="text-[11px] text-slate-500">
                                  {p.storeName} · Floor {p.floor} · {formatINR(p.price)}
                                </p>
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() => onAddToCart(p)}
                                className="rounded-lg bg-[#0B1228] p-1.5 text-white"
                                title="Add to Cart"
                              >
                                <ShoppingBag className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onRemoveFromList(list.id, p.id)}
                                className="p-1.5 text-slate-400 hover:text-rose-500"
                                title="Remove from list"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// 3. PRODUCT COMPARISON MODAL
interface CompareModalProps {
  open: boolean;
  compareIds: string[];
  onClose: () => void;
  onRemoveCompare: (id: string) => void;
  onAddToCart: (product: Product) => void;
  onLocateStore: (storeId: string, floor: FloorNumber, productId?: string) => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  open,
  compareIds,
  onClose,
  onRemoveCompare,
  onAddToCart,
  onLocateStore,
}) => {
  if (!open) return null;

  const products = compareIds
    .map((id) => MALL_PRODUCTS.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-violet-600" />
            <h2 className="font-display text-xl font-bold text-[#0B1228]">
              Product Comparison ({products.length}/3)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {products.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-500">
            Select up to 3 products using the compare icon on any product card.
          </p>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {products.map((p) => (
              <div key={p.id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => onRemoveCompare(p.id)}
                      className="text-xs font-medium text-slate-500 hover:text-rose-600"
                    >
                      Remove
                    </button>
                  </div>
                  <ProductVisual
                    image={p.image}
                    artworkType={p.artworkType}
                    colorHex={p.colorHex}
                    secondaryHex={p.secondaryHex}
                    alt={p.name}
                    className="mt-2 aspect-[4/3] w-full rounded-xl"
                  />
                  <p className="mt-3 text-[11px] font-semibold text-violet-700">{p.brand}</p>
                  <h3 className="mt-0.5 font-display text-sm font-bold text-[#0B1228]">{p.name}</h3>
                  <p className="mt-2 font-mono-tabular text-lg font-bold text-[#0B1228]">
                    {formatINR(p.price)}
                  </p>

                  <dl className="mt-3 space-y-2 border-t border-slate-200 pt-3 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Store</dt>
                      <dd className="font-semibold text-[#0B1228]">{p.storeName}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Floor</dt>
                      <dd className="font-semibold text-[#0B1228]">Floor {p.floor}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Rating</dt>
                      <dd className="font-mono-tabular font-semibold text-[#0B1228]">
                        ★ {p.rating.toFixed(1)} ({p.reviewCount})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Key Specs</dt>
                      <dd className="mt-1 space-y-0.5 text-slate-700">
                        {p.specs.map((sp) => (
                          <p key={sp}>· {sp}</p>
                        ))}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-4 flex gap-2 border-t border-slate-200 pt-3">
                  <button
                    type="button"
                    onClick={() => onAddToCart(p)}
                    className="flex-1 rounded-lg bg-[#0B1228] py-2 text-xs font-semibold text-white"
                  >
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onLocateStore(p.storeId, p.floor, p.id);
                    }}
                    className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-[#0B1228] hover:border-cyan-500"
                    title="Find in Mall"
                  >
                    <MapPin className="h-3.5 w-3.5 text-cyan-600" />
                    Find in Mall
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// 4. CUSTOMER ACCOUNT MODAL (Demo Profile)
interface AccountModalProps {
  open: boolean;
  selectedMallId: string;
  wishlistCount: number;
  cartCount: number;
  orders: { id: string; date: string; total: number; itemsCount: number }[];
  onClose: () => void;
  onOpenOrders?: () => void;
}

export const CustomerAccountModal: React.FC<AccountModalProps> = ({
  open,
  selectedMallId,
  wishlistCount,
  cartCount,
  orders,
  onClose,
  onOpenOrders,
}) => {
  if (!open) return null;
  const mall = DEMO_MALLS.find((m) => m.id === selectedMallId) || DEMO_MALLS[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0B1228] text-cyan-300">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#0B1228]">Ananya Sharma (Demo Account)</h2>
              <p className="text-xs text-slate-500">MALLORA Insider · Preferred Mall: {mall.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
            <p className="font-mono-tabular text-lg font-bold text-[#0B1228]">1,450</p>
            <p className="text-[11px] text-slate-500">Demo Points</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
            <p className="font-mono-tabular text-lg font-bold text-[#0B1228]">{wishlistCount}</p>
            <p className="text-[11px] text-slate-500">Wishlisted</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
            <p className="font-mono-tabular text-lg font-bold text-[#0B1228]">{cartCount}</p>
            <p className="text-[11px] text-slate-500">In Cart</p>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#0B1228]">
              <Award className="h-4 w-4 text-violet-600" />
              Recent Mall Orders ({orders.length})
            </p>
            {onOpenOrders && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenOrders();
                }}
                className="text-xs font-semibold text-cyan-700 hover:text-cyan-800 hover:underline"
              >
                Track Live Orders &rarr;
              </button>
            )}
          </div>
          <div className="mt-2 space-y-2 max-h-56 overflow-y-auto pr-1">
            {orders.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
                No orders yet. Add products to cart and proceed to checkout!
              </p>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.id}
                  onClick={() => {
                    if (onOpenOrders) {
                      onClose();
                      onOpenOrders();
                    }
                  }}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs transition-colors hover:border-cyan-400 hover:bg-cyan-50/20"
                >
                  <div>
                    <p className="font-mono-tabular font-bold text-[#0B1228]">#{ord.id}</p>
                    <p className="text-[11px] text-slate-500">
                      {ord.date} · {ord.itemsCount} items · Tap to Track
                    </p>
                  </div>
                  <span className="font-mono-tabular font-bold text-violet-700">
                    {formatINR(ord.total)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <p className="mt-4 text-[11px] text-slate-400">
          Note: Account points, orders, and stock statuses represent local demo data for MALLORA.
        </p>
      </div>
    </div>
  );
};
