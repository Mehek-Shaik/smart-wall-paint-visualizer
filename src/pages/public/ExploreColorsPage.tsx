import React, { useEffect, useMemo, useState } from 'react';
import { Color, User } from '../../types';
import { api } from '../../services/api';
import {
  COLOR_FAMILIES,
  FAMILY_SWATCH_PREVIEW,
  getContrastText,
  getHarmonies,
  getLightness,
  formatRgbString,
} from '../../utils/colorMath';
import { visualizerHandoff } from '../../utils/visualizerHandoff';
import {
  Search,
  X,
  Heart,
  Copy,
  Check,
  Paintbrush,
  SlidersHorizontal,
  ArrowRight,
} from 'lucide-react';

interface ExploreColorsPageProps {
  initialFamily?: string;
  currentUser: User | null;
  onUserUpdated: (user: User) => void;
  navigate: (route: string, param?: string) => void;
}

type SortOption = 'family' | 'name-asc' | 'name-desc' | 'lightest' | 'darkest';

export const ExploreColorsPage: React.FC<ExploreColorsPageProps> = ({
  initialFamily,
  currentUser,
  onUserUpdated,
  navigate,
}) => {
  const [colors, setColors] = useState<Color[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFamily, setSelectedFamily] = useState<string>(
    initialFamily && COLOR_FAMILIES.includes(initialFamily as (typeof COLOR_FAMILIES)[number])
      ? initialFamily
      : 'All'
  );
  const [sortBy, setSortBy] = useState<SortOption>('family');

  const [selectedColor, setSelectedColor] = useState<Color | null>(null);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [savingFavId, setSavingFavId] = useState<string | null>(null);

  useEffect(() => {
    if (
      initialFamily &&
      COLOR_FAMILIES.includes(initialFamily as (typeof COLOR_FAMILIES)[number])
    ) {
      setSelectedFamily(initialFamily);
    }
  }, [initialFamily]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getColors()
      .then((list) => {
        if (!active) return;
        setColors(Array.isArray(list) ? list : []);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load paint colors.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2600);
  };

  const favoriteIds = useMemo(() => {
    return new Set(currentUser?.favoriteColors || []);
  }, [currentUser]);

  const filteredColors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = colors.filter((color) => {
      if (selectedFamily !== 'All' && color.category !== selectedFamily) {
        return false;
      }
      if (!q) return true;
      return (
        color.name.toLowerCase().includes(q) ||
        color.hex.toLowerCase().includes(q) ||
        (color.code || '').toLowerCase().includes(q) ||
        color.category.toLowerCase().includes(q) ||
        (color.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });

    const familyOrder = new Map<string, number>(COLOR_FAMILIES.map((f, i) => [f, i]));
    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'lightest':
          return getLightness(b.hex) - getLightness(a.hex);
        case 'darkest':
          return getLightness(a.hex) - getLightness(b.hex);
        case 'family':
        default: {
          const fa = familyOrder.get(a.category) ?? 99;
          const fb = familyOrder.get(b.category) ?? 99;
          if (fa !== fb) return fa - fb;
          return (a.code || a.name).localeCompare(b.code || b.name);
        }
      }
    });
  }, [colors, searchQuery, selectedFamily, sortBy]);

  const recordRecent = (color: { name: string; hex: string; code?: string; rgb?: string; category?: string }) => {
    visualizerHandoff.pushLocalRecentColor({
      name: color.name,
      hex: color.hex,
      code: color.code,
      rgb: color.rgb || formatRgbString(color.hex),
      category: color.category,
    });
    if (currentUser) {
      api
        .addRecentColor({
          name: color.name,
          hex: color.hex,
          code: color.code,
          rgb: color.rgb || formatRgbString(color.hex),
          category: color.category,
        })
        .then((res) => {
          if (res?.recentColors) {
            onUserUpdated({ ...currentUser, recentColors: res.recentColors });
          }
        })
        .catch(() => {
          // Non-critical tracking failure
        });
    }
  };

  const handleOpenColor = (color: Color) => {
    setSelectedColor(color);
    recordRecent(color);
  };

  const handleCopyHex = async (hex: string) => {
    const value = hex.toUpperCase();
    try {
      await navigator.clipboard.writeText(value);
      setCopiedHex(value);
      showToast(`Copied ${value} to clipboard`);
      window.setTimeout(() => setCopiedHex(null), 1800);
    } catch {
      showToast(`HEX: ${value}`);
    }
  };

  const handleToggleFavorite = async (color: Color) => {
    if (!currentUser) {
      showToast('Sign in to save favorite paint colors.');
      navigate('login');
      return;
    }
    setSavingFavId(color._id);
    try {
      const res = await api.toggleFavoriteColor(color._id);
      const nextFavs = res?.favoriteColors || [];
      onUserUpdated({ ...currentUser, favoriteColors: nextFavs });
      const added = !favoriteIds.has(color._id);
      showToast(added ? `Saved ${color.name} to Favorites` : `Removed ${color.name} from Favorites`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update favorites.');
    } finally {
      setSavingFavId(null);
    }
  };

  const handleUseInVisualizer = (shade: {
    _id?: string;
    name: string;
    hex: string;
    rgb?: string;
    code?: string;
    category?: string;
  }) => {
    visualizerHandoff.setPendingColor({
      id: shade._id,
      name: shade.name,
      hex: shade.hex,
      rgb: shade.rgb || formatRgbString(shade.hex),
      code: shade.code,
      family: shade.category,
    });
    recordRecent(shade);
    setSelectedColor(null);
    navigate('visualizer');
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedFamily('All');
    setSortBy('family');
  };

  const familyCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of colors) {
      counts.set(c.category, (counts.get(c.category) || 0) + 1);
    }
    return counts;
  }, [colors]);

  const harmonies = selectedColor ? getHarmonies(selectedColor.hex) : null;

  return (
    <div className="bg-[#F9F8F6] min-h-screen">
      {/* Header Band */}
      <section className="bg-white border-b border-[#E6E2DB]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#71717A]">
            Architectural Paint Library
          </p>
          <div className="mt-2 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#18181B] tracking-tight">
                Explore All Paint Colors
              </h1>
              <p className="text-sm sm:text-base text-[#52525B] mt-2 max-w-2xl leading-relaxed">
                Search curated interior shades across 14 families. Inspect exact HEX and RGB
                values, preview coordinating harmonies, and apply any shade directly to your room.
              </p>
            </div>
            <div className="text-sm font-medium text-[#52525B] tabular-nums shrink-0">
              Showing <span className="font-semibold text-[#18181B]">{filteredColors.length}</span> of{' '}
              <span className="font-semibold text-[#18181B]">{colors.length}</span> shades
            </div>
          </div>

          {/* Search & Sort Controls */}
          <div className="mt-8 flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="relative flex-1 max-w-xl">
              <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by color name, code (e.g. SWP-BU03), HEX, or tag..."
                className="w-full pl-10 pr-9 py-2.5 bg-[#F9F8F6] border border-[#E6E2DB] rounded-md text-sm text-[#18181B] placeholder:text-[#71717A] focus:bg-white focus:border-[#1E3A5F] focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="p-1 text-[#71717A] hover:text-[#18181B] absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <div className="inline-flex items-center gap-2 bg-[#F9F8F6] border border-[#E6E2DB] rounded-md px-3 py-2">
                <SlidersHorizontal className="w-4 h-4 text-[#71717A]" />
                <label htmlFor="sort-colors" className="text-xs font-medium text-[#71717A] whitespace-nowrap">
                  Sort
                </label>
                <select
                  id="sort-colors"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="bg-transparent text-sm font-medium text-[#18181B] focus:outline-none cursor-pointer"
                >
                  <option value="family">Color Family</option>
                  <option value="name-asc">Alphabetical (A–Z)</option>
                  <option value="name-desc">Alphabetical (Z–A)</option>
                  <option value="lightest">Lightest First</option>
                  <option value="darkest">Deepest First</option>
                </select>
              </div>

              {(searchQuery || selectedFamily !== 'All' || sortBy !== 'family') && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-3.5 py-2.5 text-xs font-semibold text-[#1E3A5F] border border-[#E6E2DB] hover:border-[#1E3A5F] bg-white rounded-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {/* 14 Family Filter Strip */}
          <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-subtle">
            <button
              type="button"
              onClick={() => setSelectedFamily('All')}
              className={`px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                selectedFamily === 'All'
                  ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                  : 'bg-white text-[#3F3F46] border-[#E6E2DB] hover:border-[#18181B]'
              }`}
            >
              All Families ({colors.length})
            </button>
            {COLOR_FAMILIES.map((family) => {
              const active = selectedFamily === family;
              const count = familyCounts.get(family) || 0;
              return (
                <button
                  key={family}
                  type="button"
                  onClick={() => setSelectedFamily(family)}
                  className={`inline-flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                    active
                      ? 'bg-[#18181B] text-white border-[#18181B] font-semibold'
                      : 'bg-white text-[#3F3F46] border-[#E6E2DB] hover:border-[#18181B]'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-sm border border-black/15 shrink-0"
                    style={{ backgroundColor: FAMILY_SWATCH_PREVIEW[family] }}
                  />
                  <span>{family}</span>
                  {count > 0 && (
                    <span className={`tabular-nums ${active ? 'text-white/75' : 'text-[#71717A]'}`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Swatch Grid */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: 18 }).map((_, idx) => (
              <div key={idx} className="bg-white border border-[#E6E2DB] rounded-md overflow-hidden animate-pulse">
                <div className="aspect-[4/3] bg-[#EAE7E1]" />
                <div className="p-3 space-y-2">
                  <div className="h-3.5 bg-[#EAE7E1] rounded w-3/4" />
                  <div className="h-3 bg-[#EAE7E1] rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-white border border-[#FECACA] text-[#991B1B] rounded-md p-6 text-sm">
            {error}
          </div>
        ) : filteredColors.length === 0 ? (
          <div className="bg-white border border-[#E6E2DB] rounded-md py-16 px-6 text-center">
            <h2 className="font-display text-2xl font-medium text-[#18181B]">No matching shades found</h2>
            <p className="text-sm text-[#52525B] mt-2">
              Try a different color name, HEX value, or clear your current filters.
            </p>
            <button
              onClick={clearFilters}
              className="mt-6 px-5 py-2.5 rounded-md bg-[#1E3A5F] text-white text-sm font-semibold hover:bg-[#152A45] transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {filteredColors.map((color) => {
              const isFav = favoriteIds.has(color._id);
              const inkOnSwatch = getContrastText(color.hex);
              return (
                <div
                  key={color._id}
                  className="group bg-white border border-[#E6E2DB] rounded-md overflow-hidden hover:border-[#1E3A5F] transition-colors flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => handleOpenColor(color)}
                    className="relative aspect-[4/3] w-full text-left cursor-pointer overflow-hidden"
                    style={{ backgroundColor: color.hex }}
                    aria-label={`Inspect ${color.name} (${color.hex})`}
                  >
                    <span
                      className="absolute top-2.5 left-2.5 text-[10px] font-mono font-medium uppercase tracking-wider opacity-0 group-hover:opacity-90 transition-opacity"
                      style={{ color: inkOnSwatch }}
                    >
                      {color.code || 'SWP'}
                    </span>
                  </button>

                  <div className="p-3 bg-white flex-1 flex flex-col justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenColor(color)}
                      className="text-left cursor-pointer"
                    >
                      <div className="text-sm font-semibold text-[#18181B] leading-snug line-clamp-1 group-hover:text-[#1E3A5F] transition-colors">
                        {color.name}
                      </div>
                      <div className="mt-0.5 text-[11px] font-mono text-[#71717A] tabular-nums">
                        {color.hex.toUpperCase()}
                        {color.code ? ` · ${color.code}` : ''}
                      </div>
                    </button>

                    <div className="flex items-center justify-between pt-1.5 border-t border-[#F4F2EE]">
                      <span className="text-[11px] text-[#71717A] truncate pr-1">
                        {color.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(color)}
                        disabled={savingFavId === color._id}
                        aria-label={isFav ? `Remove ${color.name} from favorites` : `Save ${color.name} to favorites`}
                        className={`p-1 rounded transition-colors cursor-pointer shrink-0 ${
                          isFav
                            ? 'text-[#991B1B]'
                            : 'text-[#A1A1AA] hover:text-[#991B1B]'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Color Detail Modal */}
      {selectedColor && harmonies && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setSelectedColor(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="color-detail-title"
        >
          <div
            className="bg-white w-full max-w-2xl rounded-lg overflow-hidden shadow-2xl border border-[#E6E2DB] max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Large Swatch Banner */}
            <div
              className="relative h-44 sm:h-52 w-full flex flex-col justify-between p-6 shrink-0"
              style={{ backgroundColor: selectedColor.hex }}
            >
              <div className="flex items-center justify-between">
                <span
                  className="text-xs font-mono font-semibold uppercase tracking-widest"
                  style={{ color: getContrastText(selectedColor.hex) }}
                >
                  {selectedColor.code || 'SWP'} &middot; {selectedColor.category}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedColor(null)}
                  aria-label="Close color details"
                  className="p-1.5 rounded-full bg-black/20 hover:bg-black/35 text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div>
                <h2
                  id="color-detail-title"
                  className="font-display text-3xl font-medium tracking-tight"
                  style={{ color: getContrastText(selectedColor.hex) }}
                >
                  {selectedColor.name}
                </h2>
                <p
                  className="text-xs font-mono mt-1 opacity-90 tabular-nums"
                  style={{ color: getContrastText(selectedColor.hex) }}
                >
                  HEX {selectedColor.hex.toUpperCase()} &nbsp;|&nbsp; RGB {selectedColor.rgb || formatRgbString(selectedColor.hex)}
                </p>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Primary Actions */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleUseInVisualizer(selectedColor)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#1E3A5F] text-white text-sm font-semibold hover:bg-[#152A45] transition-colors cursor-pointer"
                >
                  <Paintbrush className="w-4 h-4" />
                  <span>Use This Color</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleFavorite(selectedColor)}
                  disabled={savingFavId === selectedColor._id}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-semibold border transition-colors cursor-pointer ${
                    favoriteIds.has(selectedColor._id)
                      ? 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                      : 'bg-white text-[#18181B] border-[#E6E2DB] hover:border-[#18181B]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${favoriteIds.has(selectedColor._id) ? 'fill-current' : ''}`} />
                  <span>{favoriteIds.has(selectedColor._id) ? 'Saved' : 'Add to Favorites'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyHex(selectedColor.hex)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium text-[#3F3F46] border border-[#E6E2DB] hover:bg-[#F9F8F6] transition-colors cursor-pointer"
                >
                  {copiedHex === selectedColor.hex.toUpperCase() ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span>{copiedHex === selectedColor.hex.toUpperCase() ? 'Copied' : 'Copy HEX'}</span>
                </button>
              </div>

              {/* Technical Specs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-[#E6E2DB]">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[#71717A] font-medium">
                    Color Code
                  </div>
                  <div className="text-sm font-mono font-semibold text-[#18181B] mt-0.5">
                    {selectedColor.code || 'Custom'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[#71717A] font-medium">
                    HEX Value
                  </div>
                  <div className="text-sm font-mono font-semibold text-[#18181B] mt-0.5">
                    {selectedColor.hex.toUpperCase()}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[#71717A] font-medium">
                    RGB Value
                  </div>
                  <div className="text-sm font-mono font-semibold text-[#18181B] mt-0.5 tabular-nums">
                    {selectedColor.rgb || formatRgbString(selectedColor.hex)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[#71717A] font-medium">
                    Family
                  </div>
                  <div className="text-sm font-semibold text-[#18181B] mt-0.5">
                    {selectedColor.category}
                  </div>
                </div>
              </div>

              {/* Finishes */}
              {selectedColor.finishOptions && selectedColor.finishOptions.length > 0 && (
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#71717A] mb-2">
                    Available Finishes
                  </div>
                  <div className="text-sm text-[#3F3F46]">
                    {selectedColor.finishOptions.join(' · ')}
                  </div>
                </div>
              )}

              {/* Coordinating Harmonies */}
              <div className="space-y-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                  Coordinating Color Harmonies
                </div>

                {[
                  { label: 'Complementary', items: harmonies.complementary },
                  { label: 'Analogous', items: harmonies.analogous },
                  { label: 'Monochromatic', items: harmonies.monochromatic },
                ].map((group) => (
                  <div key={group.label}>
                    <div className="text-xs font-medium text-[#52525B] mb-2">{group.label}</div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {group.items.map((hex) => (
                        <button
                          key={`${group.label}-${hex}`}
                          type="button"
                          onClick={() =>
                            handleUseInVisualizer({
                              name: `${selectedColor.name} ${group.label}`,
                              hex,
                              category: selectedColor.category,
                            })
                          }
                          className="group/h border border-[#E6E2DB] rounded-md overflow-hidden text-left hover:border-[#1E3A5F] transition-colors cursor-pointer"
                        >
                          <div className="h-12 w-full" style={{ backgroundColor: hex }} />
                          <div className="px-2 py-1.5 flex items-center justify-between text-[11px] font-mono text-[#3F3F46]">
                            <span>{hex}</span>
                            <ArrowRight className="w-3 h-3 opacity-0 group-hover/h:opacity-100 text-[#1E3A5F]" />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-md bg-[#18181B] text-white text-sm font-medium shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
};
