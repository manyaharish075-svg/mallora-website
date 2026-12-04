import React, { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { ProductArtworkType } from '../data/productsData';

interface ProductVisualProps {
  image?: string;
  artworkType?: ProductArtworkType;
  colorHex?: string;
  secondaryHex?: string;
  bgTintClass?: string;
  alt: string;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  image,
  bgTintClass = 'bg-[#F0F9FF]',
  alt,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setImgError(false);
    setLoaded(false);
  }, [image]);

  if (image && !imgError) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden p-2.5 ${bgTintClass} ${className}`}
      >
        {!loaded && (
          <div
            aria-hidden="true"
            className="absolute inset-2.5 animate-pulse rounded-xl bg-gradient-to-r from-[#DDF3FF]/50 via-white/80 to-[#FFE0EC]/50"
          />
        )}
        <div className="relative z-[1] flex h-full w-full items-center justify-center overflow-hidden rounded-xl bg-white/95 shadow-2xs ring-1 ring-white/80">
          <img
            src={image}
            alt={alt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)}
            onError={() => setImgError(true)}
            className={`h-full w-full object-contain p-1.5 transition-transform duration-300 group-hover:scale-105 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center gap-1.5 overflow-hidden px-3 text-center ${bgTintClass} ${className}`}
      role="img"
      aria-label={alt}
    >
      <ImageOff className="h-6 w-6 text-[#243B70]/40" />
      <span className="line-clamp-1 text-[10px] font-medium text-[#243B70]/60">
        Image unavailable
      </span>
    </div>
  );
};
