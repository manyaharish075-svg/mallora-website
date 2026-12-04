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
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-lg">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#0B1228]">
              MALLORA Super Admin Control Center
            </h1>
            <p className="text-xs text-slate-500">
              Platform-wide governance, RBAC user auditing, store approvals & analytics
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-xl bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            ● Secure Admin Session Active
          </span>
        </div>
      </div>

      {error ? (
        <div className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
          <Lock className="mx-auto h-8 w-8 text-rose-600" />
          <h2 className="mt-2 font-display text-base font-bold text-rose-900">Access Restricted</h2>
          <p className="mt-1 text-xs text-rose-700">{error}</p>
          <p className="mt-3 text-xs text-slate-500">
            Please log in with an Administrator account (e.g. admin@mallora.com) to view this dashboard.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {/* Platform Metrics Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">Registered Users</p>
              <p className="mt-1 font-mono-tabular text-2xl font-extrabold text-[#0B1228]">
                {loading ? '...' : users.length}
              </p>
              <p className="mt-1 text-[11px] text-emerald-600">Customers, Owners & Admins</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">Mall Stores Directory</p>
              <p className="mt-1 font-mono-tabular text-2xl font-extrabold text-[#0B1228]">
                {MALL_STORES.length}
              </p>
              <p className="mt-1 text-[11px] text-cyan-600">Across Floors F1, F2 & F3</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">Platform GMV (Demo)</p>
              <p className="mt-1 font-mono-tabular text-2xl font-extrabold text-[#0B1228]">
                {formatINR(485900)}
              </p>
              <p className="mt-1 text-[11px] text-emerald-600">+18.4% vs last week</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">System Status</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-600">Operational</p>
              <p className="mt-1 text-[11px] text-slate-500">Secure Node.js Backend & RBAC</p>
            </div>
          </div>

          {/* User Accounts & Role Management Table */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-base font-bold text-[#0B1228]">
              User Accounts & Role-Based Access Control (RBAC)
            </h2>
            <p className="text-xs text-slate-500">
              Auditing all registered accounts and their assigned security permissions
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 font-bold text-slate-600">
                  <tr>
                    <th className="p-3">User Name</th>
                    <th className="p-3">Email Address</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Store Assignment</th>
                    <th className="p-3">Registered Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/80">
                      <td className="p-3 font-semibold text-[#0B1228]">{u.name}</td>
                      <td className="p-3 font-mono-tabular text-slate-600">{u.email}</td>
                      <td className="p-3">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                            u.role === 'ADMIN'
                              ? 'bg-cyan-100 text-cyan-900'
                              : u.role === 'STORE_OWNER'
                              ? 'bg-violet-100 text-violet-900'
                              : 'bg-slate-100 text-slate-800'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3 text-slate-600">
                        {u.storeId ? MALL_STORES.find((s) => s.id === u.storeId)?.name || u.storeId : '—'}
                      </td>
                      <td className="p-3 font-mono-tabular text-slate-500">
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
