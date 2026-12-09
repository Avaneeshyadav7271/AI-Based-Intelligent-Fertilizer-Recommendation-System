import React, { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  Sprout,
  History,
  BookOpen,
  CloudSun,
  ShieldCheck,
  User,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function DashboardLayout() {
  const { user, logout, isAdmin } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
    { name: t('dashboard'), href: '/dashboard', icon: LayoutDashboard },
    { name: t('recommendations'), href: '/recommendations/new', icon: PlusCircle },
    { name: t('crops'), href: '/crops', icon: Sprout },
    { name: t('history'), href: '/history', icon: History },
    { name: t('fertilizers'), href: '/fertilizers', icon: BookOpen },
    { name: t('weather'), href: '/weather', icon: CloudSun },
    ...(isAdmin ? [{ name: t('adminPanel'), href: '/admin', icon: ShieldCheck }] : []),
    { name: t('profile'), href: '/profile', icon: User },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F5F6F4] flex flex-col md:flex-row">
      {/* Mobile Menu Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 h-screen w-60 bg-white border-r border-[#E0E0E0] flex flex-col justify-between transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo & Header */}
          <div className="h-14 px-4 border-b border-[#E0E0E0] flex items-center justify-between">
            <Link to="/dashboard" className="flex items-center gap-2">
              <div className="w-7 h-7 rounded bg-[#2E6B45] text-white flex items-center justify-center">
                <Sprout className="w-4 h-4" />
              </div>
              <span className="font-bold text-[#222222] text-sm tracking-tight">AgroFert</span>
            </Link>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="p-1 text-[#666666] md:hidden"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
            {navigation.map((item) => {
              const isActive =
                item.href === '/dashboard'
                  ? location.pathname === '/dashboard'
                  : location.pathname.startsWith(item.href);

              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-[#EBF3ED] text-[#245438] border-l-2 border-[#2E6B45]'
                      : 'text-[#666666] hover:bg-[#F5F6F4] hover:text-[#222222]'
                  }`}
                >
                  <item.icon className={`w-4 h-4 ${isActive ? 'text-[#2E6B45]' : 'text-[#888888]'}`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Info & Logout Footer */}
          <div className="p-3 border-t border-[#E0E0E0] bg-[#FAFAFA]">
            <div className="flex items-center justify-between text-xs">
              <div className="truncate mr-2">
                <p className="font-semibold text-[#222222] truncate">{user?.name || 'Farmer'}</p>
                <p className="text-[11px] text-[#666666] truncate">{user?.district || user?.email}</p>
              </div>
              <button
                onClick={handleLogout}
                className="p-1.5 text-[#666666] hover:text-[#D64545] rounded hover:bg-white"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-14 bg-white border-b border-[#E0E0E0] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-1.5 rounded text-[#222222] hover:bg-[#F5F6F4] md:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-sm font-semibold text-[#222222]">
              {navigation.find((n) =>
                n.href === '/dashboard'
                  ? location.pathname === '/dashboard'
                  : location.pathname.startsWith(n.href)
              )?.name || 'AgroFert'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              className="px-2.5 py-1 rounded border border-[#E0E0E0] text-xs font-medium text-[#222222] hover:bg-[#F5F6F4]"
            >
              {lang === 'en' ? 'हिन्दी' : 'English'}
            </button>

            {/* User display */}
            <div className="flex items-center gap-2 pl-2 border-l border-[#E0E0E0] text-xs text-[#666666]">
              <span className="font-medium text-[#222222]">{user?.name}</span>
              {user?.role === 'admin' && (
                <span className="px-1.5 py-0.5 text-[10px] bg-[#E0E0E0] text-[#222222] rounded">Admin</span>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-6 max-w-6xl w-full mx-auto flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
