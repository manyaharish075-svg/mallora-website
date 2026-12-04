import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  Camera,
  Upload,
  X,
  SlidersHorizontal,
  AlertCircle,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import {
  MALL_STORES,
  GENERATED_IMAGES,
  ALL_PRODUCT_CATEGORIES,
  FloorNumber,
  formatINR,
} from '../data/mallData';
import { MALL_PRODUCTS, Product } from '../data/productsData';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';

interface ProductFinderViewProps {
  initialCategory?: string | null;
  initialSearch?: string | null;
  initialStoreFilter?: string | null;
  openVisualSearchInitially?: boolean;
  wishlistIds: string[];
  compareIds: string[];
  onClearInitialFilters?: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onToggleCompare: (productId: string) => void;
  onLocateStore: (storeId: string, floor: FloorNumber, productId?: string) => void;
}

type BudgetBand = 'all' | 'under1000' | '1000to2500' | '2500to6000' | '6000to15000' | 'above15000';

const BUDGET_BANDS: { id: BudgetBand; label: string }[] = [
  { id: 'all', label: 'All Budgets' },
  { id: 'under1000', label: 'Under ₹1,000' },
  { id: '1000to2500', label: '₹1,000 – ₹2,500' },
  { id: '2500to6000', label: '₹2,500 – ₹6,000' },
  { id: '6000to15000', label: '₹6,000 – ₹15,000' },
  { id: 'above15000', label: 'Above ₹15,000' },
];

interface VisualSearchResult {
  detectedItem: string;
  styleSummary: string;
  matchReason: string;
  productIds: string[];
}

