import React, { useState, useEffect } from 'react';
import {
  Store as StoreIcon,
  CheckCircle2,
  AlertCircle,
  PackageCheck,
  Search,
  KeyRound,
  QrCode,
  ShieldAlert,
  Clock,
  RotateCcw,
  Boxes,
  MapPin,
  Check,
  X,
  Building,
} from 'lucide-react';
import { MALL_STORES, FloorNumber, formatINR } from '../data/mallData';
import { ProductVisual } from './ProductVisual';
import { StoreSubOrder, CustomerInfo, PaymentStatus } from '../types/orderTypes';
import { StoreBrandLogo } from './BrandLogo';

interface StorePortalOrderEntry {
  orderId: string;
  subOrder: StoreSubOrder;
  customer: CustomerInfo;
  createdAt: string;
  paymentStatus: PaymentStatus;
}

interface InventoryItem {
  productId: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  stockStatus: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
  stockQuantity: number;
  lastUpdated: string;
}

interface StoreAdminDashboardProps {
  onLocateStore: (storeId: string, floor: FloorNumber) => void;
  onClose?: () => void;
}

export const StoreAdminDashboard: React.FC<StoreAdminDashboardProps> = ({
  onLocateStore,
  onClose,
}) => {
  const [selectedStoreId, setSelectedStoreId] = useState<string>('shoppers-stop');
  const [staffName, setStaffName] = useState('Prakash (Store Manager)');
  const [activeTab, setActiveTab] = useState<'INCOMING' | 'PROCESSING' | 'VERIFY_PICKUP' | 'INVENTORY' | 'COMPLETED'>('INCOMING');

  const [ordersData, setOrdersData] = useState<StorePortalOrderEntry[]>([]);
  const [inventoryData, setInventoryData] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Pickup Verification Counter State
  const [verificationOrderId, setVerificationOrderId] = useState('');
  const [verificationCodeInput, setVerificationCodeInput] = useState('');
  const [verificationResult, setVerificationResult] = useState<{
    success: boolean;
    message: string;
    subOrder?: StoreSubOrder;
  } | null>(null);

  const currentStore = MALL_STORES.find((s) => s.id === selectedStoreId) || MALL_STORES[0];

  const fetchStoreData = async () => {
    setLoading(true);
    setActionError(null);
    try {
      const [ordersResp, invResp] = await Promise.all([
        fetch(`/api/store-portal/orders?storeId=${selectedStoreId}`),
        fetch(`/api/store-portal/inventory/${selectedStoreId}`),
      ]);

      const oJson = await ordersResp.json();
      const iJson = await invResp.json();

      setOrdersData(Array.isArray(oJson?.subOrders) ? oJson.subOrders : []);
      setInventoryData(Array.isArray(iJson?.inventory) ? iJson.inventory : []);
    } catch {
      setActionError('Failed to load store orders and inventory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStoreData();
    setVerificationResult(null);
    setVerificationCodeInput('');
    setVerificationOrderId('');
  }, [selectedStoreId]);

  const handleAcceptOrder = async (orderId: string) => {
    try {
      const resp = await fetch(`/api/store-portal/orders/${orderId}/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storeId: selectedStoreId, staffName }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setActionError(data.error || 'Failed to accept order');
        return;
      }
      setActionFeedback(`Order #${orderId} accepted. Moved to Store Processing.`);
      setTimeout(() => setActionFeedback(null), 3000);
      fetchStoreData();
    } catch {
      setActionError('Network error accepting order');
    }
  };

  const handleMarkReady = async (orderId: string) => {
    try {
      const resp = await fetch(`/api/store-portal/orders/${orderId}/ready`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storeId: selectedStoreId, staffName }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setActionError(data.error || 'Failed to mark order ready');
        return;
      }
      setActionFeedback(`Order #${orderId} marked Ready for Pickup! Customer notified.`);
      setTimeout(() => setActionFeedback(null), 3000);
      fetchStoreData();
    } catch {
      setActionError('Network error marking ready');
    }
  };

  const handleVerifyPickupCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationOrderId.trim() || !verificationCodeInput.trim()) {
      setVerificationResult({
        success: false,
        message: 'Please provide both the Order ID and the Customer Pickup Code.',
      });
      return;
    }

    try {
      const resp = await fetch(`/api/store-portal/orders/${verificationOrderId.trim()}/verify-pickup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeId: selectedStoreId,
          pickupCode: verificationCodeInput.trim(),
          staffName,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setVerificationResult({
          success: false,
          message: data.error || 'Verification failed. Code mismatch.',
        });
        return;
      }

      setVerificationResult({
        success: true,
        message: `Verified successfully! Pickup Code matched. Order #${verificationOrderId} marked as COLLECTED.`,
        subOrder: data.collectedSubOrder,
      });
      setVerificationCodeInput('');
      fetchStoreData();
    } catch {
      setVerificationResult({
        success: false,
        message: 'Network error verifying pickup code.',
      });
    }
  };

  const handleUpdateStock = async (productId: string, newStatus: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK', quantity: number) => {
    try {
      const resp = await fetch(`/api/store-portal/inventory/${selectedStoreId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          status: newStatus,
          stockQuantity: quantity,
        }),
      });
      if (resp.ok) {
        setInventoryData((prev) =>
          prev.map((i) =>
            i.productId === productId
              ? { ...i, stockStatus: newStatus, stockQuantity: quantity }
              : i
          )
        );
        setActionFeedback('Stock quantity updated in real-time catalogue.');
        setTimeout(() => setActionFeedback(null), 2500);
      }
    } catch {
      setActionError('Failed to update stock.');
    }
  };

  // Filter orders by tab
  const incomingOrders = ordersData.filter((o) => o.subOrder.status === 'PENDING_ACCEPTANCE');
  const processingOrders = ordersData.filter((o) => o.subOrder.status === 'PROCESSING');
  const readyOrders = ordersData.filter((o) => o.subOrder.status === 'READY_FOR_PICKUP');
  const completedOrders = ordersData.filter((o) => o.subOrder.status === 'COLLECTED');

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-20 pt-2">
      {/* Header with Store Selector & Staff Badge */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#B9C9FF]/70 bg-gradient-to-br from-[#DDF3FF] via-[#F3F0FF] to-[#FFE0EC] p-6 text-[#243B70] shadow-xs sm:flex-row sm:items-center sm:p-7">
        <div className="flex items-center gap-3.5">
          <StoreBrandLogo
            storeId={currentStore.id}
            name={currentStore.name}
            accentColor={currentStore.accentColor}
            size="md"
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#4F46E5]">
                Authorised Store Staff Portal
              </span>
              <span className="rounded-md bg-[#D7F7E8] border border-[#A7F3D0] px-2 py-0.5 text-[10px] font-bold text-[#14532D]">
                Store Verified
              </span>
            </div>
            <h1 className="mt-0.5 font-display text-2xl font-extrabold tracking-tight text-[#243B70]">
              {currentStore.name} Desk
            </h1>
            <p className="text-xs text-[#243B70]/75">
              Floor {currentStore.floor} · {currentStore.wing} · {currentStore.unit}
            </p>
          </div>
        </div>

        {/* Store Selector & Staff Identity Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 rounded-xl border border-[#B9C9FF] bg-white/90 px-3 py-1.5">
            <span className="text-xs font-medium text-[#243B70]/65">Switch Store:</span>
            <select
              value={selectedStoreId}
              onChange={(e) => setSelectedStoreId(e.target.value)}
              className="cursor-pointer bg-transparent text-xs font-bold text-[#243B70] focus:outline-none"
              aria-label="Select store to manage"
            >
              {MALL_STORES.map((s) => (
                <option key={s.id} value={s.id} className="bg-white text-[#243B70]">
                  {s.name} (F{s.floor})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-[#B9C9FF] bg-white/80 px-3 py-1.5 text-xs text-[#243B70]">
            <span className="text-[#243B70]/65">Staff:</span>
            <input
              type="text"
              value={staffName}
              onChange={(e) => setStaffName(e.target.value)}
              className="w-36 bg-transparent font-semibold text-[#243B70] focus:outline-none"
              placeholder="Staff Name / ID"
              title="Staff Name"
            />
          </div>

          <button
            type="button"
            onClick={fetchStoreData}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#B9C9FF] bg-white/90 text-[#243B70] hover:bg-white"
            title="Refresh Store Data"
          >
            <RotateCcw className="h-4 w-4 text-[#4F46E5]" />
          </button>
        </div>
      </div>

      {actionFeedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{actionFeedback}</span>
        </div>
      )}

      {actionError && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 p-4 text-xs font-semibold text-rose-800">
          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('INCOMING')}
          className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
            activeTab === 'INCOMING'
              ? 'bg-[#243B70] text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <span>Incoming Requests</span>
          <span className="rounded-full bg-amber-400 px-1.5 py-0.2 font-mono-tabular text-[10px] text-slate-950 font-extrabold">
            {incomingOrders.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('PROCESSING')}
          className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
            activeTab === 'PROCESSING'
              ? 'bg-[#243B70] text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <span>In Packing & Ready</span>
          <span className="rounded-full bg-cyan-400 px-1.5 py-0.2 font-mono-tabular text-[10px] text-slate-950 font-extrabold">
            {processingOrders.length + readyOrders.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('VERIFY_PICKUP')}
          className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
            activeTab === 'VERIFY_PICKUP'
              ? 'bg-[#243B70] text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <KeyRound className="h-3.5 w-3.5 text-cyan-400" />
          <span>Verify Customer Pickup Code</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('INVENTORY')}
          className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
            activeTab === 'INVENTORY'
              ? 'bg-[#243B70] text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Boxes className="h-3.5 w-3.5 text-violet-600" />
          <span>Store Inventory ({inventoryData.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('COMPLETED')}
          className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
            activeTab === 'COMPLETED'
              ? 'bg-[#243B70] text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <span>Completed Orders ({completedOrders.length})</span>
        </button>
      </div>

      {/* Tab 1: Incoming Orders */}
      {activeTab === 'INCOMING' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#243B70]">
              New Incoming Orders Assigned to {currentStore.name} ({incomingOrders.length})
            </h2>
            <p className="text-xs text-slate-500">Confirm stock availability to start processing.</p>
          </div>

          {incomingOrders.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500">
              <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500" />
              <p className="mt-2 text-sm font-bold text-[#243B70]">No Pending Incoming Orders</p>
              <p className="mt-1 text-xs text-slate-400">All assigned orders have been accepted or packaged.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {incomingOrders.map((entry) => (
                <div
                  key={entry.orderId}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
                >
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular text-sm font-bold text-[#243B70]">
                          Order #{entry.orderId}
                        </span>
                        <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                          Awaiting Store Acceptance
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Placed by {entry.customer.name} ({entry.customer.phone})
                      </p>
                    </div>
                    <span className="font-mono-tabular text-sm font-bold text-[#243B70]">
                      {formatINR(entry.subOrder.subtotal)}
                    </span>
                  </div>

                  {/* Items List */}
                  <div className="space-y-2">
                    {entry.subOrder.items.map((item) => (
                      <div key={item.productId} className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <ProductVisual
                            image={item.image}
                            artworkType={item.artworkType}
                            colorHex="#243B70"
                            secondaryHex="#38BDF8"
                            alt={item.name}
                            className="h-10 w-10 shrink-0 rounded-lg border border-slate-100"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#243B70]">{item.name}</p>
                            <p className="text-[10px] text-slate-500">
                              Variant: {item.variant} · Qty: {item.quantity}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono-tabular font-bold text-[#243B70]">
                          {formatINR(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Pickup Code Preview */}
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-xs flex justify-between items-center">
                    <span className="text-slate-500 text-[11px]">Assigned Pickup Code:</span>
                    <span className="font-mono-tabular font-bold text-[#243B70]">{entry.subOrder.pickupCode}</span>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleAcceptOrder(entry.orderId)}
                      className="flex-1 rounded-xl bg-[#243B70] py-2.5 text-xs font-semibold text-white hover:bg-[#1b2d56]"
                    >
                      Accept Order & Start Packing
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Processing & Ready */}
      {activeTab === 'PROCESSING' && (
        <div className="space-y-6">
          {/* Packing in Progress */}
          <div>
            <h3 className="font-display text-sm font-bold text-[#243B70] mb-3">
              Packing in Progress ({processingOrders.length})
            </h3>
            {processingOrders.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
                No orders currently in packing.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {processingOrders.map((entry) => (
                  <div key={entry.orderId} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                    <div className="flex justify-between items-start border-b border-slate-100 pb-2">
                      <div>
                        <span className="font-mono-tabular font-bold text-xs text-[#243B70]">
                          Order #{entry.orderId}
                        </span>
                        <p className="text-[11px] text-slate-500">Customer: {entry.customer.name}</p>
                      </div>
                      <span className="rounded-md bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-800">
                        PROCESSING
                      </span>
                    </div>

                    <div className="text-xs space-y-1">
                      {entry.subOrder.items.map((i) => (
                        <p key={i.productId} className="text-slate-700">
                          · {i.name} ({i.variant}) × {i.quantity}
                        </p>
                      ))}
                    </div>

                    <div className="rounded-xl bg-slate-50 p-2.5 text-xs flex justify-between items-center">
                      <span className="text-slate-500">Expected Customer Code:</span>
                      <span className="font-mono-tabular font-bold text-[#243B70]">{entry.subOrder.pickupCode}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleMarkReady(entry.orderId)}
                      className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 py-2.5 text-xs font-bold text-white shadow-xs"
                    >
                      Mark Ready for Counter Pickup
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Ready for Customer Collection */}
          <div>
            <h3 className="font-display text-sm font-bold text-[#243B70] mb-3">
              Waiting at Counter for Customer Pickup ({readyOrders.length})
            </h3>
            {readyOrders.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
                No packages currently waiting at the counter.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {readyOrders.map((entry) => (
                  <div key={entry.orderId} className="rounded-2xl border border-cyan-200 bg-cyan-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex justify-between items-start border-b border-cyan-100 pb-2">
                      <div>
                        <span className="font-mono-tabular font-bold text-xs text-[#243B70]">
                          Order #{entry.orderId}
                        </span>
                        <p className="text-[11px] text-slate-500">Customer: {entry.customer.name} ({entry.customer.phone})</p>
                      </div>
                      <span className="rounded-md bg-cyan-100 px-2 py-0.5 text-[10px] font-bold text-cyan-900 ring-1 ring-cyan-300">
                        READY AT COUNTER
                      </span>
                    </div>

                    <div className="rounded-xl bg-white p-3 text-xs flex justify-between items-center border border-cyan-200">
                      <div>
                        <p className="text-[10px] font-bold uppercase text-slate-400">Required Pickup Code</p>
                        <p className="font-mono-tabular font-extrabold text-sm text-[#243B70]">{entry.subOrder.pickupCode}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('VERIFY_PICKUP');
                          setVerificationOrderId(entry.orderId);
                          setVerificationCodeInput(entry.subOrder.pickupCode);
                        }}
                        className="rounded-lg bg-[#243B70] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1b2d56]"
                      >
                        Enter Code to Collect
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Pickup Code Verification Desk */}
      {activeTab === 'VERIFY_PICKUP' && (
        <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
              <KeyRound className="h-6 w-6" />
            </div>
            <h2 className="mt-3 font-display text-lg font-bold text-[#243B70]">
              Verify Customer Pickup Code
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              When a customer arrives at the {currentStore.name} counter (Floor {currentStore.floor}), enter their order ID and 6-digit pickup code to confirm handoff.
            </p>
          </div>

          <form onSubmit={handleVerifyPickupCode} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#243B70] mb-1">
                Order ID (e.g. MLR-ORD-2026-7914) *
              </label>
              <input
                type="text"
                required
                value={verificationOrderId}
                onChange={(e) => setVerificationOrderId(e.target.value)}
                placeholder="MLR-ORD-2026-XXXX"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs text-[#243B70] focus:border-violet-500 focus:outline-none font-mono-tabular uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#243B70] mb-1">
                Customer Unique Pickup Code *
              </label>
              <input
                type="text"
                required
                value={verificationCodeInput}
                onChange={(e) => setVerificationCodeInput(e.target.value)}
                placeholder="e.g. PK-TW-7914"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-[#243B70] focus:border-violet-500 focus:outline-none font-mono-tabular font-bold uppercase tracking-wider"
              />
            </div>

            <button
              type="submit"
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-500 px-5 text-xs font-bold text-slate-950 shadow-sm transition-opacity hover:opacity-95"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Verify & Complete Store Handoff</span>
            </button>
          </form>

          {verificationResult && (
            <div
              className={`rounded-xl border p-4 text-xs ${
                verificationResult.success
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : 'border-rose-300 bg-rose-50 text-rose-900'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {verificationResult.success ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                )}
                <div>
                  <p className="font-bold">{verificationResult.success ? 'Handoff Confirmed!' : 'Verification Failed'}</p>
                  <p className="mt-0.5 leading-relaxed">{verificationResult.message}</p>
                  {verificationResult.subOrder && (
                    <p className="mt-2 text-[11px] text-emerald-800 font-semibold">
                      Items handed over: {verificationResult.subOrder.items.map((i) => `${i.name} (Qty ${i.quantity})`).join(', ')}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Quick List of Ready Orders for convenience */}
          {readyOrders.length > 0 && (
            <div className="border-t border-slate-100 pt-4">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                Active Ready Orders for Quick Verification
              </p>
              <div className="space-y-2">
                {readyOrders.map((o) => (
                  <button
                    key={`quick-${o.orderId}`}
                    type="button"
                    onClick={() => {
                      setVerificationOrderId(o.orderId);
                      setVerificationCodeInput(o.subOrder.pickupCode);
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-left hover:bg-slate-100"
                  >
                    <div>
                      <span className="font-bold font-mono-tabular text-[#243B70]">{o.orderId}</span>
                      <span className="text-slate-500 ml-2">({o.customer.name})</span>
                    </div>
                    <span className="font-mono-tabular font-bold text-violet-700">{o.subOrder.pickupCode}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Store Inventory Management */}
      {activeTab === 'INVENTORY' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-[#243B70]">
                {currentStore.name} Inventory Management ({inventoryData.length} Products)
              </h2>
              <p className="text-xs text-slate-500">
                Staff can toggle stock availability and adjust units in real-time.
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="divide-y divide-slate-100">
              {inventoryData.map((item) => (
                <div key={item.productId} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-violet-700 tracking-wider">
                      {item.category}
                    </span>
                    <h4 className="font-display text-xs font-bold text-[#243B70]">{item.name}</h4>
                    <p className="text-xs text-slate-500">
                      Catalogue Price: <span className="font-bold text-[#243B70]">{formatINR(item.price)}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-slate-500">Units:</span>
                      <input
                        type="number"
                        min="0"
                        max="200"
                        value={item.stockQuantity}
                        onChange={(e) =>
                          handleUpdateStock(
                            item.productId,
                            item.stockStatus,
                            Number(e.target.value) || 0
                          )
                        }
                        className="h-8 w-16 rounded-lg border border-slate-200 bg-slate-50 px-2 font-mono-tabular text-center text-xs font-bold"
                      />
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleUpdateStock(item.productId, 'IN_STOCK', item.stockQuantity || 10)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                          item.stockStatus === 'IN_STOCK'
                            ? 'bg-emerald-600 text-white'
                            : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        In Stock
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateStock(item.productId, 'LOW_STOCK', Math.min(3, item.stockQuantity || 2))}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                          item.stockStatus === 'LOW_STOCK'
                            ? 'bg-amber-500 text-white'
                            : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        Low Stock
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateStock(item.productId, 'OUT_OF_STOCK', 0)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                          item.stockStatus === 'OUT_OF_STOCK'
                            ? 'bg-rose-600 text-white'
                            : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        Out of Stock
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Completed Orders History */}
      {activeTab === 'COMPLETED' && (
        <div className="space-y-4">
          <h2 className="font-display text-sm font-bold text-[#243B70]">
            Completed Order Handoffs for {currentStore.name} ({completedOrders.length})
          </h2>
          {completedOrders.length === 0 ? (
            <p className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
              No completed pickups recorded for this store yet.
            </p>
          ) : (
            <div className="space-y-3">
              {completedOrders.map((entry) => (
                <div key={entry.orderId} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular font-bold text-xs text-[#243B70]">{entry.orderId}</span>
                      <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        COLLECTED
                      </span>
                      <span className="font-mono-tabular text-xs font-semibold text-slate-500">
                        Code: {entry.subOrder.pickupCode}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Customer: {entry.customer.name} · Verified by {entry.subOrder.verifiedByStaff || 'Staff'} on{' '}
                      {entry.subOrder.collectedAt ? new Date(entry.subOrder.collectedAt).toLocaleString('en-IN') : 'Recent'}
                    </p>
                  </div>
                  <span className="font-mono-tabular font-bold text-xs text-[#243B70]">
                    {formatINR(entry.subOrder.subtotal)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
