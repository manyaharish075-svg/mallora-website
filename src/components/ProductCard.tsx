import React from 'react';
import { Heart, ShoppingBag, MapPin, Star, Scale, Eye } from 'lucide-react';
import { FloorNumber, formatINR } from '../data/mallData';
import { Product } from '../data/productsData';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  isCompared: boolean;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onToggleCompare: (productId: string) => void;
  onLocateStore: (storeId: string, floor: FloorNumber, productId?: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  isCompared,
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
  onToggleCompare,
  onLocateStore,
}) => {
  const discountPct = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-xl">
      {/* Studio Image Area */}
      <div className="relative border-b border-slate-100 bg-white">
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className="block w-full text-left focus:outline-none"
          aria-label={`View details for ${product.name}`}
        >
          <ProductVisual
            image={product.image}
            artworkType={product.artworkType}
            colorHex={product.colorHex}
            secondaryHex={product.secondaryHex}
            alt={product.name}
            className="aspect-[4/3] w-full transition-transform duration-300 group-hover:scale-105"
          />
        </button>

        {/* Top-Left Discount Percentage Badge */}
        {discountPct > 0 && (
          <span className="absolute left-2.5 top-2.5 z-10 rounded-lg bg-gradient-to-r from-pink-500 to-purple-600 px-2.5 py-1 font-mono-tabular text-[11px] font-extrabold text-white shadow-md">
            {discountPct}% OFF
          </span>
        )}

        {/* Top-Right Interactive Controls: Compare & Wishlist */}
        <div className="absolute right-2.5 top-2.5 z-10 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleCompare(product.id)}
            className={`flex h-8 w-8 items-center justify-center rounded-lg border backdrop-blur-sm transition-colors ${
              isCompared
                ? 'border-violet-600 bg-violet-600 text-white'
                : 'border-slate-200/90 bg-white/95 text-slate-600 hover:border-violet-400 hover:text-violet-700'
            }`}
            aria-label={isCompared ? `Remove ${product.name} from compare` : `Compare ${product.name}`}
            title="Compare product"
          >
            <Scale className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            className={`flex h-8 w-8 items-center justify-center rounded-lg border backdrop-blur-sm transition-colors ${
              isWishlisted
                ? 'border-rose-500 bg-rose-500 text-white'
                : 'border-slate-200/90 bg-white/95 text-slate-600 hover:border-rose-400 hover:text-rose-500'
            }`}
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            title="Add to Wishlist"
          >
            <Heart className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Product Body */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[11px] font-bold uppercase tracking-wide text-violet-700">
              {product.brand}
            </span>
            <span className="flex shrink-0 items-center gap-1 font-mono-tabular text-[11px] font-semibold text-[#0B1228]">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              {product.rating.toFixed(1)}
              <span className="font-normal text-slate-400">({product.reviewCount})</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSelectProduct(product)}
            className="mt-1 line-clamp-2 text-left font-display text-sm font-semibold leading-snug text-[#0B1228] transition-colors hover:text-violet-700"
          >
            {product.name}
          </button>

          <p className="mt-1.5 flex items-center gap-1 truncate text-xs font-medium text-slate-500">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-cyan-600" />
            <span className="truncate">{product.storeName} · Floor {product.floor}</span>
          </p>
        </div>

        <div className="mt-3.5 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="font-mono-tabular text-base font-bold text-[#0B1228]">
              {formatINR(product.price)}
            </span>
            {product.originalPrice && (
              <>
                <span className="font-mono-tabular text-xs text-slate-400 line-through">
                  {formatINR(product.originalPrice)}
                </span>
                {discountPct > 0 && (
                  <span className="font-mono-tabular text-[11px] font-semibold text-emerald-700">
                    ({discountPct}% off · Demo)
                  </span>
                )}
              </>
            )}
          </div>

          <div className="mt-3 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => onAddToCart(product)}
              className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 px-3 py-2 text-xs font-bold text-white shadow-md transition-all hover:opacity-95 hover:shadow-lg whitespace-nowrap"
            >
              <ShoppingBag className="h-4 w-4 text-cyan-200" />
              Add to Cart
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onSelectProduct(product)}
                className="flex min-h-[34px] items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#0B1228] transition-colors hover:border-violet-400 hover:text-violet-700 whitespace-nowrap"
              >
                <Eye className="h-3.5 w-3.5 text-violet-600" />
                View Details
              </button>
              <button
                type="button"
                onClick={() => onLocateStore(product.storeId, product.floor, product.id)}
                className="flex min-h-[34px] items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-[#0B1228] transition-colors hover:border-cyan-500 hover:bg-cyan-50 whitespace-nowrap"
                aria-label={`View ${product.storeName} on Mall Map for ${product.name}`}
              >
                <MapPin className="h-3.5 w-3.5 text-cyan-600" />
                View Store
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};
