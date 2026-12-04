import React from 'react';
import {
  Bell,
  X,
  CheckCircle2,
  Clock,
  Package,
  Store as StoreIcon,
  XCircle,
  ExternalLink,
  CheckCheck,
} from 'lucide-react';
import { CustomerNotification } from '../types/orderTypes';

interface NotificationsDrawerProps {
  open: boolean;
  notifications: CustomerNotification[];
  onClose: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onSelectOrder: (orderId: string) => void;
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  open,
  notifications,
  onClose,
  onMarkRead,
  onMarkAllRead,
  onSelectOrder,
}) => {
  if (!open) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#243B70]/35 backdrop-blur-xs transition-opacity"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Customer Order Notifications"
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-[#B9C9FF] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#B9C9FF]/60 bg-gradient-to-r from-[#DDF3FF] via-[#DCD5FF] to-[#FFE0EC] px-6 py-4.5 text-[#243B70]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#243B70] text-[#DDF3FF] font-bold">
              <Bell className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base font-extrabold text-[#243B70]">Order Notifications</h2>
                {unreadCount > 0 && (
                  <span className="rounded-full bg-white/90 border border-[#B9C9FF] px-2 py-0.5 font-mono-tabular text-[10px] font-extrabold text-[#4F46E5]">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#243B70]/75">Live multi-store preparation alerts</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#B9C9FF] bg-white/85 text-[#243B70] hover:bg-white"
            aria-label="Close notifications"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Action strip */}
        {notifications.length > 0 && (
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-6 py-2 text-xs">
            <span className="text-slate-500 font-medium">{notifications.length} alerts recorded</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="flex items-center gap-1 font-semibold text-violet-700 hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>Mark all read</span>
              </button>
            )}
          </div>
        )}

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto bg-[#F8FAFC] p-4 divide-y divide-slate-100">
          {notifications.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center p-6 text-slate-400">
              <Bell className="h-10 w-10 text-slate-300 mb-2" />
              <p className="font-display text-sm font-bold text-[#243B70]">No Notifications Yet</p>
              <p className="mt-1 text-xs text-slate-500">
                You will receive alerts here when stores accept your orders or mark items ready for pickup.
              </p>
            </div>
          ) : (
            notifications.map((notif) => {
              const isUnread = !notif.read;

              return (
                <div
                  key={notif.id}
                  onClick={() => {
                    onMarkRead(notif.id);
                    if (notif.orderId) {
                      onClose();
                      onSelectOrder(notif.orderId);
                    }
                  }}
                  className={`cursor-pointer rounded-xl p-3.5 transition-colors my-1 ${
                    isUnread
                      ? 'border border-cyan-200 bg-cyan-50/50 hover:bg-cyan-50'
                      : 'border border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 shrink-0">
                      {notif.type === 'READY_FOR_PICKUP' ? (
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-100 text-cyan-800">
                          <CheckCircle2 className="h-4 w-4" />
                        </div>
                      ) : notif.type === 'STORE_ACCEPTED' ? (
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-100 text-violet-800">
                          <StoreIcon className="h-4 w-4" />
                        </div>
                      ) : notif.type === 'ORDER_CANCELLED' ? (
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100 text-rose-800">
                          <XCircle className="h-4 w-4" />
                        </div>
                      ) : (
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                          <Package className="h-4 w-4" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="font-display text-xs font-bold text-[#243B70] line-clamp-1">
                          {notif.title}
                        </h4>
                        {isUnread && (
                          <span className="h-2 w-2 rounded-full bg-cyan-500 shrink-0 mt-1" />
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                        {notif.message}
                      </p>
                      {notif.pickupCode && (
                        <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#243B70] px-2.5 py-1 text-[11px] font-mono-tabular font-bold text-white">
                          <span>Code: {notif.pickupCode}</span>
                        </div>
                      )}
                      <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                        <span>{new Date(notif.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                        <span className="font-semibold text-violet-700 hover:underline">
                          View Order #{notif.orderId} →
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
};
