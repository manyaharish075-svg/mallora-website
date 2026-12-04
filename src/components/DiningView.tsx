import React, { useEffect, useMemo, useState } from 'react';
import {
  Utensils,
  Film,
  Coffee,
  Gamepad2,
  MapPin,
  Clock,
  Star,
  Check,
  X,
  Users,
  Search,
  Sparkles,
  Leaf,
  Eye,
  Ticket,
  Info,
  Navigation,
  Calendar,
  Clapperboard,
  Armchair,
} from 'lucide-react';
import {
  DINING_VENUES,
  SAMPLE_MOVIES,
  DiningFilterCategory,
  DiningVenue,
  FloorNumber,
  SampleMovie,
  formatINR,
} from '../data/mallData';
import { BrandLogoMark, MoviePosterVisual, VenueVisual } from './BrandMedia';

interface DiningViewProps {
  onLocateStore: (storeId: string, floor: FloorNumber) => void;
  initialVenueId?: string | null;
  onConsumeInitialVenue?: () => void;
  initialMovieId?: string | null;
  onConsumeInitialMovie?: () => void;
}

const FILTER_TABS: ('All' | DiningFilterCategory)[] = [
  'All',
  'Restaurants',
  'Cafés',
  'Fast Food',
  'Cinema',
  'Entertainment',
];

const TAB_ICONS: Record<'All' | DiningFilterCategory, React.ReactNode> = {
  All: <Sparkles className="h-3.5 w-3.5" />,
  Restaurants: <Utensils className="h-3.5 w-3.5" />,
  Cafés: <Coffee className="h-3.5 w-3.5" />,
  'Fast Food': <Utensils className="h-3.5 w-3.5" />,
  Cinema: <Film className="h-3.5 w-3.5" />,
  Entertainment: <Gamepad2 className="h-3.5 w-3.5" />,
};

const SEAT_ROWS = [
  { row: 'A', tier: 'Gold Recliner', price: 680 },
  { row: 'B', tier: 'Gold Recliner', price: 680 },
  { row: 'C', tier: 'Prime', price: 450 },
  { row: 'D', tier: 'Prime', price: 450 },
  { row: 'E', tier: 'Classic', price: 320 },
] as const;

const SEAT_COLS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

const DEMO_OCCUPIED_SEATS = new Set(['B4', 'B5', 'C3', 'C4', 'D6', 'E2']);

function getSeatPrice(seatId: string): number {
  const rowChar = seatId.charAt(0);
  return SEAT_ROWS.find((r) => r.row === rowChar)?.price ?? 450;
}

