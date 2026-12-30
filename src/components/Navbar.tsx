import React, { useState, useEffect } from 'react';
import { User } from '../types';
import {
  Paintbrush,
  LogOut,
  ShieldCheck,
  Plus,
  Layers,
  Home,
  FolderHeart,
  User as UserIcon,
  Menu,
  X,
} from 'lucide-react';

interface NavbarProps {
  currentUser: User | null;
  currentRoute: string;
  navigate: (route: string) => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  currentRoute,
  navigate,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentRoute]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1280) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleNavigate = (route: string) => {
    setMobileMenuOpen(false);
    navigate(route);
  };

  const handleLogoutClick = () => {
    setMobileMenuOpen(false);
    onLogout();
  };

  const navLinkClass = (active: boolean) =>
    `px-2.5 py-2 rounded-lg text-sm font-medium leading-none transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
      active
        ? 'text-blue-600 bg-blue-50'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  const mobileNavLinkClass = (active: boolean) =>
    `w-full px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer flex items-center gap-2.5 ${
      active
        ? 'text-blue-600 bg-blue-50'
        : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Branding */}
        <button
          onClick={() => handleNavigate('landing')}
          className="flex items-center gap-2.5 text-left group cursor-pointer shrink min-w-0"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-sm shadow-blue-500/20 group-hover:scale-105 transition-transform shrink-0">
            <Paintbrush className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-bold text-slate-900 tracking-tight leading-tight text-[15px] sm:text-base whitespace-nowrap truncate">
              Smart Wall Paint Visualizer
            </div>
            <div className="text-[11px] text-slate-500 font-medium leading-tight mt-0.5 whitespace-nowrap hidden sm:block">
              Visualize Your Walls Before You Paint
            </div>
          </div>
        </button>

        {/* Center: Desktop Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden xl:flex flex-1 items-center justify-center gap-1 min-w-0"
        >
          <button
            onClick={() => handleNavigate('landing')}
            className={navLinkClass(currentRoute === 'landing')}
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>Home</span>
          </button>

          {currentUser && (
            <>
              <button
                onClick={() => handleNavigate('dashboard')}
                className={navLinkClass(currentRoute === 'dashboard')}
              >
                <Layers className="w-4 h-4 shrink-0" />
                <span>Dashboard</span>
              </button>

              <button
                onClick={() => handleNavigate('upload-room')}
                className={navLinkClass(currentRoute === 'upload-room')}
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Upload Room</span>
              </button>

              <button
                onClick={() => handleNavigate('visualizer')}
                className={navLinkClass(currentRoute === 'visualizer')}
              >
                <Paintbrush className="w-4 h-4 shrink-0" />
                <span>Visualizer</span>
              </button>

              <button
                onClick={() => handleNavigate('saved-designs')}
                className={navLinkClass(currentRoute === 'saved-designs')}
              >
                <FolderHeart className="w-4 h-4 shrink-0" />
                <span>Saved Designs</span>
              </button>

              <button
                onClick={() => handleNavigate('profile')}
                className={navLinkClass(currentRoute === 'profile')}
              >
                <UserIcon className="w-4 h-4 shrink-0" />
                <span>Profile</span>
              </button>

              {currentUser.role === 'ADMIN' && (
                <button
                  onClick={() => handleNavigate('admin/dashboard')}
                  className={`px-2.5 py-2 rounded-lg text-sm font-semibold leading-none transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                    currentRoute.startsWith('admin')
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Admin</span>
                </button>
              )}
            </>
          )}
        </nav>

        {/* Right: User Account / Auth Actions (Desktop) */}
        <div className="hidden xl:flex items-center justify-end gap-2 shrink-0">
          {currentUser ? (
            <>
              <span
                title={currentUser.name}
                className="text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200/70 px-3 py-1.5 rounded-full max-w-[150px] truncate"
              >
                {currentUser.name}
              </span>
              <button
                onClick={handleLogoutClick}
                title="Sign out"
                aria-label="Sign out"
                className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => handleNavigate('login')}
                className="px-3 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Sign In
              </button>
              <button
                onClick={() => handleNavigate('register')}
                className="px-3.5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs shadow-blue-500/20 cursor-pointer whitespace-nowrap"
              >
                Get Started
              </button>
              <button
                onClick={() => handleNavigate('admin/login')}
                className="px-2.5 py-2 text-sm font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                title="Admin Sign In"
              >
                Admin
              </button>
            </>
          )}
        </div>

        {/* Mobile & Tablet Menu Toggle */}
        <div className="flex xl:hidden items-center gap-2 shrink-0">
          {currentUser && (
            <button
              onClick={() => handleNavigate('visualizer')}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                currentRoute === 'visualizer'
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
              }`}
            >
              <Paintbrush className="w-4 h-4 shrink-0" />
              <span>Visualizer</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-slate-200 bg-white shadow-lg">
          <nav
            aria-label="Mobile navigation"
            className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3 space-y-1"
          >
            <button
              onClick={() => handleNavigate('landing')}
              className={mobileNavLinkClass(currentRoute === 'landing')}
            >
              <Home className="w-4 h-4 shrink-0" />
              <span>Home</span>
            </button>

            {currentUser ? (
              <>
                <button
                  onClick={() => handleNavigate('dashboard')}
                  className={mobileNavLinkClass(currentRoute === 'dashboard')}
                >
                  <Layers className="w-4 h-4 shrink-0" />
                  <span>Dashboard</span>
                </button>

                <button
                  onClick={() => handleNavigate('upload-room')}
                  className={mobileNavLinkClass(currentRoute === 'upload-room')}
                >
                  <Plus className="w-4 h-4 shrink-0" />
                  <span>Upload Room</span>
                </button>

                <button
                  onClick={() => handleNavigate('visualizer')}
                  className={mobileNavLinkClass(currentRoute === 'visualizer')}
                >
                  <Paintbrush className="w-4 h-4 shrink-0" />
                  <span>Visualizer</span>
                </button>

                <button
                  onClick={() => handleNavigate('saved-designs')}
                  className={mobileNavLinkClass(currentRoute === 'saved-designs')}
                >
                  <FolderHeart className="w-4 h-4 shrink-0" />
                  <span>Saved Designs</span>
                </button>

                <button
                  onClick={() => handleNavigate('profile')}
                  className={mobileNavLinkClass(currentRoute === 'profile')}
                >
                  <UserIcon className="w-4 h-4 shrink-0" />
                  <span>Profile</span>
                </button>

                {currentUser.role === 'ADMIN' && (
                  <button
                    onClick={() => handleNavigate('admin/dashboard')}
                    className={`w-full px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer flex items-center gap-2.5 ${
                      currentRoute.startsWith('admin')
                        ? 'bg-red-600 text-white'
                        : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Admin</span>
                  </button>
                )}

                <div className="pt-2.5 mt-2 border-t border-slate-200 flex items-center justify-between gap-3 px-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 shrink-0">
                      <UserIcon className="w-4 h-4" />
                    </span>
                    <span className="text-sm font-semibold text-slate-800 truncate">
                      {currentUser.name}
                    </span>
                  </div>
                  <button
                    onClick={handleLogoutClick}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign out</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="pt-2.5 mt-2 border-t border-slate-200 flex flex-col sm:flex-row gap-2">
                <button
                  onClick={() => handleNavigate('login')}
                  className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  onClick={() => handleNavigate('register')}
                  className="w-full sm:w-auto px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
                >
                  Get Started
                </button>
                <button
                  onClick={() => handleNavigate('admin/login')}
                  className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-slate-600 border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                >
                  Admin
                </button>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

