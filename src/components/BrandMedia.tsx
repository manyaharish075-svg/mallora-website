import React, { useState } from 'react';
import { StoreBrandLogo } from './BrandLogo';

export type BrandAssetKey =
  | 'mcdonalds'
  | 'kfc'
  | 'dominos'
  | 'pizza-hut'
  | 'burger-king'
  | 'starbucks'
  | 'subway'
  | 'ccd'
  | 'haldirams'
  | 'barbeque-nation'
  | 'chaayos'
  | 'pvr-inox'
  | 'cinepolis'
  | 'timezone'
  | 'bowling-alley'
  | 'kids-zone';

interface BrandLogoProps {
  brandKey: BrandAssetKey;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

export const BrandLogoMark: React.FC<BrandLogoProps> = ({ brandKey, size = 'md' }) => {
  return (
    <StoreBrandLogo
      storeId={brandKey}
      size={size}
      className="shadow-md ring-2 ring-white/95"
    />
  );
};

interface VenueVisualProps {
  image?: string;
  brandKey: BrandAssetKey;
  title: string;
  className?: string;
}

const FALLBACK_VENUE_PHOTO = '/src/assets/images/dining_rooftop_bistro_1796305846483.jpg';

export const VenueVisual: React.FC<VenueVisualProps> = ({
  image,
  brandKey: _brandKey,
  title,
  className = 'aspect-video w-full',
}) => {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = !image || failed ? FALLBACK_VENUE_PHOTO : image;

  return (
    <div className={`relative overflow-hidden bg-slate-900 ${className}`}>
      <img
        src={resolvedSrc}
        alt={title}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => {
          if (!failed) setFailed(true);
        }}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
    </div>
  );
};

interface MoviePosterProps {
  posterImage?: string;
  title: string;
  genre: string;
  gradient: string;
  accent?: string;
  formatLabel: string;
  ratingLabel?: string;
  status?: 'now_showing' | 'coming_soon';
  compact?: boolean;
}

export const MoviePosterVisual: React.FC<MoviePosterProps> = ({
  posterImage,
  title,
  genre,
  gradient,
  formatLabel,
  ratingLabel,
  status = 'now_showing',
  compact = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={`group/poster relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-gradient-to-b ${gradient} text-white shadow-lg ring-1 ring-white/15`}
    >
      {posterImage && !imgFailed ? (
        <img
          src={posterImage}
          alt={`${title} original movie poster`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 group-hover/poster:scale-105"
        />
      ) : (
        <div className={`flex h-full w-full items-end bg-gradient-to-b ${gradient} p-4`}>
          <p className="font-display text-sm font-extrabold text-white">{title}</p>
        </div>
      )}

      {/* Subtle Theatrical Vignette */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-black/35" />

      {/* Top Rating & Status Overlay */}
      {!compact && (
        <div className="absolute left-2.5 right-2.5 top-2.5 flex items-center justify-between gap-1.5">
          <span className="rounded-md bg-black/70 px-2 py-0.5 font-mono-tabular text-[10px] font-extrabold tracking-wide text-amber-300 backdrop-blur-sm ring-1 ring-amber-300/30">
            {formatLabel}
          </span>
          {ratingLabel && (
            <span className="rounded-md bg-white/95 px-1.5 py-0.5 font-mono-tabular text-[10px] font-black text-slate-950 shadow-sm">
              {ratingLabel}
            </span>
          )}
        </div>
      )}

      {/* Coming Soon Banner */}
      {status === 'coming_soon' && !compact && (
        <div className="absolute left-2.5 top-10">
          <span className="rounded-md bg-gradient-to-r from-pink-600 to-purple-600 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow">
            Coming Soon
          </span>
        </div>
      )}

      {/* Theatrical Title Typography Lockup */}
      {!compact && (
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-amber-300/95 drop-shadow">
            {genre} · Demo Feature
          </p>
          <h4 className="mt-0.5 font-display text-base font-extrabold leading-tight tracking-tight text-white drop-shadow-md">
            {title}
          </h4>
        </div>
      )}
    </div>
  );
};
