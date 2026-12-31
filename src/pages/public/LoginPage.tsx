import React, { useState } from 'react';
import { api, authStorage } from '../../services/api';
import { User } from '../../types';
import { LogIn, AlertCircle, Paintbrush } from 'lucide-react';

interface LoginPageProps {
  navigate: (route: string) => void;
  onLoginSuccess: (user: User) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ navigate, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage('Please enter both your email address and password.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const res = await api.login({ email, password });
      authStorage.setSession(res.token, res.user);
      onLoginSuccess(res.user);
      navigate('dashboard');
    } catch (err: any) {
      setErrorMessage(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoUser = () => {
    setEmail('designer@smartpaint.com');
    setPassword('User123!');
  };

  return (
    <div className="min-h-[calc(100vh-160px)] flex items-center justify-center p-4 sm:p-6 bg-[#F9F8F6]">
      <div className="w-full max-w-md bg-white border border-[#E6E2DB] rounded-lg p-8 shadow-xs">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-md bg-[#EEF3F8] text-[#1E3A5F] inline-flex items-center justify-center mb-3">
            <LogIn className="w-6 h-6" />
          </div>
          <h2 className="font-display text-2xl font-medium text-[#18181B] tracking-tight">Welcome Back</h2>
          <p className="text-sm text-[#52525B] mt-1">Sign in to Smart Wall Paint Visualizer</p>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <div>
              <p>{errorMessage}</p>
              {errorMessage.includes('Invalid email or password') && (
                <p className="text-xs text-red-600 mt-1">
                  New here? <button type="button" onClick={() => navigate('register')} className="underline font-semibold cursor-pointer">Register a new account</button> or click below to fill demo credentials.
                </p>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="designer@smartpaint.com"
              required
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-sm shadow-sm shadow-blue-500/20 transition-colors disabled:opacity-60 cursor-pointer"
          >
            {isLoading ? 'Signing In...' : 'Sign In to Studio'}
          </button>
        </form>

        {/* Demo Account Box */}
        <div className="mt-5 p-3.5 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center justify-center gap-1">
            <Paintbrush className="w-3.5 h-3.5 text-blue-600" />
            <span>Demo Account Access</span>
          </div>
          <p className="text-xs text-slate-500 mt-1 mb-2">Want to try the visualizer immediately?</p>
          <button
            type="button"
            onClick={handleDemoUser}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 bg-white border border-slate-200 px-3 py-1.5 rounded-md hover:bg-slate-50 cursor-pointer"
          >
            Fill Demo Designer Account
          </button>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-500 space-y-2">
          <p>
            Don't have an account?{' '}
            <button
              onClick={() => navigate('register')}
              className="font-semibold text-blue-600 hover:underline cursor-pointer"
            >
              Create free account
            </button>
          </p>
          <p>
            System administrator?{' '}
            <button
              onClick={() => navigate('admin/login')}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              Admin Portal &rarr;
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
