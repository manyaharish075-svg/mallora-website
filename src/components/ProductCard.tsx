import React from 'react';
import { Heart, ShoppingBag, MapPin, Star, Scale, Eye } from 'lucide-react';
import { FloorNumber, formatINR } from '../data/mallData';
import { Product } from '../data/productsData';
import { ProductVisual } from './ProductVisual';
import { getCategoryPastelTint, getPastelScheme } from '../utils/pastelTheme';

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

  const categoryTint = getCategoryPastelTint(product.category);
  const scheme = getPastelScheme(product.category);

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-300 hover:-translate-y-1 ${scheme.border} ${scheme.hoverBorder} ${scheme.shadow}`}
    >
      {/* Pastel Category Backdrop + Large Product Photo */}
      <div className="relative border-b border-[#EEF2FF]">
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
            bgTintClass={categoryTint}
            alt={product.name}
            className="aspect-[4/3] w-full"
          />
        </button>

        {/* Top-Left Colourful Discount Percentage Badge */}
        {discountPct > 0 && (
          <span className="absolute left-3.5 top-3.5 z-10 rounded-xl bg-gradient-to-r from-[#FF7597] via-[#8B5CF6] to-[#3B82F6] px-2.5 py-1 font-mono-tabular text-[11px] font-extrabold text-white shadow-sm">
            {discountPct}% OFF
          </span>
        )}

        {/* Top-Right Interactive Controls: Compare & Wishlist */}
        <div className="absolute right-3.5 top-3.5 z-10 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleCompare(product.id)}
            className={`flex h-8 w-8 items-center justify-center rounded-xl border backdrop-blur-sm transition-colors ${
              isCompared
                ? 'border-[#6366F1] bg-[#6366F1] text-white'
                : 'border-[#B9C9FF] bg-white/95 text-[#243B70] hover:bg-[#DCD5FF]'
            }`}
            aria-label={isCompared ? `Remove ${product.name} from compare` : `Compare ${product.name}`}
            title="Compare product"
          >
            <Scale className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            className={`flex h-8 w-8 items-center justify-center rounded-xl border backdrop-blur-sm transition-colors ${
              isWishlisted
                ? 'border-[#E11D48] bg-[#E11D48] text-white'
                : 'border-[#FFC0D8] bg-white/95 text-[#243B70] hover:bg-[#FFE0EC] hover:text-[#E11D48]'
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
            <span
              className={`truncate rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${scheme.badgeBg} ${scheme.badgeText}`}
            >
              {product.brand}
            </span>
            <span className="flex shrink-0 items-center gap-1 font-mono-tabular text-[11px] font-bold text-[#243B70]">
              <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
              {product.rating.toFixed(1)}
              <span className="font-normal text-[#243B70]/50">({product.reviewCount})</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSelectProduct(product)}
            className="mt-2 line-clamp-2 text-left font-display text-sm font-bold leading-snug text-[#243B70] transition-colors hover:text-[#4F46E5]"
          >
            {product.name}
          </button>

          <p className="mt-1.5 flex items-center gap-1 truncate text-xs font-medium text-[#243B70]/70">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#3B82F6]" />
            <span className="truncate">{product.storeName} · Floor {product.floor}</span>
          </p>
        </div>

        <div className="mt-3.5 border-t border-[#F0F4FF] pt-3">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="font-mono-tabular text-base font-extrabold text-[#243B70]">
              {formatINR(product.price)}
            </span>
            {product.originalPrice && (
              <>
                <span className="font-mono-tabular text-xs text-[#243B70]/45 line-through">
                  {formatINR(product.originalPrice)}
                </span>
                {discountPct > 0 && (
                  <span className="rounded-md bg-[#D7F7E8] px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-[#0F5D42]">
                    Save {discountPct}%
                  </span>
                )}
              </>
            )}
          </div>

          <div className="mt-3 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => onAddToCart(product)}
              className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#3B82F6] via-[#6366F1] to-[#EC4899] px-3 py-2 text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-95 whitespace-nowrap"
            >
              <ShoppingBag className="h-4 w-4 text-[#DDF3FF]" />
              Add to Cart
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onSelectProduct(product)}
                className="flex min-h-[34px] items-center justify-center gap-1 rounded-xl border border-[#C6BAFF] bg-[#F3F0FF] px-2.5 py-1.5 text-[11px] font-semibold text-[#243B70] transition-colors hover:bg-[#DCD5FF] whitespace-nowrap"
              >
                <Eye className="h-3.5 w-3.5 text-[#4F46E5]" />
                View Details
              </button>
              <button
                type="button"
                onClick={() => onLocateStore(product.storeId, product.floor, product.id)}
                className="flex min-h-[34px] items-center justify-center gap-1 rounded-xl border border-[#B6E2FC] bg-[#F0F9FF] px-2.5 py-1.5 text-[11px] font-semibold text-[#243B70] transition-colors hover:bg-[#DDF3FF] whitespace-nowrap"
                aria-label={`View ${product.storeName} on Mall Map for ${product.name}`}
              >
                <MapPin className="h-3.5 w-3.5 text-[#0284C7]" />
                View Store
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};
