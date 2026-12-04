import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Users,
  Store as StoreIcon,
  Package,
  CheckCircle,
  XCircle,
  TrendingUp,
  DollarSign,
  MapPin,
  Lock,
} from 'lucide-react';
import { MALL_STORES, formatINR } from '../data/mallData';

interface AdminDashboardViewProps {
  onLocateStore: (storeId: string, floor: any) => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ onLocateStore }) => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem('mallora_auth_token');
        const resp = await fetch('/api/admin/users', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await resp.json();
        if (!resp.ok) {
          setError(data.error || 'Access denied. Admin privileges required.');
          return;
        }
        if (Array.isArray(data?.users)) {
          setUsers(data.users);
        }
      } catch {
        setError('Failed to fetch admin directory.');
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#B9C9FF]/70 bg-gradient-to-r from-[#DDF3FF]/80 via-[#F3F0FF]/80 to-[#FFE0EC]/80 p-6 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#243B70] text-[#DDF3FF] shadow-md">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#243B70]">
              MALLORA Super Admin Control Center
            </h1>
            <p className="text-xs text-[#243B70]/75">
              Platform-wide governance, RBAC user auditing, store approvals &amp; analytics
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-xl border border-[#A7F3D0] bg-[#D7F7E8] px-3 py-1.5 text-xs font-bold text-[#14532D]">
            ● Secure Admin Session Active
          </span>
        </div>
      </div>

      {error ? (
        <div className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
          <Lock className="mx-auto h-8 w-8 text-rose-600" />
          <h2 className="mt-2 font-display text-base font-bold text-rose-900">Access Restricted</h2>
          <p className="mt-1 text-xs text-rose-700">{error}</p>
          <p className="mt-3 text-xs text-[#243B70]/70">
            Please log in with an Administrator account (e.g. admin@mallora.com) to view this dashboard.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {/* Platform Metrics Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#B9C9FF]/70 bg-[#DDF3FF]/45 p-5 shadow-xs">
              <p className="text-xs font-semibold text-[#243B70]/75">Registered Users</p>
              <p className="mt-1 font-mono-tabular text-2xl font-extrabold text-[#243B70]">
                {loading ? '...' : users.length}
              </p>
              <p className="mt-1 text-[11px] font-semibold text-emerald-700">Customers, Owners &amp; Admins</p>
            </div>
            <div className="rounded-2xl border border-[#C4B5FD]/70 bg-[#DCD5FF]/45 p-5 shadow-xs">
              <p className="text-xs font-semibold text-[#243B70]/75">Mall Stores Directory</p>
              <p className="mt-1 font-mono-tabular text-2xl font-extrabold text-[#243B70]">
                {MALL_STORES.length}
              </p>
              <p className="mt-1 text-[11px] font-semibold text-[#4F46E5]">Across Floors F1, F2 &amp; F3</p>
            </div>
            <div className="rounded-2xl border border-[#FBCFE8]/80 bg-[#FFE0EC]/45 p-5 shadow-xs">
              <p className="text-xs font-semibold text-[#243B70]/75">Platform GMV (Demo)</p>
              <p className="mt-1 font-mono-tabular text-2xl font-extrabold text-[#243B70]">
                {formatINR(485900)}
              </p>
              <p className="mt-1 text-[11px] font-semibold text-emerald-700">+18.4% vs last week</p>
            </div>
            <div className="rounded-2xl border border-[#A7F3D0]/80 bg-[#D7F7E8]/45 p-5 shadow-xs">
              <p className="text-xs font-semibold text-[#243B70]/75">System Status</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-700">Operational</p>
              <p className="mt-1 text-[11px] text-[#243B70]/70">Secure Node.js Backend &amp; RBAC</p>
            </div>
          </div>

          {/* User Accounts & Role Management Table */}
          <div className="rounded-2xl border border-[#B9C9FF]/70 bg-white p-6 shadow-xs">
            <h2 className="font-display text-base font-bold text-[#243B70]">
              User Accounts &amp; Role-Based Access Control (RBAC)
            </h2>
            <p className="text-xs text-[#243B70]/70">
              Auditing all registered accounts and their assigned security permissions
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#B9C9FF]/60 bg-[#F5F9FF] font-bold text-[#243B70]">
                  <tr>
                    <th className="p-3">User Name</th>
                    <th className="p-3">Email Address</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Store Assignment</th>
                    <th className="p-3">Registered Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#B9C9FF]/30">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-[#F5F9FF]">
                      <td className="p-3 font-semibold text-[#243B70]">{u.name}</td>
                      <td className="p-3 font-mono-tabular text-[#243B70]/75">{u.email}</td>
                      <td className="p-3">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                            u.role === 'ADMIN'
                              ? 'bg-[#DDF3FF] text-[#243B70]'
                              : u.role === 'STORE_OWNER'
                              ? 'bg-[#DCD5FF] text-[#312E81]'
                              : 'bg-[#FFE0EC] text-[#831843]'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3 text-[#243B70]/80">
                        {u.storeId ? MALL_STORES.find((s) => s.id === u.storeId)?.name || u.storeId : '—'}
                      </td>
                      <td className="p-3 font-mono-tabular text-[#243B70]/65">
                        {new Date(u.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
