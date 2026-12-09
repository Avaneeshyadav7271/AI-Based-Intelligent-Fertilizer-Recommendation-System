import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sprout, Globe, User, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function Navbar() {
  const { isAuthenticated } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();
  const location = useLocation();

  return (
    <header className="bg-white border-b border-[#E0E0E0]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          {/* Logo & Application Title */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-[#2E6B45] text-white flex items-center justify-center">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <span className="text-base font-bold text-[#222222] tracking-tight">AgroFert</span>
              <span className="hidden sm:inline text-xs text-[#666666] ml-2 pl-2 border-l border-[#E0E0E0]">
                
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-6 text-sm">
            <Link
              to="/"
              className={`transition-colors ${
                location.pathname === '/' ? 'text-[#2E6B45] font-semibold' : 'text-[#666666] hover:text-[#222222]'
              }`}
            >
              Home
            </Link>
            <Link
              to={isAuthenticated ? "/recommendations/new" : "/login"}
              className="text-[#666666] hover:text-[#222222] transition-colors"
            >
              Recommendation Form
            </Link>
            <Link
              to={isAuthenticated ? "/fertilizers" : "/login"}
              className="text-[#666666] hover:text-[#222222] transition-colors"
            >
              Fertilizer Guide
            </Link>
            <Link
              to={isAuthenticated ? "/weather" : "/login"}
              className="text-[#666666] hover:text-[#222222] transition-colors"
            >
              Weather Advisory
            </Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              className="px-2.5 py-1 rounded border border-[#E0E0E0] text-xs font-medium text-[#222222] hover:bg-[#F5F6F4]"
              title="Toggle Language"
            >
              {lang === 'en' ? 'हिन्दी' : 'English'}
            </button>

            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="px-3 py-1.5 rounded bg-[#2E6B45] hover:bg-[#245438] text-white text-xs font-medium transition-colors"
              >
                Go to Dashboard
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-xs font-medium text-[#222222] hover:text-[#2E6B45]"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-1.5 rounded bg-[#2E6B45] hover:bg-[#245438] text-white text-xs font-medium transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