export const ProductFinderView: React.FC<ProductFinderViewProps> = ({
  initialCategory,
  initialSearch,
  initialStoreFilter,
  openVisualSearchInitially,
  wishlistIds,
  compareIds,
  onClearInitialFilters,
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
  onToggleCompare,
  onLocateStore,
}) => {
  const [query, setQuery] = useState(initialSearch || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'All');
  const [budgetBand, setBudgetBand] = useState<BudgetBand>('all');
  const [floorFilter, setFloorFilter] = useState<'all' | FloorNumber>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [pageSize, setPageSize] = useState<number>(24);

  // Visual AI Search State
  const [visualOpen, setVisualOpen] = useState(Boolean(openVisualSearchInitially));
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [visualNote, setVisualNote] = useState('');
  const [visualLoading, setVisualLoading] = useState(false);
  const [visualError, setVisualError] = useState<string | null>(null);
  const [visualResult, setVisualResult] = useState<VisualSearchResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialCategory) setSelectedCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    if (initialSearch !== undefined && initialSearch !== null) setQuery(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    if (openVisualSearchInitially) setVisualOpen(true);
  }, [openVisualSearchInitially]);

  const activeStore = initialStoreFilter
    ? MALL_STORES.find((s) => s.id === initialStoreFilter) ?? null
    : null;

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = MALL_PRODUCTS.filter((p) => {
      if (initialStoreFilter && p.storeId !== initialStoreFilter) return false;
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (floorFilter !== 'all' && p.floor !== floorFilter) return false;

      if (budgetBand === 'under1000' && p.price > 1000) return false;
      if (budgetBand === '1000to2500' && (p.price < 1000 || p.price > 2500)) return false;
      if (budgetBand === '2500to6000' && (p.price < 2500 || p.price > 6000)) return false;
      if (budgetBand === '6000to15000' && (p.price < 6000 || p.price > 15000)) return false;
      if (budgetBand === 'above15000' && p.price <= 15000) return false;

      if (q) {
        const hay = `${p.name} ${p.brand} ${p.storeName} ${p.category} ${p.description} ${p.specs.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    return [...list].sort(
      (a, b) =>
        Number(Boolean(b.trending || b.bestseller)) -
        Number(Boolean(a.trending || a.bestseller))
    );
  }, [query, selectedCategory, budgetBand, floorFilter, sortBy, initialStoreFilter]);

  const visibleProducts = filteredProducts.slice(0, pageSize);

  const visualMatchedProducts = useMemo(() => {
    if (!visualResult) return [];
    return visualResult.productIds
      .map((id) => MALL_PRODUCTS.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
  }, [visualResult]);

  const runVisualSearchRequest = async (dataUrl: string, mimeType: string, note: string) => {
    setPreviewDataUrl(dataUrl);
    setVisualLoading(true);
    setVisualError(null);
    setVisualResult(null);

    try {
      const resp = await fetch('/api/ai/visual-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: dataUrl,
          mimeType,
          note,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setVisualError(data.error || 'Visual search failed. Please try again.');
        return;
      }
      setVisualResult(data);
    } catch {
      setVisualError('Network error while contacting visual search service.');
    } finally {
      setVisualLoading(false);
    }
  };

  const handleFileSelected = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setVisualError('Please select a PNG, JPG, or WEBP image file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (result) {
        runVisualSearchRequest(result, file.type, visualNote);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSampleImageSearch = async (imageUrl: string, label: string) => {
    setVisualLoading(true);
    setVisualError(null);
    setVisualResult(null);
    try {
      const res = await fetch(imageUrl);
      const blob = await res.blob();
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = typeof reader.result === 'string' ? reader.result : '';
        if (dataUrl) {
          runVisualSearchRequest(dataUrl, blob.type || 'image/jpeg', label);
        }
      };
      reader.readAsDataURL(blob);
    } catch {
      setVisualError('Could not load sample photo.');
      setVisualLoading(false);
    }
  };

  const resetAllFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setBudgetBand('all');
    setFloorFilter('all');
    setSortBy('featured');
    onClearInitialFilters?.();
  };

  return (
    <div className="space-y-6 pb-16 pt-2">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#B9C9FF]/70 bg-gradient-to-r from-[#DDF3FF]/75 via-[#F3F0FF]/80 to-[#FFE0EC]/75 p-6 shadow-xs md:flex-row md:items-center">
        <div>
          <p className="text-xs font-bold text-[#4F46E5]">
            MALLORA Demo Catalogue · {MALL_PRODUCTS.length} Products Across 19 Categories
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#243B70] sm:text-3xl">
            Product Finder &amp; Visual AI Search
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setVisualOpen((v) => !v)}
          className={`flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
            visualOpen
              ? 'bg-[#243B70] text-white shadow-sm'
              : 'border border-[#B9C9FF] bg-white text-[#243B70] hover:bg-[#DCD5FF]/40'
          }`}
        >
          <Camera className="h-4 w-4 text-[#4F46E5]" />
          {visualOpen ? 'Hide Visual AI Search' : 'Visual AI Photo Search'}
        </button>
      </div>

      {/* Store Filter Banner */}
      {activeStore && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#B9C9FF] bg-[#DDF3FF]/60 px-4 py-3 text-xs font-medium text-[#243B70]">
          <span>
            Showing demo catalogue from <strong>{activeStore.name}</strong> · Floor {activeStore.floor} ({activeStore.unit})
          </span>
          <button
            type="button"
            onClick={onClearInitialFilters}
            className="flex items-center gap-1 font-bold text-[#4F46E5] hover:underline"
          >
            <X className="h-3.5 w-3.5" /> Show all 42 stores
          </button>
        </div>
      )}

      {/* Visual AI Search Panel */}
      {visualOpen && (
        <section className="rounded-3xl border border-[#B9C9FF] bg-gradient-to-br from-white via-[#DCD5FF]/35 to-[#DDF3FF]/45 p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#B9C9FF]/50 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#4F46E5]" />
              <h2 className="font-display text-base font-bold text-[#243B70]">
                Gemini Visual AI Product Finder
              </h2>
            </div>
            {previewDataUrl && (
              <button
                type="button"
                onClick={() => {
                  setPreviewDataUrl(null);
                  setVisualResult(null);
                  setVisualError(null);
                }}
                className="text-xs font-semibold text-[#243B70]/65 hover:text-[#243B70]"
              >
                Clear Photo
              </button>
            )}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleFileSelected(e.target.files?.[0])}
                className="hidden"
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFileSelected(e.dataTransfer.files?.[0]);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
                }}
                className="flex min-h-[170px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#B9C9FF] bg-white p-4 text-center transition-colors hover:border-[#4F46E5]"
              >
                {previewDataUrl ? (
                  <img
                    src={previewDataUrl}
                    alt="Uploaded visual search preview"
                    className="max-h-36 rounded-lg object-contain"
                  />
                ) : (
                  <>
                    <Upload className="h-7 w-7 text-[#4F46E5]" />
                    <p className="mt-2 text-xs font-bold text-[#243B70]">
                      Upload or drop any product image
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#243B70]/65">
                      Sneakers, watch, blazer, bag, headphones, or decor
                    </p>
                  </>
                )}
              </div>

              <input
                type="text"
                value={visualNote}
                onChange={(e) => setVisualNote(e.target.value)}
                placeholder="Optional note: e.g., under ₹5,000 or matte navy"
                className="h-9 w-full rounded-xl border border-[#B9C9FF] bg-white px-3 text-xs text-[#243B70] focus:border-[#4F46E5] focus:outline-none"
              />

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSampleImageSearch(GENERATED_IMAGES.sneakers, 'Slate grey suede sneakers')}
                  className="rounded-lg border border-[#B9C9FF]/70 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#243B70] hover:bg-[#DDF3FF]/50"
                >
                  Try Sneakers Photo
                </button>
                <button
                  type="button"
                  onClick={() => handleSampleImageSearch(GENERATED_IMAGES.bagsLuggage, 'Leather tote & cabin suitcase')}
                  className="rounded-lg border border-[#B9C9FF]/70 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#243B70] hover:bg-[#FFE0EC]/50"
                >
                  Try Bags Photo
                </button>
                <button
                  type="button"
                  onClick={() => handleSampleImageSearch(GENERATED_IMAGES.watch, 'Blue dial chronograph watch')}
                  className="rounded-lg border border-[#B9C9FF]/70 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#243B70] hover:bg-[#DCD5FF]/50"
                >
                  Try Watch Photo
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-center lg:col-span-7">
              {visualLoading && (
                <div className="rounded-xl border border-[#B9C9FF]/60 bg-white p-8 text-center">
                  <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-[#4F46E5] border-t-transparent" />
                  <p className="mt-3 text-xs font-semibold text-[#243B70]">
                    Gemini AI is matching visual features across {MALL_PRODUCTS.length} demo items...
                  </p>
                </div>
              )}

              {visualError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                    <div>
                      <p className="font-bold">Visual Search Notice</p>
                      <p className="mt-0.5">{visualError}</p>
                    </div>
                  </div>
                </div>
              )}

              {visualResult && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-[#B9C9FF] bg-white p-3.5">
                    <p className="text-xs font-bold text-[#4F46E5]">
                      Detected: {visualResult.detectedItem}
                    </p>
                    <p className="mt-1 text-xs text-[#243B70]">{visualResult.matchReason}</p>
                    <p className="mt-0.5 text-[11px] text-[#243B70]/65">{visualResult.styleSummary}</p>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {visualMatchedProducts.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center gap-3 rounded-xl border border-[#B9C9FF]/60 bg-white p-2.5"
                      >
                        <ProductVisual
                          image={p.image}
                          artworkType={p.artworkType}
                          colorHex={p.colorHex}
                          secondaryHex={p.secondaryHex}
                          alt={p.name}
                          className="h-14 w-14 shrink-0 rounded-lg"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[10px] font-medium text-[#243B70]/60">
                            {p.storeName} · Floor {p.floor}
                          </p>
                          <button
                            type="button"
                            onClick={() => onSelectProduct(p)}
                            className="truncate text-left text-xs font-bold text-[#243B70] hover:text-[#4F46E5]"
                          >
                            {p.name}
                          </button>
                          <p className="font-mono-tabular text-xs font-bold text-[#4F46E5]">
                            {formatINR(p.price)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!visualLoading && !visualError && !visualResult && (
                <div className="rounded-xl border border-[#B9C9FF]/60 bg-white/85 p-8 text-center text-xs text-[#243B70]/70">
                  Upload a product photograph or click one of the sample buttons on the left to find visually similar mall items.
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Search & Filter Controls */}
      <section className="space-y-3 rounded-2xl border border-[#B9C9FF]/70 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#243B70]/50" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, brands, stores, specs..."
              className="h-10 w-full rounded-xl border border-[#B9C9FF] bg-[#F5F9FF] pl-10 pr-4 text-sm text-[#243B70] placeholder:text-[#243B70]/45 focus:border-[#4F46E5] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[#4F46E5]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                aria-label="Sort products"
                className="h-10 rounded-xl border border-[#B9C9FF] bg-[#F5F9FF] px-3 text-xs font-semibold text-[#243B70] focus:border-[#4F46E5] focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>

            <div className="flex items-center gap-1 rounded-xl border border-[#B9C9FF]/70 bg-[#F5F9FF] p-1">
              {(['all', 1, 2, 3] as const).map((fl) => (
                <button
                  key={String(fl)}
                  type="button"
                  onClick={() => setFloorFilter(fl)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                    floorFilter === fl
                      ? 'bg-[#243B70] text-white'
                      : 'text-[#243B70]/75 hover:text-[#243B70]'
                  }`}
                >
                  {fl === 'all' ? 'All Floors' : `Floor ${fl}`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 19 Categories Scrollable Pills */}
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-[#B9C9FF]/40 pt-3 pb-1">
          {(['All', ...ALL_PRODUCT_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setPageSize(24);
              }}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-[#DDF3FF] via-[#DCD5FF] to-[#FFE0EC] border border-[#B9C9FF] text-[#243B70]'
                  : 'bg-[#F5F9FF] text-[#243B70]/80 hover:bg-[#DDF3FF]/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Budget Bands & Count */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#B9C9FF]/40 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-semibold text-[#243B70]/65">Budget:</span>
            {BUDGET_BANDS.map((band) => (
              <button
                key={band.id}
                type="button"
                onClick={() => setBudgetBand(band.id)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  budgetBand === band.id
                    ? 'bg-[#243B70] text-white'
                    : 'bg-[#F5F9FF] text-[#243B70]/80 hover:bg-[#DCD5FF]/50'
                }`}
              >
                {band.label}
              </button>
            ))}
          </div>

          <span className="font-mono-tabular text-xs font-semibold text-[#243B70]/70">
            Showing {visibleProducts.length} of {filteredProducts.length} items
          </span>
        </div>
      </section>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-[#B9C9FF]/70 bg-white p-12 text-center">
          <p className="font-display text-lg font-bold text-[#243B70]">No matching products found</p>
          <p className="mt-1 text-sm text-[#243B70]/70">Try clearing your search or widening your budget filter.</p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#243B70] px-4 py-2 text-xs font-semibold text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {visibleProducts.map((product) => (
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

          {visibleProducts.length < filteredProducts.length && (
            <div className="pt-4 text-center">
              <button
                type="button"
                onClick={() => setPageSize((s) => s + 24)}
                className="rounded-xl border border-[#B9C9FF] bg-white px-6 py-2.5 text-xs font-bold text-[#243B70] shadow-xs hover:bg-[#DDF3FF]/50"
              >
                Load More Products ({filteredProducts.length - visibleProducts.length} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
