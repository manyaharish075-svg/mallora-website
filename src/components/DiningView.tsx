import React, { useState } from 'react';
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
} from 'lucide-react';
import {
  DINING_VENUES,
  GENERATED_IMAGES,
  DiningVenue,
  FloorNumber,
  formatINR,
} from '../data/mallData';

interface DiningViewProps {
  onLocateStore: (storeId: string, floor: FloorNumber) => void;
}

const DINING_TYPES = ['All', 'Restaurants', 'Cafes', 'Cinemas', 'Entertainment'] as const;

export const DiningView: React.FC<DiningViewProps> = ({ onLocateStore }) => {
  const [activeType, setActiveType] = useState<string>('All');
  const [vegOnly, setVegOnly] = useState(false);

  const [bookingVenue, setBookingVenue] = useState<DiningVenue | null>(null);
  const [guests, setGuests] = useState(2);
  const [selectedSlot, setSelectedSlot] = useState('7:45 PM');
  const [guestName, setGuestName] = useState('');
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const filtered = DINING_VENUES.filter((v) => {
    if (activeType !== 'All' && v.type !== activeType) return false;
    if (vegOnly && !v.vegFriendly) return false;
    return true;
  });

  const openBooking = (venue: DiningVenue) => {
    setBookingVenue(venue);
    setSelectedSlot(venue.showtimes?.[0] || '7:30 PM');
    setConfirmedRef(null);
  };

  const submitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const ref = `L3-${Math.floor(1000 + Math.random() * 9000)}`;
    setConfirmedRef(ref);
  };

  return (
    <div className="space-y-8 pb-16 pt-2">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-semibold text-violet-700">Level 3 SkyDeck & Food Court · Demo Listings</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B1228] sm:text-3xl">
          Food, Specialty Cafes, IMAX & Entertainment
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Reserve demo tables at 5 restaurants and cafes, browse wait times, or book PVR Cinemas Laser IMAX & Timezone Arcade slots.
        </p>
      </div>

      {/* Featured Venue Spotlight */}
      <section className="grid grid-cols-1 items-stretch overflow-hidden rounded-2xl bg-[#0B1228] text-white shadow-lg lg:grid-cols-12">
        <div className="relative min-h-[240px] lg:col-span-6">
          <img
            src={GENERATED_IMAGES.dining}
            alt="Starbucks coffee lounge and atrium terrace"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover lg:absolute lg:inset-0"
          />
        </div>
        <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-6">
          <div>
            <p className="text-xs font-semibold text-cyan-300">SkyDeck Spotlight · Floor 3</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-white">
              Starbucks & Atrium Terrace
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Pause your mall run for single-origin pour-overs, iced caramel macchiatos, and warm butter croissants overlooking MALLORA’s central skylight atrium.
            </p>
            <p className="mt-4 font-mono-tabular text-xs text-slate-300">
              ~{formatINR(950)} for two · Demo wait: ~5 mins · Unit L3-309
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => openBooking(DINING_VENUES[0])}
              className="rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-xs font-bold text-slate-950"
            >
              Reserve a Table
            </button>
            <button
              type="button"
              onClick={() => onLocateStore('starbucks', 3)}
              className="flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20"
            >
              <MapPin className="h-3.5 w-3.5 text-cyan-300" />
              Locate on Floor 3
            </button>
          </div>
        </div>
      </section>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {DINING_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setActiveType(type)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeType === type
                  ? 'bg-[#0B1228] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-violet-400'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setVegOnly((v) => !v)}
          className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
            vegOnly
              ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
          }`}
        >
          {vegOnly ? 'Veg-Friendly Only: On' : 'Veg-Friendly Filter'}
        </button>
      </div>

      {/* Venues Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((venue) => {
          const Icon =
            venue.type === 'Cinemas'
              ? Film
              : venue.type === 'Entertainment'
              ? Gamepad2
              : venue.type === 'Cafes'
              ? Coffee
              : Utensils;

          return (
            <article
              key={venue.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1.5 font-semibold text-violet-700">
                    <Icon className="h-3.5 w-3.5" />
                    {venue.type}
                  </span>
                  <span className="flex items-center gap-1 font-mono-tabular font-semibold text-[#0B1228]">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {venue.rating.toFixed(1)}
                  </span>
                </div>

                <h3 className="mt-2.5 font-display text-xl font-bold text-[#0B1228]">{venue.name}</h3>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  Floor {venue.floor} · {venue.wing} · {venue.cuisineOrExperience}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-slate-600">{venue.description}</p>

                <div className="mt-4 border-t border-slate-100 pt-3">
                  <p className="text-[11px] font-semibold text-slate-400">Highlights</p>
                  <p className="mt-1 text-xs font-medium text-[#0B1228]">{venue.highlights.join(' · ')}</p>
                </div>

                {venue.showtimes && (
                  <div className="mt-3">
                    <p className="text-[11px] font-semibold text-slate-400">Today’s Demo Slots</p>
                    <p className="mt-1 font-mono-tabular text-xs font-semibold text-violet-700">
                      {venue.showtimes.join(' · ')}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono-tabular font-bold text-[#0B1228]">
                    ~{formatINR(venue.priceForTwo)} for two
                  </span>
                  <span className="flex items-center gap-1 font-mono-tabular text-slate-500">
                    <Clock className="h-3.5 w-3.5 text-cyan-600" />
                    {venue.waitTimeMins === 0 ? 'Immediate entry' : `~${venue.waitTimeMins} min wait`}
                  </span>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => openBooking(venue)}
                    className="flex flex-1 items-center justify-center rounded-xl bg-[#0B1228] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E293B]"
                  >
                    {venue.type === 'Cinemas' || venue.type === 'Entertainment'
                      ? 'Book Slots'
                      : 'Reserve Table'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onLocateStore(venue.storeId, venue.floor)}
                    className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0B1228] hover:border-cyan-500"
                  >
                    <MapPin className="h-3.5 w-3.5 text-cyan-600" />
                    Map
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Table / Showtime Reservation Modal */}
      {bookingVenue && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setBookingVenue(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setBookingVenue(null)}
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100"
              aria-label="Close booking dialog"
            >
              <X className="h-4 w-4" />
            </button>

            {confirmedRef ? (
              <div className="py-4 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Check className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-[#0B1228]">
                  Demo Booking #{confirmedRef} Confirmed
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  {bookingVenue.name} · {guests} guests at{' '}
                  <span className="font-mono-tabular font-bold text-violet-700">{selectedSlot}</span>
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Floor {bookingVenue.floor} · {bookingVenue.wing}
                </p>
                <button
                  type="button"
                  onClick={() => setBookingVenue(null)}
                  className="mt-6 w-full rounded-xl bg-[#0B1228] px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={submitBooking} className="space-y-4">
                <div>
                  <p className="text-xs font-semibold text-violet-700">
                    Floor {bookingVenue.floor} · {bookingVenue.wing}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-[#0B1228]">
                    {bookingVenue.name}
                  </h3>
                </div>

                <div>
                  <label htmlFor="guest-name" className="block text-xs font-semibold text-[#0B1228]">
                    Your Name
                  </label>
                  <input
                    id="guest-name"
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Enter full name"
                    className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-[#0B1228] focus:border-violet-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="guest-count" className="block text-xs font-semibold text-[#0B1228]">
                      Party Size
                    </label>
                    <div className="relative mt-1.5">
                      <Users className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <select
                        id="guest-count"
                        value={guests}
                        onChange={(e) => setGuests(Number(e.target.value))}
                        className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs font-medium text-[#0B1228] focus:border-violet-500 focus:outline-none"
                      >
                        {[1, 2, 3, 4, 6, 8].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? 'Guest' : 'Guests'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="slot-select" className="block text-xs font-semibold text-[#0B1228]">
                      Time Slot
                    </label>
                    <select
                      id="slot-select"
                      value={selectedSlot}
                      onChange={(e) => setSelectedSlot(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-[#0B1228] focus:border-violet-500 focus:outline-none"
                    >
                      {(bookingVenue.showtimes || ['1:00 PM', '3:30 PM', '7:30 PM', '9:00 PM']).map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-2 w-full rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 py-2.5 text-sm font-bold text-slate-950"
                >
                  Confirm Demo Reservation
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
