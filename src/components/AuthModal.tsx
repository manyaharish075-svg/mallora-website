import React, { useState } from 'react';
import {
  X,
  Mail,
  Lock,
  User,
  ShieldCheck,
  Store as StoreIcon,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { MALL_STORES } from '../data/mallData';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'signup' | 'forgot';
  onClose: () => void;
  onLoginSuccess: (user: any, token: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  initialMode = 'login',
  onClose,
  onLoginSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot' | 'reset'>(initialMode);
  const [role, setRole] = useState<'CUSTOMER' | 'STORE_OWNER' | 'ADMIN'>('CUSTOMER');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [storeId, setStoreId] = useState(MALL_STORES[0].id);
  const [phone, setPhone] = useState('');
  const [resetTokenInput, setResetTokenInput] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        const resp = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await resp.json();
        if (!resp.ok) {
          setErrorMsg(data.error || 'Login failed. Please check your credentials.');
          return;
        }
        localStorage.setItem('mallora_auth_token', data.token);
        localStorage.setItem('mallora_user', JSON.stringify(data.user));
        onLoginSuccess(data.user, data.token);
        onClose();
      } else if (mode === 'signup') {
        const resp = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            email,
            password,
            role,
            storeId: role === 'STORE_OWNER' ? storeId : undefined,
            phone,
          }),
        });
        const data = await resp.json();
        if (!resp.ok) {
          setErrorMsg(data.error || 'Registration failed.');
          return;
        }
        localStorage.setItem('mallora_auth_token', data.token);
        localStorage.setItem('mallora_user', JSON.stringify(data.user));
        onLoginSuccess(data.user, data.token);
        onClose();
      } else if (mode === 'forgot') {
        const resp = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const data = await resp.json();
        if (!resp.ok) {
          setErrorMsg(data.error || 'Failed to send reset instructions.');
          return;
        }
        setSuccessMsg(
          data.resetToken
            ? `Demo Password Reset Token generated: ${data.resetToken}`
            : 'Password reset instructions sent to your email.'
        );
        if (data.resetToken) {
          setResetTokenInput(data.resetToken);
          setMode('reset');
        }
      } else if (mode === 'reset') {
        const resp = await fetch('/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: resetTokenInput, newPassword }),
        });
        const data = await resp.json();
        if (!resp.ok) {
          setErrorMsg(data.error || 'Password reset failed.');
          return;
        }
        setSuccessMsg('Password successfully reset! Please login with your new password.');
        setMode('login');
      }
    } catch {
      setErrorMsg('Network error connecting to MALLORA auth server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#243B70]/35 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md rounded-3xl border border-[#B9C9FF] bg-white p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#B9C9FF]/50 pb-4">
          <div>
            <span className="font-display text-lg font-extrabold text-[#243B70]">MALLORA</span>
            <p className="text-xs text-[#243B70]/70">
              {mode === 'login' && 'Secure Multi-Role Account Login'}
              {mode === 'signup' && 'Create Your MALLORA Account'}
              {mode === 'forgot' && 'Recover Account Password'}
              {mode === 'reset' && 'Set New Secure Password'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#B9C9FF]/70 text-[#243B70] hover:bg-[#DDF3FF]/50"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quick Demo Pre-filled Credentials Helper */}
        {mode === 'login' && (
          <div className="mt-4 rounded-xl border border-violet-200 bg-violet-50/70 p-3 text-xs text-violet-950">
            <p className="font-bold">⚡ Quick Demo Test Accounts:</p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@mallora.com');
                  setPassword('Admin@123');
                }}
                className="rounded-md bg-white px-2 py-1 font-semibold text-violet-900 border border-violet-200 shadow-xs hover:bg-violet-100"
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('max.owner@mallora.com');
                  setPassword('Owner@123');
                }}
                className="rounded-md bg-white px-2 py-1 font-semibold text-violet-900 border border-violet-200 shadow-xs hover:bg-violet-100"
              >
                Store Owner (Max)
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('customer@mallora.com');
                  setPassword('Customer@123');
                }}
                className="rounded-md bg-white px-2 py-1 font-semibold text-violet-900 border border-violet-200 shadow-xs hover:bg-violet-100"
              >
                Customer
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Account Role</label>
                <div className="mt-1 grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('CUSTOMER')}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition-all ${
                      role === 'CUSTOMER'
                        ? 'border-[#243B70] bg-[#243B70] text-white shadow-md'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <User className="h-3.5 w-3.5" />
                    <span>Customer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('STORE_OWNER')}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition-all ${
                      role === 'STORE_OWNER'
                        ? 'border-violet-600 bg-violet-600 text-white shadow-md'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <StoreIcon className="h-3.5 w-3.5" />
                    <span>Store Owner</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('ADMIN')}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition-all ${
                      role === 'ADMIN'
                        ? 'border-cyan-600 bg-cyan-600 text-slate-950 shadow-md'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Admin</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-[#243B70] focus:border-violet-500 focus:outline-none"
                />
              </div>

              {role === 'STORE_OWNER' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Select Store Assignment</label>
                  <select
                    value={storeId}
                    onChange={(e) => setStoreId(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-[#243B70] focus:border-violet-500 focus:outline-none"
                  >
                    {MALL_STORES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} (Floor {s.floor} · {s.unit})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </>
          )}

          {mode !== 'reset' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">Email Address</label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-[#243B70] focus:border-violet-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {mode !== 'forgot' && mode !== 'reset' && (
            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700">Password</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-[11px] font-semibold text-violet-700 hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-[#243B70] focus:border-violet-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {mode === 'reset' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Reset Token</label>
                <input
                  type="text"
                  required
                  value={resetTokenInput}
                  onChange={(e) => setResetTokenInput(e.target.value)}
                  placeholder="Enter reset token"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-[#243B70]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">New Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-[#243B70]"
                />
              </div>
            </>
          )}

          {errorMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-md transition-opacity hover:opacity-95 disabled:opacity-50"
          >
            {loading ? 'Processing...' : mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Account' : mode === 'forgot' ? 'Send Reset Link' : 'Update Password'}
          </button>
        </form>

        <div className="mt-5 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
          {mode === 'login' ? (
            <p>
              Don't have a MALLORA account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="font-bold text-violet-700 hover:underline"
              >
                Sign Up
              </button>
            </p>
          ) : mode === 'signup' ? (
            <p>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="font-bold text-violet-700 hover:underline"
              >
                Sign In
              </button>
            </p>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className="font-bold text-violet-700 hover:underline"
            >
              &larr; Back to Login
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
