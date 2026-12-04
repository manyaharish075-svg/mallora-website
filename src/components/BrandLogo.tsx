import React, { useEffect, useState } from 'react';

export const STORE_LOGO_PATHS: Record<string, string> = {
  // 42 Mall Stores
  'max-fashion': '/assets/logos/max-fashion.svg',
  'reliance-trends': '/assets/logos/reliance-trends.svg',
  westside: '/assets/logos/westside.svg',
  zudio: '/assets/logos/zudio.svg',
  pantaloons: '/assets/logos/pantaloons.svg',
  lifestyle: '/assets/logos/lifestyle.svg',
  'shoppers-stop': '/assets/logos/shoppers-stop.svg',
  hm: '/assets/logos/hm.svg',
  aurelia: '/assets/logos/aurelia.svg',
  biba: '/assets/logos/biba.svg',
  manyavar: '/assets/logos/manyavar.svg',
  'allen-solly': '/assets/logos/allen-solly.svg',
  titan: '/assets/logos/titan.svg',
  tanishq: '/assets/logos/tanishq.svg',
  croma: '/assets/logos/croma.svg',
  'reliance-digital': '/assets/logos/reliance-digital.svg',
  'samsung-store': '/assets/logos/samsung-store.svg',
  'oneplus-store': '/assets/logos/oneplus-store.svg',
  bata: '/assets/logos/bata.svg',
  skechers: '/assets/logos/skechers.svg',
  adidas: '/assets/logos/adidas.svg',
  puma: '/assets/logos/puma.svg',
  nike: '/assets/logos/nike.svg',
  campus: '/assets/logos/campus.svg',
  decathlon: '/assets/logos/decathlon.svg',
  'home-centre': '/assets/logos/home-centre.svg',
  hamleys: '/assets/logos/hamleys.svg',
  crossword: '/assets/logos/crossword.svg',
  nykaa: '/assets/logos/nykaa.svg',
  sephora: '/assets/logos/sephora.svg',
  'pvr-cinemas': '/assets/logos/pvr-cinemas.svg',
  'forest-essentials': '/assets/logos/forest-essentials.svg',
  'malabar-gold': '/assets/logos/malabar-gold.svg',
  'kalyan-jewellers': '/assets/logos/kalyan-jewellers.svg',
  miniso: '/assets/logos/miniso.svg',
  'reliance-smart': '/assets/logos/reliance-smart.svg',
  starbucks: '/assets/logos/starbucks.svg',
  mcdonalds: '/assets/logos/mcdonalds.svg',
  kfc: '/assets/logos/kfc.svg',
  dominos: '/assets/logos/dominos.svg',
  chaayos: '/assets/logos/chaayos.svg',
  'timezone-arcade': '/assets/logos/timezone-arcade.svg',
  apple: '/assets/logos/apple.svg',

  // Dining, Café, Cinema & Entertainment Brand Keys
  'pizza-hut': '/assets/logos/pizza-hut.svg',
  'burger-king': '/assets/logos/burger-king.svg',
  subway: '/assets/logos/subway.svg',
  ccd: '/assets/logos/ccd.svg',
  haldirams: '/assets/logos/haldirams.svg',
  'barbeque-nation': '/assets/logos/barbeque-nation.svg',
  'pvr-inox': '/assets/logos/pvr-inox.svg',
  cinepolis: '/assets/logos/cinepolis.svg',
  timezone: '/assets/logos/timezone.svg',
  'bowling-alley': '/assets/logos/bowling-alley.svg',
  'kids-zone': '/assets/logos/kids-zone.svg',
};

const DISPLAY_NAMES: Record<string, string> = {
  mcdonalds: "McDonald's",
  kfc: 'KFC',
  dominos: "Domino's",
  'pizza-hut': 'Pizza Hut',
  'burger-king': 'Burger King',
  starbucks: 'Starbucks',
  subway: 'Subway',
  ccd: 'Café Coffee Day',
  haldirams: "Haldiram's",
  'barbeque-nation': 'Barbeque Nation',
  chaayos: 'Chaayos',
  'pvr-inox': 'PVR INOX',
  'pvr-cinemas': 'PVR INOX',
  cinepolis: 'Cinépolis',
  timezone: 'Timezone',
  'timezone-arcade': 'Timezone',
  'bowling-alley': 'Strike Bowling',
  'kids-zone': 'Fun City',
  apple: 'Apple',
};

export interface StoreBrandLogoProps {
  storeId: string;
  name?: string;
  accentColor?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const StoreBrandLogo: React.FC<StoreBrandLogoProps> = ({
  storeId,
  name,
  accentColor = '#243B70',
  size = 'md',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [storeId]);

  const logoSrc = STORE_LOGO_PATHS[storeId];
  const resolvedName = name || DISPLAY_NAMES[storeId] || storeId.replace(/-/g, ' ');

  const containerSize =
    size === 'xs'
      ? 'h-7 w-12 rounded-md p-0.5'
      : size === 'sm'
      ? 'h-10 w-[72px] rounded-lg p-1.5'
      : size === 'lg'
      ? 'h-14 w-28 rounded-xl p-1.5'
      : size === 'xl'
      ? 'h-16 w-32 rounded-2xl p-2'
      : 'h-12 w-24 rounded-xl p-1.5';

  if (!logoSrc || failed) {
    return (
      <div
        className={`${containerSize} flex shrink-0 items-center justify-center overflow-hidden border border-slate-200 bg-white px-2 text-center shadow-xs ${className}`}
        aria-label={`${resolvedName} logo`}
      >
        <span
          className="line-clamp-2 font-display text-[10px] font-extrabold leading-tight tracking-tight"
          style={{ color: accentColor }}
        >
          {resolvedName}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`${containerSize} flex shrink-0 items-center justify-center overflow-hidden border border-slate-200/90 bg-white shadow-xs ${className}`}
    >
      <img
        src={logoSrc}
        alt={`${resolvedName} official logo`}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        style={{ objectFit: 'contain' }}
        className="h-full w-full select-none object-contain"
      />
    </div>
  );
};
