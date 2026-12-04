import React, { useState } from 'react';
import {
  Package,
  Clock,
  MapPin,
  Store as StoreIcon,
  CheckCircle2,
  AlertCircle,
  QrCode,
  ArrowRight,
  ChevronRight,
  XCircle,
  RotateCcw,
  ShoppingBag,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { FloorNumber, formatINR } from '../data/mallData';
import { ProductVisual } from './ProductVisual';
import { Order, OrderOverallStatus, StoreSubOrder } from '../types/orderTypes';

interface MyOrdersViewProps {
  orders: Order[];
  onRefreshOrders: () => void;
  onLocateStore: (storeId: string, floor: FloorNumber, productId?: string) => void;
  onContinueShopping: () => void;
}

const TIMELINE_STEPS: { key: OrderOverallStatus; label: string; description: string }[] = [
  { key: 'ORDER_PLACED', label: 'Order Placed', description: 'Received & recorded on MALLORA server' },
  { key: 'PAYMENT_CONFIRMED', label: 'Payment / Counter Reserved', description: 'Payment verified or reserved for counter pickup' },
  { key: 'STORE_PROCESSING', label: 'Store Processing', description: 'Store staff preparing & bagging items' },
  { key: 'READY_FOR_PICKUP', label: 'Ready for Pickup / Dispatched', description: 'Waiting at store counter with unique code' },
  { key: 'COMPLETED', label: 'Completed', description: 'Verified & collected by customer' },
];

function getTimelineIndex(status: OrderOverallStatus): number {
  switch (status) {
    case 'ORDER_PLACED':
      return 0;
    case 'PAYMENT_CONFIRMED':
      return 1;
    case 'STORE_PROCESSING':
      return 2;
    case 'READY_FOR_PICKUP':
      return 3;
    case 'COMPLETED':
      return 4;
    case 'CANCELLED':
      return -1;
    default:
      return 0;
  }
}

export const MyOrdersView: React.FC<MyOrdersViewProps> = ({
  orders,
  onRefreshOrders,
  onLocateStore,
  onContinueShopping,
}) => {
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [filterTab, setFilterTab] = useState<'ALL' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED'>('ALL');

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || orders[0] || null;

  const filteredOrders = orders.filter((o) => {
    if (filterTab === 'ALL') return true;
    if (filterTab === 'ACTIVE') {
      return o.overallStatus !== 'COMPLETED' && o.overallStatus !== 'CANCELLED';
    }
    if (filterTab === 'COMPLETED') return o.overallStatus === 'COMPLETED';
    if (filterTab === 'CANCELLED') return o.overallStatus === 'CANCELLED';
    return true;
  });

  const handleOpenCancel = (orderId: string) => {
    setCancellingId(orderId);
    setCancelReason('');
    setCancelError(null);
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!cancellingId) return;
    try {
      const resp = await fetch(`/api/orders/${cancellingId}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: cancelReason || 'Customer requested order cancellation' }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setCancelError(data.error || 'Failed to cancel order.');
        return;
      }
      setCancelModalOpen(false);
      onRefreshOrders();
    } catch {
      setCancelError('Network error while cancelling order.');
    }
  };

  return (
    <div className="space-y-8 pb-20 pt-2">
      {/* Banner Strip */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#B9C9FF]/70 bg-gradient-to-br from-[#DDF3FF] via-[#F3F0FF] to-[#FFE0EC] p-6 text-[#243B70] shadow-xs sm:flex-row sm:items-center sm:p-7">
        <div>
          <p className="text-xs font-bold text-[#4F46E5]">
            Multi-Store Order Tracking · Live Store Updates
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#243B70] sm:text-3xl">
            My Mall Orders ({orders.length})
          </h1>
          <p className="mt-1 text-xs text-[#243B70]/80 max-w-xl">
            Track individual store preparation, view unique pickup codes, inspect store counter locations, and monitor real handoffs.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefreshOrders}
          className="flex shrink-0 items-center gap-2 rounded-xl border border-[#B9C9FF] bg-white/90 px-4 py-2.5 text-xs font-bold text-[#243B70] hover:bg-white transition-colors shadow-xs"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#4F46E5]" />
          <span>Refresh Status</span>
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="flex min-h-[380px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Package className="h-8 w-8 text-slate-400" />
          </div>
          <h3 className="mt-4 font-display text-lg font-bold text-[#243B70]">No Orders Found</h3>
          <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-500">
            You haven&apos;t placed any orders yet. Browse our 155+ products catalogue or use the AI Assistant to build a shopping list.
          </p>
          <button
            type="button"
            onClick={onContinueShopping}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#243B70] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1b2d56]"
          >
            <span>Start Shopping</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
            <button
              type="button"
              onClick={() => setFilterTab('ALL')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                filterTab === 'ALL'
                  ? 'bg-[#243B70] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              All Orders ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab('ACTIVE')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                filterTab === 'ACTIVE'
                  ? 'bg-[#243B70] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              Active & Pickup Ready ({orders.filter((o) => o.overallStatus !== 'COMPLETED' && o.overallStatus !== 'CANCELLED').length})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab('COMPLETED')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                filterTab === 'COMPLETED'
                  ? 'bg-[#243B70] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              Completed ({orders.filter((o) => o.overallStatus === 'COMPLETED').length})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab('CANCELLED')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                filterTab === 'CANCELLED'
                  ? 'bg-[#243B70] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              Cancelled ({orders.filter((o) => o.overallStatus === 'CANCELLED').length})
            </button>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Orders List */}
            <div className="space-y-4 lg:col-span-5">
              {filteredOrders.map((order) => {
                const isSelected = order.id === (selectedOrder?.id || '');
                const storeOrdersList = order.storeOrders || [];
                const totalItemCount = storeOrdersList.reduce(
                  (sum, s) => sum + (s.items || []).reduce((iSum, itm) => iSum + (itm.quantity || 1), 0),
                  0
                );
                const isCancelled = order.overallStatus === 'CANCELLED';

                return (
                  <div
                    key={order.id}
                    onClick={() => setSelectedOrderId(order.id)}
                    className={`cursor-pointer rounded-2xl border p-4 transition-all shadow-xs ${
                      isSelected
                        ? 'border-violet-600 bg-white ring-2 ring-violet-600/20 shadow-md'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tabular text-xs font-bold text-[#243B70]">
                            {order.id}
                          </span>
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                              isCancelled
                                ? 'bg-rose-100 text-rose-800'
                                : order.overallStatus === 'COMPLETED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : order.overallStatus === 'READY_FOR_PICKUP'
                                    ? 'bg-cyan-100 text-cyan-900 ring-1 ring-cyan-300'
                                    : 'bg-violet-100 text-violet-800'
                            }`}
                          >
                            {order.overallStatus.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {new Date(order.createdAt).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>

                      <span className="font-mono-tabular text-sm font-bold text-[#243B70]">
                        {formatINR(order.totalAmount)}
                      </span>
                    </div>

                    {/* Store Tags */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {storeOrdersList.map((s) => (
                        <span
                          key={s.storeId}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700"
                        >
                          {s.storeName} (F{s.floor})
                        </span>
                      ))}
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                      <span>{totalItemCount} {totalItemCount === 1 ? 'item' : 'items'} across {storeOrdersList.length} {storeOrdersList.length === 1 ? 'store' : 'stores'}</span>
                      <span className="flex items-center gap-1 font-semibold text-violet-700">
                        <span>View Details</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right: Selected Order Comprehensive Details & Timeline */}
            <div className="lg:col-span-7">
              {selectedOrder ? (
                <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  {/* Order Meta Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-display text-lg font-bold text-[#243B70]">
                          Order #{selectedOrder.id}
                        </h2>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                            selectedOrder.overallStatus === 'CANCELLED'
                              ? 'bg-rose-100 text-rose-800'
                              : selectedOrder.overallStatus === 'COMPLETED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : selectedOrder.overallStatus === 'READY_FOR_PICKUP'
                                  ? 'bg-cyan-100 text-cyan-900 ring-1 ring-cyan-300'
                                  : 'bg-violet-100 text-violet-800'
                          }`}
                        >
                          {selectedOrder.overallStatus.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Placed on {new Date(selectedOrder.createdAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })} · Customer: {selectedOrder.customer.name} ({selectedOrder.customer.phone})
                      </p>
                    </div>

                    {/* Cancel Action if Eligible */}
                    {selectedOrder.overallStatus !== 'COMPLETED' && selectedOrder.overallStatus !== 'CANCELLED' && (
                      <button
                        type="button"
                        onClick={() => handleOpenCancel(selectedOrder.id)}
                        className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors"
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>

                  {/* Visual 5-Step Order Tracking Timeline */}
                  {selectedOrder.overallStatus !== 'CANCELLED' ? (
                    <div className="rounded-xl bg-slate-50 p-4">
                      <h3 className="text-xs font-bold text-[#243B70] mb-3">Order Fulfilment Timeline</h3>
                      <div className="relative flex flex-col sm:flex-row justify-between gap-4 sm:gap-2">
                        {TIMELINE_STEPS.map((step, idx) => {
                          const currentIdx = getTimelineIndex(selectedOrder.overallStatus);
                          const isDone = idx <= currentIdx;
                          const isCurrent = idx === currentIdx;

                          return (
                            <div key={step.key} className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-1.5 flex-1 relative">
                              <div
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all ${
                                  isDone
                                    ? 'bg-[#243B70] text-cyan-300 shadow-xs'
                                    : 'border border-slate-300 bg-white text-slate-400'
                                } ${isCurrent ? 'ring-4 ring-cyan-400/30' : ''}`}
                              >
                                {isDone ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                              </div>
                              <div>
                                <p className={`text-xs font-bold ${isDone ? 'text-[#243B70]' : 'text-slate-400'}`}>
                                  {step.label}
                                </p>
                                <p className="text-[10px] text-slate-500 leading-tight hidden sm:block">
                                  {step.description}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
                      <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                      <span>This order was cancelled. Payment status: {selectedOrder.paymentStatus}.</span>
                    </div>
                  )}

                  {/* Store-Wise Sub-Orders & Unique Pickup Codes */}
                  <div className="space-y-4">
                    <h3 className="font-display text-sm font-bold text-[#243B70]">
                      Store-Wise Fulfilment & Pickup Codes ({selectedOrder.storeOrders.length} Stores)
                    </h3>
                    {selectedOrder.storeOrders.map((subOrder) => {
                      const isSubCollected = subOrder.status === 'COLLECTED';
                      const isSubReady = subOrder.status === 'READY_FOR_PICKUP';

                      return (
                        <div
                          key={subOrder.storeId}
                          className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
                        >
                          {/* Sub-Order Header */}
                          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3">
                            <div>
                              <div className="flex items-center gap-2">
                                <StoreIcon className="h-4 w-4 text-violet-700" />
                                <h4 className="font-display text-sm font-bold text-[#243B70]">
                                  {subOrder.storeName}
                                </h4>
                                <span
                                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                                    isSubCollected
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : isSubReady
                                        ? 'bg-cyan-100 text-cyan-900 ring-1 ring-cyan-300'
                                        : 'bg-amber-100 text-amber-900'
                                  }`}
                                >
                                  {subOrder.status.replace(/_/g, ' ')}
                                </span>
                              </div>
                              <p className="mt-0.5 text-xs text-slate-500">
                                Floor {subOrder.floor} · {subOrder.wing} · {subOrder.unit}
                              </p>
                            </div>

                            {/* Store Pickup Code Highlight */}
                            <div className="rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-1.5 text-center">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-violet-700">
                                Store Pickup Code
                              </p>
                              <p className="font-mono-tabular text-sm font-extrabold text-[#243B70]">
                                {subOrder.pickupCode}
                              </p>
                            </div>
                          </div>

                          {/* Pickup Instructions */}
                          <div className="border-b border-slate-100 bg-white px-4 py-2.5 text-xs text-slate-600 flex items-start gap-2">
                            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-600" />
                            <div>
                              <p className="font-medium text-[#243B70]">Pickup Desk Directions:</p>
                              <p className="text-[11px] text-slate-500">{subOrder.pickupInstructions}</p>
                            </div>
                          </div>

                          {/* Items in this Store */}
                          <div className="divide-y divide-slate-100 p-4">
                            {subOrder.items.map((item) => (
                              <div key={`${item.productId}-${item.variant}`} className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
                                <div className="flex items-center gap-3 min-w-0">
                                  <ProductVisual
                                    image={item.image}
                                    artworkType={item.artworkType}
                                    colorHex="#243B70"
                                    secondaryHex="#38BDF8"
                                    alt={item.name}
                                    className="h-12 w-12 shrink-0 rounded-lg border border-slate-100"
                                  />
                                  <div className="min-w-0">
                                    <p className="truncate text-xs font-bold text-[#243B70]">{item.name}</p>
                                    <p className="text-[11px] text-slate-500">
                                      {item.brand} · Variant: {item.variant} · Qty: {item.quantity}
                                    </p>
                                  </div>
                                </div>
                                <span className="font-mono-tabular text-xs font-bold text-[#243B70] shrink-0">
                                  {formatINR(item.price * item.quantity)}
                                </span>
                              </div>
                            ))}
                          </div>

                          {/* Store Footer with Location Button */}
                          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-2 text-xs">
                            <span className="font-mono-tabular text-[11px] font-semibold text-slate-600">
                              Store Total: {formatINR(subOrder.subtotal)}
                            </span>
                            <button
                              type="button"
                              onClick={() => onLocateStore(subOrder.storeId, subOrder.floor)}
                              className="inline-flex items-center gap-1 font-semibold text-violet-700 hover:underline"
                            >
                              <span>View Store on Map</span>
                              <ExternalLink className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Payment & Invoice Summary */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
                    <h4 className="font-bold text-[#243B70]">Payment & Invoice Summary</h4>
                    <div className="flex justify-between text-slate-600">
                      <span>Items Subtotal</span>
                      <span className="font-mono-tabular">{formatINR(selectedOrder.subtotal)}</span>
                    </div>
                    {selectedOrder.discount > 0 && (
                      <div className="flex justify-between text-emerald-700 font-semibold">
                        <span>Coupon Savings ({selectedOrder.couponCode})</span>
                        <span className="font-mono-tabular">-{formatINR(selectedOrder.discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-600">
                      <span>Fulfilment Method</span>
                      <span className="font-semibold text-[#243B70]">
                        {selectedOrder.fulfilmentType === 'STORE_PICKUP' ? 'In-Mall Store Pickup (FREE)' : 'City Express Delivery'}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Payment Method & Status</span>
                      <span className="font-semibold text-[#243B70]">
                        {selectedOrder.paymentMethod === 'ONLINE_GATEWAY' ? 'Online Verified' : 'Pay at Counter'} ·{' '}
                        <span className="text-emerald-700">{selectedOrder.paymentStatus}</span>
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-[#243B70]">
                      <span>Total Amount</span>
                      <span className="font-mono-tabular">{formatINR(selectedOrder.totalAmount)}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500">
                  Select an order on the left to view tracking details and pickup codes.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Cancel Order Modal */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#243B70]/35 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <h3 className="font-display text-base font-bold text-[#243B70]">
              Cancel Order #{cancellingId}?
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Store staff will be notified to stop preparing your package. If you paid online, your refund will be processed to the original payment source.
            </p>
            {cancelError && <p className="text-xs font-semibold text-rose-600">{cancelError}</p>}
            <div>
              <label className="block text-xs font-bold text-[#243B70] mb-1">Reason for Cancellation (Optional)</label>
              <textarea
                rows={2}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g., Change of mind, duplicate order, wrong variant..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-[#243B70] focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCancelModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Keep Order
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
