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
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold text-violet-700">
            MALLORA Demo Catalogue · {MALL_PRODUCTS.length} Products Across 19 Categories
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B1228] sm:text-3xl">
            Product Finder & Visual AI Search
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setVisualOpen((v) => !v)}
          className={`flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
            visualOpen
              ? 'bg-gradient-to-r from-cyan-500 to-violet-600 text-white shadow-sm'
              : 'border border-violet-300 bg-violet-50 text-violet-800 hover:bg-violet-100'
          }`}
        >
          <Camera className="h-4 w-4" />
          {visualOpen ? 'Hide Visual AI Search' : 'Visual AI Photo Search'}
        </button>
      </div>

      {/* Store Filter Banner */}
      {activeStore && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-300 bg-cyan-50 px-4 py-3 text-xs font-medium text-[#0B1228]">
          <span>
            Showing demo catalogue from <strong>{activeStore.name}</strong> · Floor {activeStore.floor} ({activeStore.unit})
          </span>
          <button
            type="button"
            onClick={onClearInitialFilters}
            className="flex items-center gap-1 font-bold text-cyan-800 hover:underline"
          >
            <X className="h-3.5 w-3.5" /> Show all 42 stores
          </button>
        </div>
      )}

      {/* Visual AI Search Panel */}
      {visualOpen && (
        <section className="rounded-2xl border border-violet-200 bg-gradient-to-br from-white via-violet-50/40 to-cyan-50/40 p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-violet-600" />
              <h2 className="font-display text-base font-bold text-[#0B1228]">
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
                className="text-xs font-medium text-slate-500 hover:text-[#0B1228]"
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
                className="flex min-h-[170px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-violet-300 bg-white p-4 text-center transition-colors hover:border-cyan-500"
              >
                {previewDataUrl ? (
                  <img
                    src={previewDataUrl}
                    alt="Uploaded visual search preview"
                    className="max-h-36 rounded-lg object-contain"
                  />
                ) : (
                  <>
                    <Upload className="h-7 w-7 text-violet-600" />
                    <p className="mt-2 text-xs font-semibold text-[#0B1228]">
                      Upload or drop any product image
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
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
                className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-[#0B1228] focus:border-violet-500 focus:outline-none"
              />

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSampleImageSearch(GENERATED_IMAGES.sneakers, 'Slate grey suede sneakers')}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-cyan-500"
                >
                  Try Sneakers Photo
                </button>
                <button
                  type="button"
                  onClick={() => handleSampleImageSearch(GENERATED_IMAGES.bagsLuggage, 'Leather tote & cabin suitcase')}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-cyan-500"
                >
                  Try Bags Photo
                </button>
                <button
                  type="button"
                  onClick={() => handleSampleImageSearch(GENERATED_IMAGES.watch, 'Blue dial chronograph watch')}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-cyan-500"
                >
                  Try Watch Photo
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-center lg:col-span-7">
              {visualLoading && (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                  <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-violet-600 border-t-transparent" />
                  <p className="mt-3 text-xs font-semibold text-[#0B1228]">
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
                  <div className="rounded-xl border border-cyan-200 bg-white p-3.5">
                    <p className="text-xs font-bold text-violet-700">
                      Detected: {visualResult.detectedItem}
                    </p>
                    <p className="mt-1 text-xs text-[#0B1228]">{visualResult.matchReason}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">{visualResult.styleSummary}</p>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {visualMatchedProducts.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5"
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
                          <p className="truncate text-[10px] font-medium text-slate-500">
                            {p.storeName} · Floor {p.floor}
                          </p>
                          <button
                            type="button"
                            onClick={() => onSelectProduct(p)}
                            className="truncate text-left text-xs font-bold text-[#0B1228] hover:text-violet-700"
                          >
                            {p.name}
                          </button>
                          <p className="font-mono-tabular text-xs font-bold text-cyan-700">
                            {formatINR(p.price)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!visualLoading && !visualError && !visualResult && (
                <div className="rounded-xl border border-slate-200 bg-white/80 p-8 text-center text-xs text-slate-500">
                  Upload a product photograph or click one of the sample buttons on the left to find visually similar mall items.
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Search & Filter Controls */}
      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, brands, stores, specs..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-[#0B1228] placeholder:text-slate-400 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                aria-label="Sort products"
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-[#0B1228] focus:border-violet-500 focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>

            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
              {(['all', 1, 2, 3] as const).map((fl) => (
                <button
                  key={String(fl)}
                  type="button"
                  onClick={() => setFloorFilter(fl)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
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
        </div>

        {/* 19 Categories Scrollable Pills */}
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-slate-100 pt-3 pb-1">
          {(['All', ...ALL_PRODUCT_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setPageSize(24);
              }}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[#0B1228] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Budget Bands & Count */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-slate-500">Budget:</span>
            {BUDGET_BANDS.map((band) => (
              <button
                key={band.id}
                type="button"
                onClick={() => setBudgetBand(band.id)}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  budgetBand === band.id
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {band.label}
              </button>
            ))}
          </div>

          <span className="font-mono-tabular text-xs font-medium text-slate-500">
            Showing {visibleProducts.length} of {filteredProducts.length} items
          </span>
        </div>
      </section>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <p className="font-display text-lg font-bold text-[#0B1228]">No matching products found</p>
          <p className="mt-1 text-sm text-slate-500">Try clearing your search or widening your budget filter.</p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0B1228] px-4 py-2 text-xs font-semibold text-white"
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
                className="rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-xs font-bold text-[#0B1228] shadow-xs hover:border-[#0B1228]"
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
