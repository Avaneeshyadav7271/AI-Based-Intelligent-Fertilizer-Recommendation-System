import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';
import Navbar from '../../layouts/Navbar';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Email, 2: Token & New Password
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const res = await authAPI.forgotPassword(email);
      setMessage(res.data.message);
      if (res.data.resetToken) {
        setResetToken(res.data.resetToken);
      }
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate password reset token.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }

    setLoading(true);

    try {
      const res = await authAPI.resetPassword({
        email,
        resetToken,
        newPassword,
      });

      setMessage(res.data.message);
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Password reset failed. Invalid or expired token.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6F4] flex flex-col justify-between">
      <Navbar />

      <div className="flex-1 flex items-center justify-center py-10 px-4">
        <div className="max-w-md w-full bg-white border border-[#E0E0E0] rounded-md p-6 sm:p-8">
          <div className="text-center mb-6">
            <h1 className="text-xl font-bold text-[#222222]">Reset Password</h1>
            <p className="text-xs text-[#666666] mt-1">
              {step === 1
                ? 'Enter your registered email to receive a password reset token'
                : 'Enter your reset token and your new password'}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-2.5 bg-[#FEF2F2] border border-[#FCA5A5] rounded text-xs text-[#991B1B]">
              {error}
            </div>
          )}

          {message && (
            <div className="mb-4 p-2.5 bg-[#EBF3ED] border border-[#C5DEC8] rounded text-xs text-[#245438]">
              {message}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#222222] mb-1">
                  Registered Email Address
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

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2 bg-[#2E6B45] hover:bg-[#245438] text-white text-xs font-semibold rounded transition-colors disabled:opacity-50"
              >
                {loading ? 'Generating Token...' : 'Send Reset Token'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#222222] mb-1">
                  Reset Token / OTP
                </label>
                <input
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  placeholder="e.g. 849201"
                  className="w-full px-3 py-2 border border-[#E0E0E0] rounded text-xs font-mono tracking-widest text-[#222222] text-center focus:outline-none focus:border-[#2E6B45]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#222222] mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#222222] mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2 bg-[#2E6B45] hover:bg-[#245438] text-white text-xs font-semibold rounded transition-colors disabled:opacity-50"
              >
                {loading ? 'Updating Password...' : 'Save New Password'}
              </button>
            </form>
          )}

          <div className="mt-5 text-center">
            <Link to="/login" className="text-xs text-[#666666] hover:text-[#222222] underline">
              Return to Login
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
