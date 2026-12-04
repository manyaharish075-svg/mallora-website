import React, { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { ProductArtworkType } from '../data/productsData';

interface ProductVisualProps {
  image?: string;
  artworkType?: ProductArtworkType;
  colorHex?: string;
  secondaryHex?: string;
  alt: string;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  image,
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
      <div className={`relative flex items-center justify-center overflow-hidden bg-white ${className}`}>
        {!loaded && (
          <div
            aria-hidden="true"
            className="absolute inset-0 animate-pulse bg-gradient-to-r from-slate-100 via-slate-50 to-slate-100"
          />
        )}
        <img
          src={image}
          alt={alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => setImgError(true)}
          className={`relative z-[1] h-full w-full object-contain p-2 transition-all duration-300 group-hover:scale-[1.03] ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center gap-1.5 overflow-hidden bg-slate-50 px-3 text-center ${className}`}
      role="img"
      aria-label={alt}
    >
      <ImageOff className="h-6 w-6 text-slate-300" />
      <span className="line-clamp-1 text-[10px] font-medium text-slate-400">
        Image unavailable
      </span>
    </div>
  );
};
