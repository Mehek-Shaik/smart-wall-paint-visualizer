import React, { useState } from 'react';
import { api, authStorage } from '../../services/api';
import { User } from '../../types';
import { ShieldCheck, AlertCircle, ArrowLeft } from 'lucide-react';

interface AdminLoginProps {
  navigate: (route: string) => void;
  onLoginSuccess: (user: User) => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ navigate, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage('Please enter root administrator credentials.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const res = await api.login({ email, password });
      if (res.user.role !== 'ADMIN') {
        throw new Error('Access denied. This account does not possess ADMIN privileges.');
      }
      authStorage.setSession(res.token, res.user);
      onLoginSuccess(res.user);
      navigate('admin/dashboard');
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication rejected.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-160px)] flex items-center justify-center p-4 sm:p-6 bg-slate-900">
      <div className="w-full max-w-md bg-slate-800 border border-slate-700 rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 inline-flex items-center justify-center mb-3">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">System Administration</h2>
          <p className="text-xs text-slate-400 mt-1">Sign in to the Smart Wall Paint Visualizer admin console</p>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 rounded-lg bg-red-950/60 border border-red-800 text-red-300 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              required
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Admin Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg text-sm shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
          >
            {isLoading ? 'Verifying Admin Authority...' : 'Enter System Console →'}
          </button>
        </form>

        <div className="mt-5 p-3.5 bg-slate-900 border border-slate-700/80 rounded-xl text-center">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Administrator Access
          </div>
          <p className="text-[11px] text-slate-400">
            Sign in using the administrator email and password configured for this environment.
          </p>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-700 text-center">
          <button
            onClick={() => navigate('login')}
            className="text-xs text-slate-400 hover:text-white flex items-center justify-center gap-1 mx-auto cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to User Login</span>
          </button>
        </div>
      </div>
    </div>
  );
};
