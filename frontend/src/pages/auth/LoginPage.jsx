import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import Navbar from '../../layouts/Navbar';

export default function LoginPage() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    searchParams.get('session_expired') ? 'Session expired. Please log in again.' : ''
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await login(email, password);
      if (data.user?.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Login failed. Please verify your email and password.'
      );
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAccount = (role) => {
    if (role === 'admin') {
      setEmail('admin@agrofert.ai');
      setPassword('AdminPassword@123');
    } else {
      setEmail('farmer@agrofert.ai');
      setPassword('FarmerPassword@123');
    }
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#F5F6F4] flex flex-col justify-between">
      <Navbar />

      <div className="flex-1 flex items-center justify-center py-10 px-4">
        <div className="max-w-md w-full bg-white border border-[#E0E0E0] rounded-md p-6 sm:p-8">
          <div className="text-center mb-6">
            <h1 className="text-xl font-bold text-[#222222]">AgroFert Login</h1>
            <p className="text-xs text-[#666666] mt-1">
              Sign in to manage your crops and generate fertilizer recommendations
            </p>
          </div>

          {/* Quick Demo Fill */}
          <div className="mb-5 p-3 bg-[#F5F6F4] border border-[#E0E0E0] rounded text-xs">
            <div className="text-[11px] font-semibold text-[#666666] mb-2 text-center uppercase tracking-wider">
              Quick Demo Access
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemoAccount('farmer')}
                className="py-1 px-2.5 bg-white border border-[#E0E0E0] hover:border-[#2E6B45] text-xs font-medium text-[#222222] rounded transition-colors text-center"
              >
                Farmer Demo
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('admin')}
                className="py-1 px-2.5 bg-white border border-[#E0E0E0] hover:border-[#2E6B45] text-xs font-medium text-[#222222] rounded transition-colors text-center"
              >
                Admin Demo
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-2.5 bg-[#FEF2F2] border border-[#FCA5A5] rounded text-xs text-[#991B1B]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#222222] mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="farmer@agrofert.ai"
                className="w-full px-3 py-2 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-[#222222]">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-[#2E6B45] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-[#2E6B45] hover:bg-[#245438] text-white text-xs font-semibold rounded transition-colors disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-5 text-center text-xs text-[#666666]">
            Don't have an account?{' '}
            <Link to="/register" className="text-[#2E6B45] font-semibold hover:underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>

      <footer className="text-center py-4 text-xs text-[#888888] border-t border-[#E0E0E0] bg-white">
        AgroFert – Intelligent Fertilizer Recommendation System
      </footer>
    </div>
  );
}
