import React from 'react';

interface FooterProps {
  navigate: (route: string, param?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ navigate }) => {
  return (
    <footer className="bg-[#FFFFFF] border-t border-[#E6E2DB] mt-auto">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-md bg-[#1E3A5F] flex items-center justify-center text-white shrink-0">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-4 h-4"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="18" height="10" rx="1.5" />
                  <path d="M7 13v2a2 2 0 0 0 2 2h2v4" />
                </svg>
              </div>
              <span className="font-semibold text-[#18181B] tracking-tight text-base">
                Smart Wall Paint Visualizer
              </span>
            </div>
            <p className="text-sm text-[#52525B] max-w-sm leading-relaxed">
              Curated interior paint exploration paired with precision room masking, dual-tone wall
              design, and wallpaper previewing.
            </p>
            <p className="text-xs text-[#71717A] tracking-wide">
              Visualize Your Walls Before You Paint
            </p>
          </div>

          {/* Discovery Column */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#18181B]">
              Color Library
            </h3>
            <ul className="space-y-2 text-sm text-[#52525B]">
              <li>
                <button onClick={() => navigate('explore-colors')} className="hover:text-[#1E3A5F] transition-colors cursor-pointer">
                  Explore Colors
                </button>
              </li>
              <li>
                <button onClick={() => navigate('color-palettes')} className="hover:text-[#1E3A5F] transition-colors cursor-pointer">
                  Color Palettes
                </button>
              </li>
              <li>
                <button onClick={() => navigate('color-collections')} className="hover:text-[#1E3A5F] transition-colors cursor-pointer">
                  Color Collections
                </button>
              </li>
            </ul>
          </div>

          {/* Studio Column */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#18181B]">
              Design Studio
            </h3>
            <ul className="space-y-2 text-sm text-[#52525B]">
              <li>
                <button onClick={() => navigate('visualizer')} className="hover:text-[#1E3A5F] transition-colors cursor-pointer">
                  Room Visualizer
                </button>
              </li>
              <li>
                <button onClick={() => navigate('upload-room')} className="hover:text-[#1E3A5F] transition-colors cursor-pointer">
                  Upload Room Photo
                </button>
              </li>
              <li>
                <button onClick={() => navigate('saved-designs')} className="hover:text-[#1E3A5F] transition-colors cursor-pointer">
                  My Saved Designs
                </button>
              </li>
              <li>
                <button onClick={() => navigate('favorites')} className="hover:text-[#1E3A5F] transition-colors cursor-pointer">
                  My Favorites
                </button>
              </li>
            </ul>
          </div>

          {/* Account Column */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#18181B]">
              Account
            </h3>
            <ul className="space-y-2 text-sm text-[#52525B]">
              <li>
                <button onClick={() => navigate('dashboard')} className="hover:text-[#1E3A5F] transition-colors cursor-pointer">
                  Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => navigate('profile')} className="hover:text-[#1E3A5F] transition-colors cursor-pointer">
                  User Profile
                </button>
              </li>
              <li>
                <button onClick={() => navigate('admin/login')} className="hover:text-[#1E3A5F] transition-colors cursor-pointer">
                  Admin Console
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E6E2DB] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#71717A]">
          <div>&copy; {new Date().getFullYear()} Smart Wall Paint Visualizer. All rights reserved.</div>
          <div>Screen shades may vary slightly from physical paint finishes.</div>
        </div>
      </div>
    </footer>
  );
};