export const DiningView: React.FC<DiningViewProps> = ({
  onLocateStore,
  initialVenueId,
  onConsumeInitialVenue,
  initialMovieId,
  onConsumeInitialMovie,
}) => {
  const [activeCategory, setActiveCategory] = useState<'All' | DiningFilterCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);

  const [detailVenue, setDetailVenue] = useState<DiningVenue | null>(null);
  const [detailMovie, setDetailMovie] = useState<SampleMovie | null>(null);

  // Cinema showcase filters
  const [movieStatusTab, setMovieStatusTab] = useState<'now_showing' | 'coming_soon'>('now_showing');
  const [selectedCinemaId, setSelectedCinemaId] = useState<'all' | 'dine-pvr-cinemas' | 'dine-cinepolis'>('all');
  const [movieSearch, setMovieSearch] = useState('');
  const [movieGenre, setMovieGenre] = useState<string>('All');

  // Booking & seat selection state
  const [bookingVenue, setBookingVenue] = useState<DiningVenue | null>(null);
  const [bookingMovie, setBookingMovie] = useState<SampleMovie | null>(null);
  const [guests, setGuests] = useState(2);
  const [selectedSlot, setSelectedSlot] = useState('7:15 PM');
  const [selectedSeats, setSelectedSeats] = useState<string[]>(['C5', 'C6']);
  const [guestName, setGuestName] = useState('');
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const [modalPosterFailed, setModalPosterFailed] = useState(false);

  useEffect(() => {
    if (initialVenueId) {
      const target = DINING_VENUES.find((v) => v.id === initialVenueId);
      if (target) {
        setActiveCategory('All');
        setSearchQuery('');
        setDetailVenue(target);
      }
      onConsumeInitialVenue?.();
    }
  }, [initialVenueId, onConsumeInitialVenue]);

  useEffect(() => {
    if (initialMovieId) {
      const targetMovie = SAMPLE_MOVIES.find((m) => m.id === initialMovieId);
      if (targetMovie) {
        setActiveCategory('Cinema');
        setMovieStatusTab(targetMovie.status);
        setModalPosterFailed(false);
        setDetailMovie(targetMovie);
      }
      onConsumeInitialMovie?.();
    }
  }, [initialMovieId, onConsumeInitialMovie]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (bookingVenue) {
          setBookingVenue(null);
        } else if (detailMovie) {
          setDetailMovie(null);
        } else if (detailVenue) {
          setDetailVenue(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bookingVenue, detailMovie, detailVenue]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchingVenues = useMemo(() => {
    return DINING_VENUES.filter((v) => {
      if (activeCategory !== 'All' && !v.filterCategories.includes(activeCategory)) {
        return false;
      }
      if (vegOnly && !v.vegFriendly) return false;
      if (!normalizedQuery) return true;

      const haystack = [
        v.name,
        v.cuisineOrExperience,
        v.wing,
        v.unitLabel,
        v.description,
        ...v.highlights,
        ...v.menuPreview.map((m) => `${m.item} ${m.category}`),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [activeCategory, vegOnly, normalizedQuery]);

  const foodDiningVenues = useMemo(
    () =>
      matchingVenues.filter(
        (v) => v.type === 'Restaurants' || v.type === 'Cafes'
      ),
    [matchingVenues]
  );

  const cinemaEntertainmentVenues = useMemo(
    () =>
      matchingVenues.filter(
        (v) => v.type === 'Cinemas' || v.type === 'Entertainment'
      ),
    [matchingVenues]
  );

  const cinemaVenues = useMemo(
    () => DINING_VENUES.filter((v) => v.type === 'Cinemas'),
    []
  );

  const availableMovieGenres = useMemo(() => {
    const genres = Array.from(new Set(SAMPLE_MOVIES.map((m) => m.genre)));
    return ['All', ...genres];
  }, []);

  const showMovieHub =
    activeCategory === 'All' ||
    activeCategory === 'Cinema' ||
    activeCategory === 'Entertainment';

  const matchingMovies = useMemo(() => {
    if (!showMovieHub) return [];
    const combinedQuery = (movieSearch.trim() || normalizedQuery).toLowerCase();

    return SAMPLE_MOVIES.filter((m) => {
      if (m.status !== movieStatusTab) return false;
      if (movieGenre !== 'All' && m.genre !== movieGenre) return false;
      if (selectedCinemaId !== 'all' && !m.theatreIds.includes(selectedCinemaId)) {
        return false;
      }
      if (!combinedQuery) return true;

      return `${m.title} ${m.genre} ${m.language} ${m.formatLabel} ${m.director} ${m.cast.join(' ')} pvr inox cinepolis movie cinema`
        .toLowerCase()
        .includes(combinedQuery);
    });
  }, [showMovieHub, movieStatusTab, movieGenre, selectedCinemaId, movieSearch, normalizedQuery]);

  const nowShowingCount = useMemo(
    () => SAMPLE_MOVIES.filter((m) => m.status === 'now_showing').length,
    []
  );
  const comingSoonCount = useMemo(
    () => SAMPLE_MOVIES.filter((m) => m.status === 'coming_soon').length,
    []
  );

  const openMovieDetails = (movie: SampleMovie) => {
    setModalPosterFailed(false);
    setDetailMovie(movie);
  };

  const openBooking = (
    venue: DiningVenue,
    movie: SampleMovie | null = null,
    slotOverride?: string
  ) => {
    const resolvedMovie =
      movie ??
      (venue.type === 'Cinemas'
        ? SAMPLE_MOVIES.find((m) => m.status === 'now_showing') || SAMPLE_MOVIES[0]
        : null);
    const theatreShowtimes = resolvedMovie
      ? resolvedMovie.cinemaShowtimes[venue.id] || resolvedMovie.sampleShowtimes
      : venue.showtimes || ['7:30 PM'];

    setDetailVenue(null);
    setDetailMovie(null);
    setBookingVenue(venue);
    setBookingMovie(resolvedMovie);
    setSelectedSlot(slotOverride || theatreShowtimes[0] || '7:30 PM');
    setSelectedSeats(['C5', 'C6']);
    setConfirmedRef(null);
  };

  const toggleSeatSelection = (seatId: string) => {
    if (DEMO_OCCUPIED_SEATS.has(seatId)) return;
    setSelectedSeats((prev) => {
      if (prev.includes(seatId)) {
        return prev.filter((id) => id !== seatId);
      }
      if (prev.length >= 6) {
        return [...prev.slice(1), seatId];
      }
      return [...prev, seatId];
    });
  };

  const selectedSeatsTotal = useMemo(
    () => selectedSeats.reduce((sum, id) => sum + getSeatPrice(id), 0),
    [selectedSeats]
  );

  const submitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (bookingVenue?.type === 'Cinemas' && bookingMovie && selectedSeats.length === 0) {
      return;
    }
    const ref = `MALL-${Math.floor(1000 + Math.random() * 9000)}`;
    setConfirmedRef(ref);
  };

  const resetFilters = () => {
    setActiveCategory('All');
    setSearchQuery('');
    setVegOnly(false);
    setMovieSearch('');
    setMovieGenre('All');
    setSelectedCinemaId('all');
  };

  const noMatches =
    foodDiningVenues.length === 0 &&
    cinemaEntertainmentVenues.length === 0 &&
    matchingMovies.length === 0;

  return (
    <div className="space-y-9 pb-16 pt-2">
      {/* Bright Luxury Pastel Level 3 Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[#FFCBB8] bg-gradient-to-br from-[#FFF0C2] via-[#FFE0EC] to-[#DCD5FF] p-6 text-[#243B70] shadow-[0_18px_40px_-18px_rgba(236,72,153,0.28)] sm:p-9">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#FFBFA8]/45 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-[#DDF3FF]/70 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#FFAD90] bg-white/90 px-3.5 py-1 text-xs font-bold text-[#8C2F12] shadow-2xs">
              <Sparkles className="h-3.5 w-3.5 text-[#F97316]" />
              Level 3 SkyDeck Food Court · Cafés · Multiplex &amp; Gaming Arena
            </p>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#243B70] sm:text-4xl">
              Food, Dining, Cinema &amp; Entertainment
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#243B70]/85 sm:text-base">
              Explore iconic global &amp; Indian dining favourites, specialty coffee bars, dual-laser IMAX &amp; VIP cinemas, bowling lanes, and kids’ adventure parks all on Floor 3.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:shrink-0">
            <div className="rounded-2xl border border-[#FFAD90] bg-white/90 px-4 py-3 shadow-xs">
              <p className="font-mono-tabular text-xl font-extrabold text-[#8C2F12]">11</p>
              <p className="text-[11px] font-bold text-[#243B70]/75">Dining &amp; Cafés</p>
            </div>
            <div className="rounded-2xl border border-[#C6BAFF] bg-white/90 px-4 py-3 shadow-xs">
              <p className="font-mono-tabular text-xl font-extrabold text-[#3B267D]">2</p>
              <p className="text-[11px] font-bold text-[#243B70]/75">Multiplexes</p>
            </div>
            <div className="rounded-2xl border border-[#FFC0D8] bg-white/90 px-4 py-3 shadow-xs">
              <p className="font-mono-tabular text-xl font-extrabold text-[#8F1D4E]">3</p>
              <p className="text-[11px] font-bold text-[#243B70]/75">Play &amp; Bowling</p>
            </div>
            <div className="rounded-2xl border border-[#A9DCFF] bg-white/90 px-4 py-3 shadow-xs">
              <p className="font-mono-tabular text-xl font-extrabold text-[#164E8A]">F3</p>
              <p className="text-[11px] font-bold text-[#243B70]/75">SkyDeck Level</p>
            </div>
          </div>
        </div>

        {/* Honest Sample Data Transparency Notice */}
        <div className="relative z-10 mt-6 flex flex-wrap items-center gap-2 rounded-2xl border border-[#F7DA82] bg-white/85 px-4 py-2.5 text-xs text-[#243B70]">
          <Info className="h-4 w-4 shrink-0 text-[#B45309]" />
          <span>
            <strong className="font-bold text-[#243B70]">Sample / Demo Preview:</strong> Menu highlights, sample price ranges, wait estimates, movie showtimes, and demo ticket/table reservations are illustrative previews until live restaurant &amp; cinema APIs are connected.
          </span>
        </div>
      </section>

      {/* Search & Category Filters */}
      <section className="rounded-2xl border border-[#FFCBB8] bg-white p-4 shadow-[0_10px_26px_-14px_rgba(249,115,22,0.18)] sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#EA580C]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search McDonald's, Haldiram's, Starbucks, PVR INOX, bowling, pizza..."
              aria-label="Search restaurants, cafes, movies, and entertainment"
              className="w-full rounded-xl border border-[#FFCBB8] bg-[#FFF9E6]/60 py-2.5 pl-10 pr-4 text-sm text-[#243B70] placeholder:text-[#243B70]/45 focus:border-[#F97316] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFE2D6]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setVegOnly((prev) => !prev)}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-bold transition-all ${
                vegOnly
                  ? 'border-[#0F5D42] bg-[#0F5D42] text-white shadow-sm'
                  : 'border-[#9EE7C6] bg-[#EEFCF5] text-[#0F5D42] hover:bg-[#D7F7E8]'
              }`}
            >
              <Leaf className="h-3.5 w-3.5" />
              Veg-Friendly {vegOnly ? 'On' : 'Only'}
            </button>

            <button
              type="button"
              onClick={() => onLocateStore('food-court', 3)}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#C6BAFF] bg-[#F3F0FF] px-3.5 py-2 text-xs font-bold text-[#3B267D] transition hover:bg-[#DCD5FF]"
            >
              <Navigation className="h-3.5 w-3.5 text-[#4F46E5]" />
              Navigate to Floor 3 Food Court
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#FFF0EA] pt-4">
          {FILTER_TABS.map((tab) => {
            const active = activeCategory === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveCategory(tab)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#F97316] via-[#EC4899] to-[#8B5CF6] text-white shadow-sm'
                    : 'border border-[#FFE2D6] bg-[#FFF9E6]/80 text-[#243B70] hover:bg-[#FFE2D6]'
                }`}
              >
                {TAB_ICONS[tab]}
                {tab}
              </button>
            );
          })}
        </div>
      </section>

      {/* Empty Search State */}
      {noMatches && (
        <div className="rounded-3xl border border-dashed border-[#FFCBB8] bg-white p-12 text-center shadow-sm">
          <Utensils className="mx-auto h-10 w-10 text-[#F97316]/60" />
          <h3 className="mt-3 font-display text-lg font-extrabold text-[#243B70]">
            No outlets or shows match your filter
          </h3>
          <p className="mt-1 text-sm text-[#243B70]/70">
            Try clearing your search or switching back to all dining &amp; entertainment categories.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EC4899] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* 1. Food & Dining Section (Warm Peach, Soft Yellow & Coral Accents) */}
      {foodDiningVenues.length > 0 && (
        <section
          aria-labelledby="food-dining-heading"
          className="space-y-5 rounded-3xl border border-[#FFCBB8] bg-gradient-to-br from-[#FFF9E6] via-[#FFF2EC] to-[#FFF2F7] p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#FFD6C6] pb-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#8C2F12]">
                1 · Food &amp; Dining Outlets
              </p>
              <h2
                id="food-dining-heading"
                className="mt-0.5 font-display text-2xl font-extrabold tracking-tight text-[#243B70]"
              >
                Restaurants, Fast Food &amp; Specialty Cafés
              </h2>
            </div>
            <p className="rounded-xl bg-white/90 px-3 py-1 font-mono-tabular text-xs font-bold text-[#7A4B00] border border-[#F7DA82]">
              Showing {foodDiningVenues.length} Floor 3 outlets · Sample menus &amp; estimates
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {foodDiningVenues.map((venue, idx) => {
              const headerTint =
                idx % 3 === 0
                  ? 'border-[#FFAD90] bg-[#FFF2EC]'
                  : idx % 3 === 1
                  ? 'border-[#F7DA82] bg-[#FFF9E6]'
                  : 'border-[#FFC0D8] bg-[#FFF2F7]';
              return (
                <article
                  key={venue.id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[#FFCBB8] bg-white shadow-[0_12px_28px_-14px_rgba(249,115,22,0.28)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  {/* Prominent Top Brand Logo Header */}
                  <div className={`flex items-center justify-between gap-3 border-b px-4 py-3 ${headerTint}`}>
                    <BrandLogoMark brandKey={venue.brandKey} size="md" />
                    <div className="flex flex-col items-end gap-1 text-right">
                      <div className="flex items-center gap-1.5">
                        {venue.vegFriendly && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#D7F7E8] px-2 py-0.5 text-[10px] font-bold text-[#0F5D42] ring-1 ring-[#9EE7C6]">
                            <Leaf className="h-3 w-3 text-[#0F5D42]" /> Veg
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#FFF0C2] px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-[#7A4B00] ring-1 ring-[#F7DA82]">
                          <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                          {venue.rating.toFixed(1)}
                        </span>
                      </div>
                      <span className="font-mono-tabular text-[11px] font-bold text-[#243B70]">
                        Floor {venue.floor} · {venue.storeId}
                      </span>
                    </div>
                  </div>

                  {/* Food Photo Header */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setDetailVenue(venue)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setDetailVenue(venue);
                      }
                    }}
                    className="relative cursor-pointer overflow-hidden"
                  >
                    <VenueVisual
                      image={venue.image}
                      brandKey={venue.brandKey}
                      title={`${venue.name} at MALLORA`}
                      className="aspect-video w-full"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#243B70]/80 via-[#243B70]/10 to-transparent" />

                    <div className="absolute bottom-3 left-4 right-4 text-white">
                      <h3 className="truncate font-display text-lg font-extrabold leading-tight drop-shadow">
                        {venue.name}
                      </h3>
                      <p className="truncate text-xs font-medium text-[#FFF0C2]">
                        {venue.cuisineOrExperience}
                      </p>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex min-w-0 items-center gap-1 font-bold text-[#8C2F12]">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#EA580C]" />
                        <span className="truncate">{venue.unitLabel}</span>
                      </span>
                    </div>

                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#243B70]/80">
                      {venue.description}
                    </p>

                    {/* Popular Menu Preview */}
                    <div className="mt-4 rounded-2xl border border-[#F7DA82]/80 bg-[#FFF9E6]/80 p-3">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#7A4B00]">
                        Popular Menu Preview (Sample)
                      </p>
                      <ul className="mt-1.5 space-y-1">
                        {venue.highlights.slice(0, 3).map((item) => (
                          <li
                            key={item}
                            className="flex items-center gap-1.5 text-xs font-semibold text-[#243B70]"
                          >
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F97316]" />
                            <span className="truncate">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Price Estimate & Wait Time */}
                    <div className="mt-4 flex items-center justify-between border-t border-[#FFF0EA] pt-3 font-mono-tabular text-xs">
                      <span className="rounded-lg bg-[#FFE2D6] px-2 py-0.5 font-extrabold text-[#8C2F12]">
                        {venue.priceNote}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#243B70]/70">
                        <Clock className="h-3.5 w-3.5 text-[#0F5D42]" />~{venue.waitTimeMins}m wait
                      </span>
                    </div>

                    {/* Card Actions */}
                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setDetailVenue(venue)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#F97316] via-[#EC4899] to-[#8B5CF6] px-3.5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View Details
                      </button>
                      <button
                        type="button"
                        onClick={() => openBooking(venue)}
                        className="rounded-xl border border-[#F7DA82] bg-[#FFF0C2] px-3 py-2.5 text-xs font-bold text-[#7A4B00] transition hover:bg-[#FDE68A]"
                      >
                        Book
                      </button>
                      <button
                        type="button"
                        onClick={() => onLocateStore(venue.storeId, venue.floor)}
                        aria-label={`Locate ${venue.name} on Floor ${venue.floor} map`}
                        title={`Navigate to ${venue.name}`}
                        className="rounded-xl border border-[#FFAD90] bg-[#FFF2EC] p-2.5 text-[#8C2F12] transition hover:bg-[#FFE2D6]"
                      >
                        <MapPin className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. Bright Luminous Cinema & Entertainment Section */}
      {(cinemaEntertainmentVenues.length > 0 || matchingMovies.length > 0) && (
        <section
          aria-labelledby="cinema-entertainment-heading"
          className="space-y-6 rounded-3xl border border-[#C6BAFF] bg-gradient-to-br from-[#F3F0FF] via-[#EBF7FF] to-[#FFF2F7] p-5 text-[#243B70] shadow-[0_18px_42px_-20px_rgba(99,102,241,0.28)] sm:p-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#C6BAFF]/60 pb-5">
            <div>
              <p className="inline-flex items-center gap-1.5 rounded-full border border-[#C6BAFF] bg-white/90 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#3B267D]">
                <Film className="h-3.5 w-3.5 text-[#6366F1]" />2 · Cinema, Bowling &amp; Family Entertainment
              </p>
              <h2
                id="cinema-entertainment-heading"
                className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#243B70] sm:text-3xl"
              >
                Multiplex Theatres, Gaming Zones &amp; Kids’ World
              </h2>
              <p className="mt-1 text-xs text-[#243B70]/80 sm:text-sm">
                PVR INOX Dual-Laser IMAX, Cinépolis MacroXE, Timezone Gaming Arena, Cosmic Bowling &amp; Fun City Kids’ Adventure Zone.
              </p>
            </div>
            <span className="rounded-xl border border-[#A9DCFF] bg-[#DDF3FF] px-3.5 py-1.5 text-[11px] font-bold text-[#164E8A]">
              Sample Cinema Schedules &amp; Demo Passes
            </span>
          </div>

          {/* Entertainment & Multiplex Venues Grid */}
          {cinemaEntertainmentVenues.length > 0 && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {cinemaEntertainmentVenues.map((venue, idx) => {
                const badgeTint =
                  idx % 3 === 0
                    ? 'border-[#C6BAFF] bg-[#F3F0FF] text-[#3B267D]'
                    : idx % 3 === 1
                    ? 'border-[#A9DCFF] bg-[#F0F9FF] text-[#164E8A]'
                    : 'border-[#FFC0D8] bg-[#FFF2F7] text-[#8F1D4E]';
                return (
                  <article
                    key={venue.id}
                    className="group flex flex-col overflow-hidden rounded-3xl border border-[#C6BAFF] bg-white shadow-[0_12px_28px_-14px_rgba(99,102,241,0.22)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                  >
                    {/* Prominent Top Brand Logo Header */}
                    <div className={`flex items-center justify-between gap-3 border-b px-4 py-3 ${badgeTint}`}>
                      <BrandLogoMark brandKey={venue.brandKey} size="md" />
                      <div className="flex flex-col items-end gap-1 text-right">
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#FFF0C2] px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-[#7A4B00]">
                          <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                          {venue.rating.toFixed(1)}
                        </span>
                        <span className="font-mono-tabular text-[11px] font-bold text-[#243B70]">
                          Floor {venue.floor} · {venue.type}
                        </span>
                      </div>
                    </div>

                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setDetailVenue(venue)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setDetailVenue(venue);
                        }
                      }}
                      className="relative cursor-pointer overflow-hidden"
                    >
                      <VenueVisual
                        image={venue.image}
                        brandKey={venue.brandKey}
                        title={`${venue.name} at MALLORA`}
                        className="aspect-video w-full"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#243B70]/80 via-[#243B70]/10 to-transparent" />

                      <div className="absolute bottom-3 left-4 right-4 text-white">
                        <h3 className="truncate font-display text-lg font-extrabold drop-shadow">
                          {venue.name}
                        </h3>
                        <p className="truncate text-xs font-medium text-[#DDF3FF]">
                          {venue.cuisineOrExperience}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <p className="flex items-center gap-1.5 text-xs font-bold text-[#3B267D]">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#EC4899]" />
                        <span className="truncate">{venue.unitLabel}</span>
                      </p>

                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#243B70]/80">
                        {venue.description}
                      </p>

                      {venue.experienceFormats && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {venue.experienceFormats.map((fmt) => (
                            <span
                              key={fmt}
                              className="rounded-lg bg-[#DCD5FF]/70 px-2 py-0.5 text-[10px] font-bold text-[#3B267D]"
                            >
                              {fmt}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-4 flex items-center justify-between border-t border-[#F0F4FF] pt-3 font-mono-tabular text-xs">
                        <span className="font-extrabold text-[#243B70]">{venue.priceNote}</span>
                        <span className="rounded-md bg-[#D7F7E8] px-2 py-0.5 text-[10px] font-bold text-[#0F5D42]">
                          {venue.type === 'Cinemas' ? 'Sample Showtimes' : 'Daily Walk-In / Slot'}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailVenue(venue)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#4F46E5] via-[#7C3AED] to-[#EC4899] px-3.5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:opacity-95"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Details
                        </button>
                        <button
                          type="button"
                          onClick={() => openBooking(venue)}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#A9DCFF] bg-[#DDF3FF] px-3 py-2.5 text-xs font-bold text-[#164E8A] transition hover:bg-[#BAE6FD]"
                        >
                          <Ticket className="h-3.5 w-3.5 text-[#3B82F6]" />
                          {venue.type === 'Cinemas' ? 'Tickets' : 'Book'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onLocateStore(venue.storeId, venue.floor)}
                          aria-label={`Locate ${venue.name} on map`}
                          className="rounded-xl border border-[#C6BAFF] bg-[#F3F0FF] p-2.5 text-[#3B267D] transition hover:bg-[#DCD5FF]"
                        >
                          <MapPin className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Bright Luminous 2:3 Movie Poster Showcase */}
          {showMovieHub && (
            <div className="space-y-6 rounded-3xl border border-[#B9C9FF] bg-white/95 p-5 text-[#243B70] shadow-md sm:p-7">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6EEFF] pb-5">
                <div>
                  <p className="inline-flex items-center gap-1.5 rounded-full bg-[#DCD5FF]/70 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#3B267D]">
                    <Clapperboard className="h-3.5 w-3.5 text-[#4F46E5]" />
                    MALLORA Multiplex Showcase · Demo Film Slate
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[#243B70]">
                    {movieStatusTab === 'now_showing'
                      ? 'Now Showing at PVR INOX & Cinépolis'
                      : 'Coming Soon to MALLORA Multiplexes'}
                  </h3>
                  <p className="mt-1 text-xs text-[#243B70]/75">
                    Original demo poster artwork &amp; illustrative showtimes. Live seats and booking inventory connect via official cinema partner APIs.
                  </p>
                </div>

                {/* Now Showing / Coming Soon Toggle Tabs */}
                <div className="flex items-center gap-1.5 rounded-2xl border border-[#C6BAFF] bg-[#F3F0FF] p-1">
                  <button
                    type="button"
                    onClick={() => setMovieStatusTab('now_showing')}
                    className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                      movieStatusTab === 'now_showing'
                        ? 'bg-gradient-to-r from-[#4F46E5] to-[#EC4899] text-white shadow-sm'
                        : 'text-[#243B70]/80 hover:bg-white'
                    }`}
                  >
                    Now Showing ({nowShowingCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setMovieStatusTab('coming_soon')}
                    className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                      movieStatusTab === 'coming_soon'
                        ? 'bg-gradient-to-r from-[#4F46E5] to-[#EC4899] text-white shadow-sm'
                        : 'text-[#243B70]/80 hover:bg-white'
                    }`}
                  >
                    Coming Soon ({comingSoonCount})
                  </button>
                </div>
              </div>

              {/* Movie Search, Theatre Selector & Genre Filters */}
              <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative flex-1 lg:max-w-sm">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6366F1]" />
                  <input
                    type="search"
                    value={movieSearch}
                    onChange={(e) => setMovieSearch(e.target.value)}
                    placeholder="Search movie title, genre, cast, language..."
                    aria-label="Search movies"
                    className="w-full rounded-xl border border-[#B9C9FF] bg-[#F5F9FF] py-2.5 pl-10 pr-4 text-xs font-medium text-[#243B70] placeholder:text-[#243B70]/45 focus:border-[#6366F1] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: 'all' as const, label: 'All Theatres' },
                    { id: 'dine-pvr-cinemas' as const, label: 'PVR INOX' },
                    { id: 'dine-cinepolis' as const, label: 'Cinépolis' },
                  ].map((cinemaOpt) => (
                    <button
                      key={cinemaOpt.id}
                      type="button"
                      onClick={() => setSelectedCinemaId(cinemaOpt.id)}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        selectedCinemaId === cinemaOpt.id
                          ? 'border-[#243B70] bg-[#243B70] text-white'
                          : 'border-[#B9C9FF] bg-[#EEF2FF] text-[#243B70] hover:bg-[#DDF3FF]'
                      }`}
                    >
                      {cinemaOpt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {availableMovieGenres.map((genre) => (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => setMovieGenre(genre)}
                    className={`rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${
                      movieGenre === genre
                        ? 'bg-gradient-to-r from-[#6366F1] to-[#EC4899] text-white shadow-xs'
                        : 'border border-[#C6BAFF] bg-[#F3F0FF] text-[#3B267D] hover:bg-[#DCD5FF]'
                    }`}
                  >
                    {genre}
                  </button>
                ))}
              </div>

              {matchingMovies.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#C6BAFF] bg-[#F3F0FF]/50 p-8 text-center">
                  <p className="font-display text-base font-bold text-[#243B70]">
                    No demo films match your current cinema or genre filter
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setMovieSearch('');
                      setMovieGenre('All');
                      setSelectedCinemaId('all');
                    }}
                    className="mt-3 rounded-xl bg-[#243B70] px-4 py-2 text-xs font-extrabold text-white"
                  >
                    Show All Movies
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {matchingMovies.map((movie, idx) => {
                    const activeTheatreId =
                      selectedCinemaId === 'all' ? movie.theatreIds[0] : selectedCinemaId;
                    const defaultTheatre =
                      DINING_VENUES.find((v) => v.id === activeTheatreId) ||
                      cinemaVenues[0];
                    const displayedShowtimes =
                      selectedCinemaId === 'all'
                        ? movie.sampleShowtimes
                        : movie.cinemaShowtimes[selectedCinemaId] || movie.sampleShowtimes;
                    const cardTint =
                      idx % 3 === 0
                        ? 'border-[#C6BAFF] bg-[#F8F6FF]'
                        : idx % 3 === 1
                        ? 'border-[#A9DCFF] bg-[#F3FAFF]'
                        : 'border-[#FFC0D8] bg-[#FFF6FA]';

                    return (
                      <article
                        key={movie.id}
                        className={`group flex flex-col overflow-hidden rounded-2xl border p-3.5 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl ${cardTint}`}
                      >
                        <button
                          type="button"
                          onClick={() => openMovieDetails(movie)}
                          className="w-full text-left focus:outline-none"
                          aria-label={`View details for ${movie.title}`}
                        >
                          <MoviePosterVisual
                            posterImage={movie.posterImage}
                            title={movie.title}
                            genre={movie.genre}
                            gradient={movie.gradient}
                            accent={movie.accent}
                            formatLabel={movie.formatLabel}
                            ratingLabel={movie.ratingLabel}
                            status={movie.status}
                          />
                        </button>

                        <div className="mt-3.5 flex-1 space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => openMovieDetails(movie)}
                              className="text-left font-display text-base font-extrabold leading-snug text-[#243B70] transition hover:text-[#4F46E5]"
                            >
                              {movie.title}
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 font-mono-tabular text-[11px] text-[#243B70]/80">
                            <span className="font-bold text-[#8F1D4E]">{movie.genre}</span>
                            <span>·</span>
                            <span>{movie.duration}</span>
                            <span>·</span>
                            <span className="rounded bg-[#FFF0C2] px-1.5 py-0.5 font-bold text-[#7A4B00]">
                              {movie.ratingLabel}
                            </span>
                          </div>

                          <p className="text-[11px] font-medium text-[#243B70]/75">
                            {movie.language}
                          </p>

                          <div className="flex flex-wrap gap-1">
                            {movie.formats.map((fmt) => (
                              <span
                                key={fmt}
                                className="rounded-md bg-[#DCD5FF]/80 px-2 py-0.5 text-[10px] font-bold text-[#3B267D]"
                              >
                                {fmt}
                              </span>
                            ))}
                          </div>

                          {movie.status === 'now_showing' ? (
                            <div className="pt-1">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-[#0F5D42]">
                                {selectedCinemaId === 'all'
                                  ? 'Demo Showtimes · PVR & Cinépolis'
                                  : `Demo Showtimes · ${defaultTheatre.name}`}
                              </p>
                              <div className="mt-1.5 flex flex-wrap gap-1.5">
                                {displayedShowtimes.slice(0, 4).map((slot) => (
                                  <button
                                    key={slot}
                                    type="button"
                                    onClick={() => openBooking(defaultTheatre, movie, slot)}
                                    className="rounded-lg border border-[#A9DCFF] bg-white px-2 py-1 font-mono-tabular text-[10px] font-bold text-[#243B70] transition hover:border-[#4F46E5] hover:bg-[#DDF3FF]"
                                  >
                                    {slot}
                                  </button>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <div className="rounded-xl border border-[#FFC0D8] bg-[#FFE0EC]/70 px-2.5 py-2 text-[11px] font-bold text-[#8F1D4E]">
                              <span className="inline-flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5 text-[#8F1D4E]" />
                                {movie.releaseLabel}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="mt-4 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openMovieDetails(movie)}
                            className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#C6BAFF] bg-white px-3 py-2 text-xs font-bold text-[#243B70] transition hover:bg-[#DCD5FF]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Details
                          </button>
                          {movie.status === 'now_showing' ? (
                            <button
                              type="button"
                              onClick={() => openBooking(defaultTheatre, movie)}
                              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#4F46E5] via-[#7C3AED] to-[#EC4899] px-3 py-2 text-xs font-extrabold text-white shadow-sm transition hover:opacity-95"
                            >
                              <Ticket className="h-3.5 w-3.5" />
                              Book Tickets
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openMovieDetails(movie)}
                              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#EC4899] px-3 py-2 text-xs font-extrabold text-white transition hover:opacity-95"
                            >
                              <Sparkles className="h-3.5 w-3.5" />
                              Preview Slate
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Venue Detail Modal */}
      {detailVenue && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="venue-detail-title"
          onClick={() => setDetailVenue(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative overflow-hidden">
              <VenueVisual
                image={detailVenue.image}
                brandKey={detailVenue.brandKey}
                title={`${detailVenue.name} at MALLORA`}
                className="aspect-video w-full"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
              <button
                type="button"
                onClick={() => setDetailVenue(null)}
                aria-label="Close venue details"
                className="absolute right-4 top-4 rounded-full bg-white/90 p-2 text-slate-800 shadow transition hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-3 text-white">
                <div className="flex items-center gap-3">
                  <BrandLogoMark brandKey={detailVenue.brandKey} size="lg" />
                  <div>
                    <h2
                      id="venue-detail-title"
                      className="font-display text-2xl font-extrabold leading-tight drop-shadow"
                    >
                      {detailVenue.name}
                    </h2>
                    <p className="text-xs font-medium text-amber-200">
                      {detailVenue.cuisineOrExperience}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1 font-mono-tabular text-xs font-extrabold text-slate-950 shadow">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                  {detailVenue.rating.toFixed(1)}
                </span>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-purple-800">
                  <MapPin className="h-4 w-4 text-pink-600" />
                  Floor {detailVenue.floor} · {detailVenue.unitLabel}
                </span>
                <div className="flex flex-wrap items-center gap-2 font-mono-tabular">
                  <span className="rounded-lg bg-purple-50 px-2.5 py-1 font-bold text-purple-900">
                    {detailVenue.priceNote}
                  </span>
                  {detailVenue.vegFriendly && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-bold text-emerald-800">
                      <Leaf className="h-3.5 w-3.5 text-emerald-600" /> Veg-Friendly
                    </span>
                  )}
                </div>
              </div>

              <p className="text-sm leading-relaxed text-slate-600">
                {detailVenue.description}
              </p>

              {detailVenue.experienceFormats && detailVenue.experienceFormats.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-purple-800">
                    Available Formats & Zones
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {detailVenue.experienceFormats.map((fmt) => (
                      <span
                        key={fmt}
                        className="rounded-lg border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-bold text-purple-900"
                      >
                        {fmt}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-purple-100 bg-purple-50/50 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-purple-800">
                  Menu & Experience Preview (Sample)
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {detailVenue.menuPreview.map((m) => (
                    <div
                      key={m.item}
                      className="rounded-xl border border-purple-100 bg-white px-3.5 py-2.5 shadow-2xs"
                    >
                      <p className="text-xs font-bold text-slate-900">{m.item}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {m.category} · {m.sampleNote}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => openBooking(detailVenue)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5B21B6] via-[#7C3AED] to-[#DB2777] px-4 py-3 text-xs font-extrabold text-white shadow-md transition hover:opacity-95"
                >
                  <Ticket className="h-4 w-4" />
                  {detailVenue.type === 'Cinemas'
                    ? 'Book Demo Tickets'
                    : detailVenue.type === 'Entertainment'
                    ? 'Reserve Play Slot (Demo)'
                    : 'Reserve Table (Demo)'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onLocateStore(detailVenue.storeId, detailVenue.floor);
                    setDetailVenue(null);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 px-4 py-3 text-xs font-bold text-purple-800 transition hover:bg-purple-100"
                >
                  <Navigation className="h-4 w-4" />
                  Navigate on Map
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Movie Modal Page (Bright Pastel Showcase) */}
      {detailMovie && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#243B70]/45 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="movie-detail-title"
          onClick={() => setDetailMovie(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#C6BAFF] bg-gradient-to-br from-[#F3F0FF] via-white to-[#F0F9FF] text-[#243B70] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative grid grid-cols-1 gap-6 p-6 md:grid-cols-[260px_1fr] md:p-8">
              <button
                type="button"
                onClick={() => setDetailMovie(null)}
                aria-label="Close movie details"
                className="absolute right-4 top-4 rounded-full border border-[#C6BAFF] bg-white p-2 text-[#243B70] shadow-xs transition hover:bg-[#DCD5FF]"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Left 2:3 Poster */}
              <div className="mx-auto w-56 md:mx-0 md:w-full">
                <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border-2 border-[#C6BAFF] bg-white shadow-xl">
                  {detailMovie.posterImage && !modalPosterFailed ? (
                    <img
                      src={detailMovie.posterImage}
                      alt={`${detailMovie.title} poster`}
                      onError={() => setModalPosterFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      className={`flex h-full w-full items-end bg-gradient-to-b ${detailMovie.gradient} p-4`}
                    >
                      <p className="font-display text-lg font-extrabold text-white">
                        {detailMovie.title}
                      </p>
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#243B70]/50 via-transparent to-black/15" />
                  <div className="absolute left-3 right-3 top-3 flex items-center justify-between">
                    <span className="rounded-md bg-[#FFF0C2] px-2 py-0.5 font-mono-tabular text-[10px] font-black text-[#7A4B00]">
                      {detailMovie.ratingLabel}
                    </span>
                    <span className="rounded-md bg-[#D7F7E8] px-2 py-0.5 text-[10px] font-bold text-[#0F5D42]">
                      {detailMovie.status === 'now_showing' ? 'Now Showing' : 'Coming Soon'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Movie Info & Showtimes */}
              <div className="flex flex-col justify-between space-y-5 pr-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-[#FFC0D8] bg-[#FFE0EC] px-3 py-0.5 text-[11px] font-bold text-[#8F1D4E]">
                      {detailMovie.genre}
                    </span>
                    <span className="font-mono-tabular text-xs font-semibold text-[#243B70]/75">
                      {detailMovie.duration} · {detailMovie.language}
                    </span>
                  </div>

                  <h2
                    id="movie-detail-title"
                    className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#243B70] sm:text-3xl"
                  >
                    {detailMovie.title}
                  </h2>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {detailMovie.formats.map((fmt) => (
                      <span
                        key={fmt}
                        className="rounded-lg border border-[#C6BAFF] bg-[#DCD5FF]/70 px-2.5 py-1 text-[11px] font-extrabold text-[#3B267D]"
                      >
                        {fmt}
                      </span>
                    ))}
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#243B70]/85">
                    {detailMovie.synopsis}
                  </p>

                  <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-[#B9C9FF] bg-[#F5F9FF] p-4 sm:grid-cols-2">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#4F46E5]">
                        Director (Demo)
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-[#243B70]">
                        {detailMovie.director}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#4F46E5]">
                        Featured Demo Cast
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-[#243B70]/85">
                        {detailMovie.cast.join(', ')}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Available Cinema Showtimes */}
                <div className="space-y-3 border-t border-[#E6EEFF] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F5D42]">
                      {detailMovie.status === 'now_showing'
                        ? 'Select Cinema & Demo Showtime'
                        : 'Upcoming Multiplex Release Slate (Demo)'}
                    </h3>
                    <span className="rounded-lg bg-[#FFF0C2] px-2.5 py-1 font-mono-tabular text-xs font-bold text-[#7A4B00]">
                      From {formatINR(detailMovie.sampleTicketPrice)} (Sample)
                    </span>
                  </div>

                  {detailMovie.status === 'now_showing' ? (
                    <div className="space-y-3">
                      {cinemaVenues
                        .filter((cv) => detailMovie.theatreIds.includes(cv.id))
                        .map((theatre) => {
                          const slots =
                            detailMovie.cinemaShowtimes[theatre.id] ||
                            detailMovie.sampleShowtimes;
                          return (
                            <div
                              key={theatre.id}
                              className="rounded-2xl border border-[#C6BAFF] bg-white p-3.5 shadow-2xs"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                  <BrandLogoMark brandKey={theatre.brandKey} size="sm" />
                                  <div>
                                    <p className="text-xs font-extrabold text-[#243B70]">
                                      {theatre.name}
                                    </p>
                                    <p className="text-[10px] font-medium text-[#243B70]/70">
                                      {theatre.unitLabel}
                                    </p>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => openBooking(theatre, detailMovie, slots[0])}
                                  className="rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#EC4899] px-3 py-1.5 text-[11px] font-extrabold text-white transition hover:opacity-95"
                                >
                                  Select Seats →
                                </button>
                              </div>
                              <div className="mt-3 flex flex-wrap gap-2">
                                {slots.map((slot) => (
                                  <button
                                    key={slot}
                                    type="button"
                                    onClick={() => openBooking(theatre, detailMovie, slot)}
                                    className="rounded-xl border border-[#A9DCFF] bg-[#F0F9FF] px-3 py-1.5 font-mono-tabular text-xs font-bold text-[#164E8A] transition hover:bg-[#DDF3FF]"
                                  >
                                    {slot}
                                  </button>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-[#F7DA82] bg-[#FFF9E6] p-4 text-xs text-[#243B70]">
                      <p className="font-bold text-[#7A4B00]">{detailMovie.releaseLabel}</p>
                      <p className="mt-1">
                        Advance booking opens when official PVR INOX &amp; Cinépolis ticketing feeds are connected.
                      </p>
                    </div>
                  )}

                  <p className="text-[11px] text-[#243B70]/65">
                    Original fictional demo film created for MALLORA’s multiplex preview. No third-party film artwork is misrepresented.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Demo Reservation / Interactive Movie Seat Selection Modal */}
      {bookingVenue && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          onClick={() => setBookingVenue(null)}
        >
          <div
            className={`max-h-[92vh] w-full overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl ${
              bookingVenue.type === 'Cinemas' && bookingMovie ? 'max-w-2xl' : 'max-w-md'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <BrandLogoMark brandKey={bookingVenue.brandKey} size="md" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
                    {bookingVenue.type === 'Cinemas'
                      ? 'Demo Seat Selection & Ticket Pass'
                      : `Demo Preview · Floor ${bookingVenue.floor}`}
                  </p>
                  <h3
                    id="booking-modal-title"
                    className="font-display text-lg font-extrabold text-slate-950"
                  >
                    {bookingMovie ? bookingMovie.title : bookingVenue.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {bookingMovie
                      ? `${bookingVenue.name} · ${bookingMovie.formatLabel}`
                      : bookingVenue.unitLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBookingVenue(null)}
                aria-label="Close booking modal"
                className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {confirmedRef ? (
              <div className="mt-6 space-y-4 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Check className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    {bookingMovie ? 'Demo Ticket Pass Generated' : 'Sample Request Recorded'}
                  </p>
                  <h4 className="mt-1 font-display text-xl font-extrabold text-slate-900">
                    Demo Ref: {confirmedRef}
                  </h4>
                  {bookingMovie ? (
                    <div className="mt-3 rounded-2xl border border-purple-100 bg-purple-50/70 p-4 text-left text-xs text-slate-700">
                      <p className="font-bold text-slate-900">
                        {bookingMovie.title} ({bookingMovie.ratingLabel})
                      </p>
                      <p className="mt-1">
                        Theatre: <span className="font-semibold">{bookingVenue.name}</span> · Showtime:{' '}
                        <span className="font-mono-tabular font-bold">{selectedSlot}</span>
                      </p>
                      <p className="mt-1">
                        Selected Seats ({selectedSeats.length}):{' '}
                        <span className="font-mono-tabular font-bold text-purple-800">
                          {selectedSeats.slice().sort().join(', ')}
                        </span>
                      </p>
                      <p className="mt-1">
                        Guest: <span className="font-semibold">{guestName || 'Mall Guest'}</span> · Sample Total:{' '}
                        <span className="font-mono-tabular font-extrabold text-slate-950">
                          {formatINR(selectedSeatsTotal)}
                        </span>
                      </p>
                    </div>
                  ) : (
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      Demo reservation for {guests} guest(s) at {bookingVenue.name} ({selectedSlot}).
                    </p>
                  )}
                  <p className="mt-2.5 rounded-xl bg-amber-50 px-3 py-2 text-[11px] text-amber-900">
                    Demo preview only — no live payment or real theatre/restaurant reservation was submitted.
                  </p>
                </div>
                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      onLocateStore(bookingVenue.storeId, bookingVenue.floor);
                      setBookingVenue(null);
                    }}
                    className="flex-1 rounded-xl border border-purple-200 bg-purple-50 py-2.5 text-xs font-bold text-purple-800 hover:bg-purple-100"
                  >
                    Navigate on Map
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookingVenue(null)}
                    className="flex-1 rounded-xl bg-gradient-to-r from-purple-700 to-pink-600 py-2.5 text-xs font-bold text-white"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={submitBooking} className="mt-5 space-y-4">
                {bookingVenue.type === 'Cinemas' && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Select Sample Movie
                      </label>
                      <select
                        value={bookingMovie?.id || SAMPLE_MOVIES[0].id}
                        onChange={(e) => {
                          const found =
                            SAMPLE_MOVIES.find((m) => m.id === e.target.value) || null;
                          setBookingMovie(found);
                          const slots = found
                            ? found.cinemaShowtimes[bookingVenue.id] || found.sampleShowtimes
                            : [];
                          if (slots.length) {
                            setSelectedSlot(slots[0]);
                          }
                        }}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-purple-600 focus:outline-none"
                      >
                        {SAMPLE_MOVIES.filter((m) => m.status === 'now_showing').map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.title} ({m.duration})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Multiplex Theatre
                      </label>
                      <select
                        value={bookingVenue.id}
                        onChange={(e) => {
                          const nextTheatre = cinemaVenues.find((c) => c.id === e.target.value);
                          if (nextTheatre) {
                            setBookingVenue(nextTheatre);
                            const slots = bookingMovie
                              ? bookingMovie.cinemaShowtimes[nextTheatre.id] ||
                                bookingMovie.sampleShowtimes
                              : nextTheatre.showtimes || [];
                            if (slots.length) setSelectedSlot(slots[0]);
                          }
                        }}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-purple-600 focus:outline-none"
                      >
                        {cinemaVenues.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.unitLabel.split('·')[0].trim()})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Your Name
                    </label>
                    <input
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="e.g. Aarav Mehta"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-purple-600 focus:outline-none"
                    />
                  </div>

                  {bookingVenue.type === 'Cinemas' && bookingMovie ? (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Showtime (Demo Schedule)
                      </label>
                      <select
                        value={selectedSlot}
                        onChange={(e) => setSelectedSlot(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-purple-600 focus:outline-none"
                      >
                        {(
                          bookingMovie.cinemaShowtimes[bookingVenue.id] ||
                          bookingMovie.sampleShowtimes
                        ).map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="flex items-center gap-1 text-xs font-semibold text-slate-700">
                          <Users className="h-3.5 w-3.5" />
                          Guests
                        </label>
                        <select
                          value={guests}
                          onChange={(e) => setGuests(Number(e.target.value))}
                          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-purple-600 focus:outline-none"
                        >
                          {[1, 2, 3, 4, 6, 8].map((n) => (
                            <option key={n} value={n}>
                              {n} Guests
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Preferred Slot
                        </label>
                        <select
                          value={selectedSlot}
                          onChange={(e) => setSelectedSlot(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-purple-600 focus:outline-none"
                        >
                          {(
                            bookingVenue.showtimes || [
                              '1:00 PM',
                              '4:00 PM',
                              '7:30 PM',
                              '9:00 PM',
                            ]
                          ).map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>

                {/* Interactive Seat Selection Matrix for Cinema Bookings */}
                {bookingVenue.type === 'Cinemas' && bookingMovie && (
                  <div className="rounded-2xl border border-[#C6BAFF] bg-gradient-to-b from-[#F0F9FF] to-[#F3F0FF] p-4 text-[#243B70]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3B267D]">
                        <Armchair className="h-3.5 w-3.5 text-[#4F46E5]" />
                        Interactive Seat Selection (Sample Map · Max 6 Seats)
                      </p>
                      <span className="rounded-lg bg-[#D7F7E8] px-2.5 py-0.5 font-mono-tabular text-[11px] font-bold text-[#0F5D42]">
                        {selectedSeats.length} Selected · {formatINR(selectedSeatsTotal)}
                      </span>
                    </div>

                    {/* Screen Bar */}
                    <div className="my-3 text-center">
                      <div className="mx-auto h-1.5 w-3/4 rounded-full bg-gradient-to-r from-transparent via-[#6366F1] to-transparent opacity-80" />
                      <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-[#243B70]/70">
                        Screen This Way · {bookingMovie.formatLabel}
                      </p>
                    </div>

                    {/* Seat Rows */}
                    <div className="space-y-2 overflow-x-auto pb-1">
                      {SEAT_ROWS.map(({ row, tier, price }) => (
                        <div key={row} className="flex items-center justify-between gap-2">
                          <span className="w-24 shrink-0 text-[10px] font-bold text-[#243B70]">
                            Row {row} · {tier.split(' ')[0]} ({formatINR(price)})
                          </span>
                          <div className="flex items-center gap-1.5">
                            {SEAT_COLS.map((col) => {
                              const seatId = `${row}${col}`;
                              const occupied = DEMO_OCCUPIED_SEATS.has(seatId);
                              const chosen = selectedSeats.includes(seatId);
                              return (
                                <button
                                  key={seatId}
                                  type="button"
                                  disabled={occupied}
                                  onClick={() => toggleSeatSelection(seatId)}
                                  aria-label={`Seat ${seatId} ${
                                    occupied ? 'Occupied' : chosen ? 'Selected' : 'Available'
                                  }`}
                                  className={`h-7 w-7 rounded-lg font-mono-tabular text-[10px] font-bold transition ${
                                    occupied
                                      ? 'cursor-not-allowed border border-[#B9C9FF]/50 bg-slate-200/70 text-slate-400 line-through'
                                      : chosen
                                      ? 'bg-gradient-to-br from-[#4F46E5] to-[#EC4899] text-white shadow-sm ring-2 ring-[#C6BAFF]'
                                      : 'border border-[#9EE7C6] bg-[#D7F7E8] text-[#0F5D42] hover:bg-[#A7E9CA]'
                                  } ${col === 4 ? 'mr-2' : ''}`}
                                >
                                  {col}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Legend */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#C6BAFF]/50 pt-2.5 text-[10px] text-[#243B70]">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <span className="inline-block h-2.5 w-2.5 rounded-sm border border-[#9EE7C6] bg-[#D7F7E8]" />
                          Available
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-gradient-to-br from-[#4F46E5] to-[#EC4899]" />
                          Selected
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-slate-200" />
                          Occupied (Demo)
                        </span>
                      </div>
                      <span className="font-mono-tabular font-bold text-[#243B70]">
                        Seats: {selectedSeats.length > 0 ? selectedSeats.slice().sort().join(', ') : 'None'}
                      </span>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={
                    bookingVenue.type === 'Cinemas' &&
                    Boolean(bookingMovie) &&
                    selectedSeats.length === 0
                  }
                  className="w-full rounded-xl bg-gradient-to-r from-[#5B21B6] via-[#7C3AED] to-[#DB2777] py-3 text-xs font-extrabold text-white shadow-md transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {bookingVenue.type === 'Cinemas' && bookingMovie
                    ? `Generate Demo Ticket Pass (${selectedSeats.length} Seat${
                        selectedSeats.length === 1 ? '' : 's'
                      } · ${formatINR(selectedSeatsTotal)})`
                    : 'Confirm Demo Reservation'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
