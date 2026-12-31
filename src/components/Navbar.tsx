import React, { useState, useEffect } from 'react';
import { User } from '../types';
import {
  LogOut,
  ShieldCheck,
  Menu,
  X,
  User as UserIcon,
  Home,
  SwatchBook,
  Palette,
  LayoutGrid,
  Paintbrush,
  FolderHeart,
  Heart,
  LayoutDashboard,
} from 'lucide-react';

interface NavbarProps {
  currentUser: User | null;
  currentRoute: string;
  navigate: (route: string, param?: string) => void;
  onLogout: () => void;
}

const NAV_ITEMS = [
  { route: 'landing', label: 'Home', icon: Home },
  { route: 'explore-colors', label: 'Explore Colors', icon: SwatchBook },
  { route: 'color-palettes', label: 'Color Palettes', icon: Palette },
  { route: 'color-collections', label: 'Color Collections', icon: LayoutGrid },
  { route: 'visualizer', label: 'Room Visualizer', icon: Paintbrush },
  { route: 'saved-designs', label: 'My Saved Designs', icon: FolderHeart },
  { route: 'favorites', label: 'My Favorites', icon: Heart },
  { route: 'profile', label: 'User Profile', icon: UserIcon },
] as const;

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

  const isRouteActive = (route: string) => {
    if (route === 'saved-designs' && currentRoute === 'project-details') return true;
    return currentRoute === route;
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#E6E2DB]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-4">
        {/* Left: Brand Identity */}
        <button
          onClick={() => handleNavigate('landing')}
          className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0 min-w-0"
        >
          <div className="w-9 h-9 rounded-lg bg-[#1E3A5F] flex items-center justify-center text-white shrink-0 transition-colors group-hover:bg-[#152A45]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-5 h-5"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="18" height="10" rx="1.5" />
              <path d="M7 13v2a2 2 0 0 0 2 2h2v4" />
              <line x1="7" y1="8" x2="17" y2="8" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-[#18181B] tracking-tight leading-none text-[14px] sm:text-[15px] whitespace-nowrap">
              Smart Wall Paint Visualizer
            </div>
            <div className="text-[10px] text-[#71717A] font-medium leading-tight mt-1 whitespace-nowrap hidden sm:block tracking-wide">
              Visualize Your Walls Before You Paint
            </div>
          </div>
        </button>

        {/* Center: Desktop Typographic Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden xl:flex flex-1 items-center justify-center gap-3 2xl:gap-5 min-w-0 h-full"
        >
          {NAV_ITEMS.map(({ route, label }) => {
            const active = isRouteActive(route);
            return (
              <button
                key={route}
                onClick={() => handleNavigate(route)}
                className={`relative h-full px-1 text-[13px] whitespace-nowrap shrink-0 inline-flex items-center transition-colors cursor-pointer ${
                  active
                    ? 'font-semibold text-[#1E3A5F]'
                    : 'font-medium text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                <span>{label}</span>
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#1E3A5F]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Account / Auth Actions (Desktop) */}
        <div className="hidden xl:flex items-center justify-end gap-2 shrink-0">
          {currentUser ? (
            <>
              <button
                onClick={() => handleNavigate('dashboard')}
                title="Open Dashboard"
                className={`px-2.5 py-1.5 text-[12px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                  currentRoute === 'dashboard'
                    ? 'bg-[#EEF3F8] text-[#1E3A5F] font-semibold'
                    : 'text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F2EE]'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
                <span className="max-w-[96px] truncate">{currentUser.name.split(' ')[0]}</span>
              </button>

              {currentUser.role === 'ADMIN' && (
                <button
                  onClick={() => handleNavigate('admin/dashboard')}
                  className={`px-2.5 py-1.5 text-[12px] font-semibold rounded-md transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap ${
                    currentRoute.startsWith('admin')
                      ? 'bg-[#7F1D1D] text-white'
                      : 'bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA] hover:bg-[#FEE2E2]'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>Admin</span>
                </button>
              )}

              <button
                onClick={handleLogoutClick}
                title="Sign out"
                aria-label="Sign out"
                className="p-1.5 text-[#71717A] hover:text-[#991B1B] hover:bg-[#FEF2F2] rounded-md transition-colors cursor-pointer shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => handleNavigate('login')}
                className="px-3 py-1.5 text-[13px] font-medium text-[#3F3F46] hover:text-[#18181B] transition-colors cursor-pointer whitespace-nowrap"
              >
                Sign In
              </button>
              <button
                onClick={() => handleNavigate('register')}
                className="px-3.5 py-1.5 text-[13px] font-semibold text-white bg-[#1E3A5F] hover:bg-[#152A45] rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                Get Started
              </button>
            </>
          )}
        </div>

        {/* Mobile & Tablet Controls */}
        <div className="flex xl:hidden items-center gap-2 shrink-0">
          <button
            onClick={() => handleNavigate('visualizer')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#1E3A5F] text-white hover:bg-[#152A45] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Paintbrush className="w-3.5 h-3.5 shrink-0" />
            <span>Visualizer</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="p-2 rounded-md text-[#3F3F46] hover:text-[#18181B] hover:bg-[#F4F2EE] transition-colors cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile / Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-[#E6E2DB] bg-white shadow-lg">
          <nav
            aria-label="Mobile navigation"
            className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-1"
          >
            {currentUser && (
              <button
                onClick={() => handleNavigate('dashboard')}
                className={`w-full px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer flex items-center gap-3 ${
                  currentRoute === 'dashboard'
                    ? 'bg-[#EEF3F8] text-[#1E3A5F] font-semibold'
                    : 'text-[#3F3F46] hover:bg-[#F4F2EE]'
                }`}
              >
                <LayoutDashboard className="w-4 h-4 shrink-0" />
                <span>Dashboard</span>
              </button>
            )}

            {NAV_ITEMS.map(({ route, label, icon: Icon }) => {
              const active = isRouteActive(route);
              return (
                <button
                  key={route}
                  onClick={() => handleNavigate(route)}
                  className={`w-full px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer flex items-center gap-3 ${
                    active
                      ? 'bg-[#EEF3F8] text-[#1E3A5F] font-semibold'
                      : 'text-[#3F3F46] hover:bg-[#F4F2EE]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}

            {currentUser?.role === 'ADMIN' && (
              <button
                onClick={() => handleNavigate('admin/dashboard')}
                className={`w-full px-3 py-2.5 rounded-md text-sm font-semibold transition-colors cursor-pointer flex items-center gap-3 ${
                  currentRoute.startsWith('admin')
                    ? 'bg-[#7F1D1D] text-white'
                    : 'bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Admin Console</span>
              </button>
            )}

            <div className="pt-3 mt-3 border-t border-[#E6E2DB]">
              {currentUser ? (
                <div className="flex items-center justify-between gap-3 px-1">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-[#EEF3F8] text-[#1E3A5F] flex items-center justify-center font-semibold text-xs shrink-0">
                      {currentUser.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#18181B] truncate">
                        {currentUser.name}
                      </div>
                      <div className="text-xs text-[#71717A] truncate">{currentUser.email}</div>
                    </div>
                  </div>
                  <button
                    onClick={handleLogoutClick}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2] transition-colors cursor-pointer shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign out</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={() => handleNavigate('login')}
                    className="flex-1 px-4 py-2.5 text-sm font-medium text-[#18181B] bg-[#F4F2EE] hover:bg-[#EAE7E1] rounded-md transition-colors cursor-pointer"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => handleNavigate('register')}
                    className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-[#1E3A5F] hover:bg-[#152A45] rounded-md transition-colors cursor-pointer"
                  >
                    Get Started
                  </button>
                  <button
                    onClick={() => handleNavigate('admin/login')}
                    className="px-4 py-2.5 text-sm font-medium text-[#52525B] border border-[#E6E2DB] hover:bg-[#F4F2EE] rounded-md transition-colors cursor-pointer"
                  >
                    Admin
                  </button>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
