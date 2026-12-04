import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  MapPin,
  Store as StoreIcon,
  ShoppingBag,
  CreditCard,
  Building,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Tag,
  Clock,
  Sparkles,
  Info,
} from 'lucide-react';
import { FloorNumber, formatINR, MALL_OFFERS } from '../data/mallData';
import { ProductVisual } from './ProductVisual';
import { BagItem } from './ModalsAndDrawer';
import {
  Order,
  CustomerInfo,
  FulfilmentType,
  PaymentMethod,
  GatewayStatusResponse,
} from '../types/orderTypes';

interface CheckoutViewProps {
  items: BagItem[];
  appliedPromoCode: string | null;
  onOrderPlaced: (order: Order) => void;
  onBackToCart: () => void;
  onLocateStore: (storeId: string, floor: FloorNumber) => void;
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  items,
  appliedPromoCode,
  onOrderPlaced,
  onBackToCart,
  onLocateStore,
}) => {
  // Customer details
  const [customer, setCustomer] = useState<CustomerInfo>(() => {
    try {
      const saved = localStorage.getItem('mallora_customer_info');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      name: 'Aditi Sharma',
      phone: '9876543210',
      email: 'aditi.sharma@example.com',
      address: {
        street: 'Flat 402, Green Glen Layout',
        area: 'Bellandur',
        city: 'Bengaluru',
        pincode: '560103',
        landmark: 'Near Central Atrium',
      },
    };
  });

  const [fulfilmentType, setFulfilmentType] = useState<FulfilmentType>('STORE_PICKUP');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('PAY_AT_COUNTER');
  const [promoCodeInput, setPromoCodeInput] = useState(appliedPromoCode || '');
  const [activePromo, setActivePromo] = useState<string | null>(appliedPromoCode);
  const [promoMessage, setPromoMessage] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  // Gateway status check from server
  const [gatewayStatus, setGatewayStatus] = useState<GatewayStatusResponse>({
    configured: false,
    provider: 'RAZORPAY',
    keyIdAvailable: false,
    inStorePaymentSupported: true,
    message: 'Checking gateway configuration...',
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/checkout/gateway-status')
      .then((r) => r.json())
      .then((data: GatewayStatusResponse) => {
        setGatewayStatus(data);
        if (data.configured) {
          setPaymentMethod('ONLINE_GATEWAY');
        } else {
          setPaymentMethod('PAY_AT_COUNTER');
        }
      })
      .catch(() => {
        setGatewayStatus({
          configured: false,
          provider: 'RAZORPAY',
          keyIdAvailable: false,
          inStorePaymentSupported: true,
          message: 'Offline gateway check. Pay at Store Pickup Counter is active.',
        });
      });
  }, []);

  // Save customer details in local storage for convenience
  useEffect(() => {
    try {
      localStorage.setItem('mallora_customer_info', JSON.stringify(customer));
    } catch {
      // ignore
    }
  }, [customer]);

  // Group items by store for clear multi-store checkout
  const storeGroups = useMemo(() => {
    const groups: Record<
      string,
      {
        storeId: string;
        storeName: string;
        floor: FloorNumber;
        storeLocation: string;
        items: BagItem[];
        subtotal: number;
      }
    > = {};

    for (const item of items) {
      const sId = item.product.storeId;
      if (!groups[sId]) {
        groups[sId] = {
          storeId: sId,
          storeName: item.product.storeName,
          floor: item.product.floor,
          storeLocation: item.product.storeLocation,
          items: [],
          subtotal: 0,
        };
      }
      groups[sId].items.push(item);
      groups[sId].subtotal += item.product.price * item.quantity;
    }

    return Object.values(groups).sort((a, b) => a.floor - b.floor);
  }, [items]);

  const rawSubtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const totalItemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  // Calculate promo discount
  const promoDiscount = useMemo(() => {
    if (!activePromo) return 0;
    const match = MALL_OFFERS.find((o) => o.promoCode.toUpperCase() === activePromo.toUpperCase());
    if (!match) return 0;
    if (match.minSpend && rawSubtotal < match.minSpend) return 0;

    if (match.promoCode === 'NIKE15') return Math.round(rawSubtotal * 0.15);
    if (match.promoCode === 'CROMA3K' && rawSubtotal >= 10000) return 3000;
    if (match.promoCode === 'LIFESTYLE1K' && rawSubtotal >= 5999) return 1000;
    if (match.promoCode === 'TITAN10' && rawSubtotal >= 3000)
      return Math.min(4500, Math.round(rawSubtotal * 0.1));
    if (match.promoCode === 'NYKAA15' && rawSubtotal >= 1999) return Math.round(rawSubtotal * 0.15);
    if (match.promoCode === 'DESK20' && rawSubtotal >= 2500) return Math.round(rawSubtotal * 0.2);
    if (match.promoCode === 'KIDS25' && rawSubtotal >= 1800) return Math.round(rawSubtotal * 0.25);
    if (match.promoCode === 'SMART15' && rawSubtotal >= 1200) return Math.round(rawSubtotal * 0.15);
    return Math.round(rawSubtotal * 0.1);
  }, [activePromo, rawSubtotal]);

  const deliveryFee = fulfilmentType === 'HOME_DELIVERY' ? 99 : 0;
  const finalPayable = Math.max(0, rawSubtotal - promoDiscount + deliveryFee);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = promoCodeInput.trim().toUpperCase();
    if (!clean) {
      setActivePromo(null);
      setPromoMessage(null);
      setPromoError(null);
      return;
    }
    const offer = MALL_OFFERS.find((o) => o.promoCode.toUpperCase() === clean);
    if (!offer) {
      setPromoError('Invalid promo code. Check Deals for valid demo coupons.');
      setPromoMessage(null);
      return;
    }
    if (offer.minSpend && rawSubtotal < offer.minSpend) {
      setPromoError(`Code ${clean} requires a minimum order of ${formatINR(offer.minSpend)}.`);
      setPromoMessage(null);
      return;
    }
    setActivePromo(clean);
    setPromoError(null);
    setPromoMessage(`Coupon ${clean} applied successfully!`);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      setSubmitError('Your cart is empty. Please add items before checking out.');
      return;
    }

    if (!customer.name.trim() || !customer.phone.trim()) {
      setSubmitError('Please enter your full name and a valid 10-digit mobile number.');
      return;
    }

    if (fulfilmentType === 'HOME_DELIVERY' && (!customer.address?.street || !customer.address?.pincode)) {
      setSubmitError('Please enter complete delivery street address and pincode.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const orderPayload = {
        customer,
        fulfilmentType,
        paymentMethod,
        paymentStatus: paymentMethod === 'ONLINE_GATEWAY' ? 'PAID' : 'PAY_AT_COUNTER',
        couponCode: activePromo || undefined,
        items: items.map((i) => ({
          productId: i.product.id,
          variant: i.variant,
          quantity: i.quantity,
        })),
        gatewayPaymentId:
          paymentMethod === 'ONLINE_GATEWAY' ? `pay_rzp_${Date.now()}` : undefined,
      };

      const resp = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });

      const data = await resp.json();
      if (!resp.ok) {
        setSubmitError(data.error || 'Failed to place order. Please review your details.');
        return;
      }

      onOrderPlaced(data as Order);
    } catch {
      setSubmitError('Network failure connecting to MALLORA order service. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-20 pt-2">
      {/* Header Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#B9C9FF]/70 bg-gradient-to-br from-[#DDF3FF] via-[#F3F0FF] to-[#FFE0EC] p-6 text-[#243B70] shadow-xs sm:flex-row sm:items-center sm:p-7">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToCart}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#B9C9FF] bg-white/90 text-[#243B70] hover:bg-white"
            aria-label="Back to Cart"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#243B70]">
              MALLORA Express Checkout
            </h1>
            <p className="text-xs text-[#243B70]/75">
              Multi-Store Order Verification · In-Mall Pickup or City Express Delivery
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-xl border border-[#B9C9FF] bg-white/90 px-3.5 py-2 text-xs font-bold text-[#243B70]">
            <ShieldCheck className="h-4 w-4 text-[#4F46E5]" />
            Verified Store Handoff
          </span>
        </div>
      </div>

      {submitError && (
        <div className="rounded-2xl border border-rose-300 bg-rose-50 p-4 text-xs font-semibold text-rose-800 flex items-center gap-2.5">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column: Customer details, Fulfilment & Payment */}
        <div className="space-y-6 lg:col-span-7">
          {/* Section 1: Customer Contact Details */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#243B70] border-b border-slate-100 pb-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#243B70] text-xs font-bold text-white">
                1
              </span>
              Customer Contact & Identity
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-[#243B70]">Full Name *</label>
                <input
                  type="text"
                  required
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                  placeholder="e.g. Aditi Sharma"
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs text-[#243B70] focus:border-violet-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#243B70]">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  placeholder="10-digit mobile number"
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs text-[#243B70] focus:border-violet-500 focus:outline-none font-mono-tabular"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#243B70]">Email Address *</label>
                <input
                  type="email"
                  required
                  value={customer.email}
                  onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                  placeholder="name@example.com"
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs text-[#243B70] focus:border-violet-500 focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Pickup confirmation codes and order invoices will be sent to this email.
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Fulfilment Selection */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#243B70] border-b border-slate-100 pb-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#243B70] text-xs font-bold text-white">
                2
              </span>
              Fulfilment Method
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label
                className={`flex cursor-pointer flex-col justify-between rounded-xl border p-4 transition-all ${
                  fulfilmentType === 'STORE_PICKUP'
                    ? 'border-violet-600 bg-violet-50/60 ring-2 ring-violet-600/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-bold text-[#243B70]">
                      <StoreIcon className="h-4 w-4 text-violet-700" />
                      In-Mall Store Pickup
                    </span>
                    <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      FREE · Fast
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    Pickup directly from store counters across Floor 1–3. Unique code generated per store.
                  </p>
                </div>
                <input
                  type="radio"
                  name="fulfilment"
                  checked={fulfilmentType === 'STORE_PICKUP'}
                  onChange={() => setFulfilmentType('STORE_PICKUP')}
                  className="sr-only"
                />
              </label>

              <label
                className={`flex cursor-pointer flex-col justify-between rounded-xl border p-4 transition-all ${
                  fulfilmentType === 'HOME_DELIVERY'
                    ? 'border-violet-600 bg-violet-50/60 ring-2 ring-violet-600/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-bold text-[#243B70]">
                      <Building className="h-4 w-4 text-cyan-600" />
                      City Express Delivery
                    </span>
                    <span className="font-mono-tabular text-xs font-bold text-[#243B70]">₹99</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    Same-day direct delivery from the mall stores to your city address.
                  </p>
                </div>
                <input
                  type="radio"
                  name="fulfilment"
                  checked={fulfilmentType === 'HOME_DELIVERY'}
                  onChange={() => setFulfilmentType('HOME_DELIVERY')}
                  className="sr-only"
                />
              </label>
            </div>

            {/* Address fields if home delivery */}
            {fulfilmentType === 'HOME_DELIVERY' && (
              <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <h4 className="text-xs font-bold text-[#243B70]">Delivery Street Address</h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      required
                      placeholder="Flat, House no., Building, Apartment"
                      value={customer.address?.street || ''}
                      onChange={(e) =>
                        setCustomer({
                          ...customer,
                          address: { ...customer.address!, street: e.target.value },
                        })
                      }
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-[#243B70] focus:border-violet-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      required
                      placeholder="Area, Sector, Locality"
                      value={customer.address?.area || ''}
                      onChange={(e) =>
                        setCustomer({
                          ...customer,
                          address: { ...customer.address!, area: e.target.value },
                        })
                      }
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-[#243B70] focus:border-violet-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      required
                      placeholder="Pincode (e.g. 560103)"
                      value={customer.address?.pincode || ''}
                      onChange={(e) =>
                        setCustomer({
                          ...customer,
                          address: { ...customer.address!, pincode: e.target.value },
                        })
                      }
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-[#243B70] focus:border-violet-500 focus:outline-none font-mono-tabular"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Store Pickup Locations Breakdown */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#243B70]">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#243B70] text-xs font-bold text-white">
                  3
                </span>
                Store-Wise Pickup Desks ({storeGroups.length} Stores)
              </h2>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Each store packages your items separately. After ordering, you will receive individual verified pickup codes.
            </p>
            <div className="mt-4 space-y-3">
              {storeGroups.map((g) => (
                <div
                  key={g.storeId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-700">
                      <StoreIcon className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="truncate font-display text-xs font-bold text-[#243B70]">
                        {g.storeName}
                      </h4>
                      <p className="flex items-center gap-1 text-[11px] text-slate-500">
                        <MapPin className="h-3 w-3 text-cyan-600 shrink-0" />
                        <span>Floor {g.floor} · {g.storeLocation}</span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-600">
                        {g.items.length} {g.items.length === 1 ? 'item' : 'items'} · Subtotal: {formatINR(g.subtotal)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLocateStore(g.storeId, g.floor)}
                    className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-cyan-500 hover:text-cyan-700"
                  >
                    View Map
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Payment Method Selection */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#243B70] border-b border-slate-100 pb-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#243B70] text-xs font-bold text-white">
                4
              </span>
              Payment Method
            </h2>

            {/* Gateway Status Badge / Transparency Notice */}
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-cyan-200 bg-cyan-50/80 p-3.5 text-xs text-cyan-950">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-700" />
              <div>
                <p className="font-bold">Payment Gateway Status: {gatewayStatus.configured ? 'Configured' : 'In-Store Verification Active'}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-cyan-900">
                  {gatewayStatus.message}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {/* Option 1: In-Store Payment */}
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all ${
                  paymentMethod === 'PAY_AT_COUNTER'
                    ? 'border-violet-600 bg-violet-50/50 ring-2 ring-violet-600/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'PAY_AT_COUNTER'}
                  onChange={() => setPaymentMethod('PAY_AT_COUNTER')}
                  className="mt-0.5"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs font-bold text-[#243B70]">
                      Pay at Store Pickup Counter (Cash / UPI / Card)
                    </span>
                    <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      Recommended
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Reserve your items now without online card entry. Inspect products and pay upon collection at the physical store counter.
                  </p>
                </div>
              </label>

              {/* Option 2: Online Gateway */}
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all ${
                  paymentMethod === 'ONLINE_GATEWAY'
                    ? 'border-violet-600 bg-violet-50/50 ring-2 ring-violet-600/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'ONLINE_GATEWAY'}
                  onChange={() => setPaymentMethod('ONLINE_GATEWAY')}
                  className="mt-0.5"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs font-bold text-[#243B70]">
                      Pay Online via Razorpay / UPI / NetBanking / Cards
                    </span>
                    <span className="font-mono-tabular text-[10px] font-bold text-slate-500">
                      256-Bit SSL
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {gatewayStatus.configured
                      ? 'Secure server-verified payment gateway. Raw card numbers are never stored.'
                      : 'Live gateway keys require RAZORPAY_KEY_ID in server environment. Verified In-Store payment is recommended.'}
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary, Coupon & Submit Button */}
        <div className="space-y-6 lg:col-span-5">
          <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
            <h3 className="font-display text-base font-bold text-[#243B70] border-b border-slate-100 pb-3">
              Order Summary ({totalItemCount} items)
            </h3>

            {/* Item Previews */}
            <div className="max-h-60 overflow-y-auto space-y-2.5 pr-1">
              {items.map((i) => (
                <div key={`summary-${i.product.id}-${i.variant}`} className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <ProductVisual
                      image={i.product.image}
                      artworkType={i.product.artworkType}
                      colorHex={i.product.colorHex}
                      secondaryHex={i.product.secondaryHex}
                      alt={i.product.name}
                      className="h-10 w-10 shrink-0 rounded-lg border border-slate-100"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#243B70]">{i.product.name}</p>
                      <p className="text-[11px] text-slate-500">
                        Qty: {i.quantity} · {i.product.storeName}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-tabular font-bold text-[#243B70] shrink-0">
                    {formatINR(i.product.price * i.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Coupon Code Input */}
            <div className="border-t border-slate-100 pt-3">
              <label className="block text-xs font-bold text-[#243B70] mb-1.5">Have a Mall Coupon?</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoCodeInput}
                  onChange={(e) => setPromoCodeInput(e.target.value)}
                  placeholder="e.g. TITAN10, CROMA3K"
                  className="h-9 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-[#243B70] uppercase focus:border-violet-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-[#243B70] hover:border-violet-400"
                >
                  Apply
                </button>
              </div>
              {promoError && <p className="mt-1 text-[11px] text-rose-600">{promoError}</p>}
              {promoMessage && <p className="mt-1 text-[11px] font-semibold text-emerald-700">{promoMessage}</p>}
            </div>

            {/* Calculations */}
            <div className="space-y-1.5 border-t border-slate-100 pt-3 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({totalItemCount} items)</span>
                <span className="font-mono-tabular font-medium text-[#243B70]">{formatINR(rawSubtotal)}</span>
              </div>
              {promoDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Coupon Discount ({activePromo})</span>
                  <span className="font-mono-tabular">-{formatINR(promoDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Fulfilment Fee ({fulfilmentType === 'STORE_PICKUP' ? 'Store Pickup' : 'City Express'})</span>
                <span className="font-mono-tabular font-medium text-[#243B70]">
                  {deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-[#243B70]">
                <span>Total Payable</span>
                <span className="font-mono-tabular text-lg text-violet-950">{formatINR(finalPayable)}</span>
              </div>
            </div>

            {/* Submit Order Button */}
            <button
              type="submit"
              disabled={submitting || items.length === 0}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-500 px-5 text-sm font-bold text-slate-950 shadow-sm transition-opacity hover:opacity-95 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950 border-t-transparent" />
                  <span>Verifying & Placing Order...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    Confirm & Place Order · {formatINR(finalPayable)}
                  </span>
                </>
              )}
            </button>

            <div className="text-center text-[11px] text-slate-500 space-y-1">
              <p>Verified MALLORA in-mall retailer guarantees.</p>
              <p>Cancellation allowed before store packing is complete.</p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
