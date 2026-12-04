export interface PastelScheme {
  id: 'sky' | 'lavender' | 'blush' | 'mint' | 'yellow' | 'peach' | 'periwinkle';
  bg: string;
  tint: string;
  border: string;
  hoverBorder: string;
  badgeBg: string;
  badgeText: string;
  iconBg: string;
  shadow: string;
  accentHex: string;
}

export const PASTEL_SCHEMES: PastelScheme[] = [
  {
    id: 'sky',
    bg: 'bg-[#DDF3FF]',
    tint: 'bg-[#F0F9FF]',
    border: 'border-[#B6E2FC]',
    hoverBorder: 'hover:border-[#6CC4FA]',
    badgeBg: 'bg-[#DDF3FF]',
    badgeText: 'text-[#164E8A]',
    iconBg: 'bg-[#DDF3FF]',
    shadow: 'shadow-[0_10px_28px_-10px_rgba(120,185,245,0.45)]',
    accentHex: '#38BDF8',
  },
  {
    id: 'lavender',
    bg: 'bg-[#DCD5FF]',
    tint: 'bg-[#F3F0FF]',
    border: 'border-[#C6BAFF]',
    hoverBorder: 'hover:border-[#9B87FF]',
    badgeBg: 'bg-[#DCD5FF]',
    badgeText: 'text-[#3B267D]',
    iconBg: 'bg-[#DCD5FF]',
    shadow: 'shadow-[0_10px_28px_-10px_rgba(167,139,250,0.42)]',
    accentHex: '#8B5CF6',
  },
  {
    id: 'blush',
    bg: 'bg-[#FFE0EC]',
    tint: 'bg-[#FFF2F7]',
    border: 'border-[#FFC0D8]',
    hoverBorder: 'hover:border-[#F88BB6]',
    badgeBg: 'bg-[#FFE0EC]',
    badgeText: 'text-[#8F1D4E]',
    iconBg: 'bg-[#FFE0EC]',
    shadow: 'shadow-[0_10px_28px_-10px_rgba(244,143,177,0.42)]',
    accentHex: '#EC4899',
  },
  {
    id: 'mint',
    bg: 'bg-[#D7F7E8]',
    tint: 'bg-[#EEFCF5]',
    border: 'border-[#A7E9CA]',
    hoverBorder: 'hover:border-[#5CD39E]',
    badgeBg: 'bg-[#D7F7E8]',
    badgeText: 'text-[#0F5D42]',
    iconBg: 'bg-[#D7F7E8]',
    shadow: 'shadow-[0_10px_28px_-10px_rgba(110,231,183,0.42)]',
    accentHex: '#10B981',
  },
  {
    id: 'yellow',
    bg: 'bg-[#FFF0C2]',
    tint: 'bg-[#FFF9E6]',
    border: 'border-[#F7DA82]',
    hoverBorder: 'hover:border-[#F0B429]',
    badgeBg: 'bg-[#FFF0C2]',
    badgeText: 'text-[#7A4B00]',
    iconBg: 'bg-[#FFF0C2]',
    shadow: 'shadow-[0_10px_28px_-10px_rgba(251,191,36,0.38)]',
    accentHex: '#F59E0B',
  },
  {
    id: 'peach',
    bg: 'bg-[#FFBFA8]',
    tint: 'bg-[#FFF2EC]',
    border: 'border-[#FFCBB8]',
    hoverBorder: 'hover:border-[#FF9671]',
    badgeBg: 'bg-[#FFE2D6]',
    badgeText: 'text-[#8C2F12]',
    iconBg: 'bg-[#FFE0D4]',
    shadow: 'shadow-[0_10px_28px_-10px_rgba(255,154,118,0.42)]',
    accentHex: '#F97316',
  },
  {
    id: 'periwinkle',
    bg: 'bg-[#B9C9FF]',
    tint: 'bg-[#EEF2FF]',
    border: 'border-[#B9C9FF]',
    hoverBorder: 'hover:border-[#7B95FF]',
    badgeBg: 'bg-[#DCE4FF]',
    badgeText: 'text-[#243B70]',
    iconBg: 'bg-[#DCE4FF]',
    shadow: 'shadow-[0_10px_28px_-10px_rgba(129,140,248,0.42)]',
    accentHex: '#6366F1',
  },
];

export function getPastelScheme(keyOrIndex: number | string): PastelScheme {
  if (typeof keyOrIndex === 'number') {
    return PASTEL_SCHEMES[Math.abs(keyOrIndex) % PASTEL_SCHEMES.length];
  }
  let hash = 0;
  for (let i = 0; i < keyOrIndex.length; i += 1) {
    hash = (hash * 31 + keyOrIndex.charCodeAt(i)) >>> 0;
  }
  return PASTEL_SCHEMES[hash % PASTEL_SCHEMES.length];
}

export function getCategoryPastelTint(category: string): string {
  const c = category.toLowerCase();
  if (c.includes('women') || c.includes('beauty') || c.includes('perfume')) {
    return 'bg-[#FFF2F7]';
  }
  if (c.includes('electronic') || c.includes('smartphone') || c.includes('watch')) {
    return 'bg-[#F0F9FF]';
  }
  if (c.includes('sneaker') || c.includes('sport') || c.includes('grocery')) {
    return 'bg-[#EEFCF5]';
  }
  if (c.includes('jewel') || c.includes('gift') || c.includes('toy')) {
    return 'bg-[#F3F0FF]';
  }
  if (c.includes('home') || c.includes('kitchen') || c.includes('furniture')) {
    return 'bg-[#FFF9E6]';
  }
  if (c.includes('bag') || c.includes('book') || c.includes('kid')) {
    return 'bg-[#FFF2EC]';
  }
  return 'bg-[#EEF2FF]';
}
