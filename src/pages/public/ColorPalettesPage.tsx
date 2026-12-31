import React, { useMemo, useState } from 'react';
import { ColorPalette, User } from '../../types';
import { api } from '../../services/api';
import { CURATED_PALETTES, PALETTE_CATEGORIES } from '../../data/palettesAndCollections';
import { getContrastText } from '../../utils/colorMath';
import { visualizerHandoff } from '../../utils/visualizerHandoff';
import { Heart, Copy, Check, Paintbrush, Eye, X, Bookmark, BookmarkCheck } from 'lucide-react';

interface ColorPalettesPageProps {
  currentUser: User | null;
  onUserUpdated: (user: User) => void;
  navigate: (route: string, param?: string) => void;
}

export const ColorPalettesPage: React.FC<ColorPalettesPageProps> = ({
  currentUser,
  onUserUpdated,
  navigate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activePalette, setActivePalette] = useState<ColorPalette | null>(null);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2600);
  };

  const savedPaletteIds = useMemo(
    () => new Set(currentUser?.favoritePalettes || []),
    [currentUser]
  );

  const filteredPalettes = useMemo(() => {
    if (selectedCategory === 'All') return CURATED_PALETTES;
    return CURATED_PALETTES.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  const handleToggleSavePalette = async (palette: ColorPalette) => {
    if (!currentUser) {
      showToast('Sign in to save color palettes.');
      navigate('login');
      return;
    }
    setBusyId(palette.id);
    try {
      const res = await api.toggleFavoritePalette(palette.id);
      const next = res?.favoritePalettes || [];
      onUserUpdated({ ...currentUser, favoritePalettes: next });
      const isNowSaved = next.includes(palette.id);
      showToast(isNowSaved ? `Saved "${palette.name}"` : `Removed "${palette.name}"`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save palette.');
    } finally {
      setBusyId(null);
    }
  };

  const handleAddPaletteColorsToFavorites = async (palette: ColorPalette) => {
    if (!currentUser) {
      showToast('Sign in to save favorite colors.');
      navigate('login');
      return;
    }
    setBusyId(`colors-${palette.id}`);
    try {
      const allColors = await api.getColors();
      const catalog = Array.isArray(allColors) ? allColors : [];
      const currentFavIds = new Set(currentUser.favoriteColors || []);
      let addedCount = 0;
      let latestFavs = currentUser.favoriteColors || [];

      for (const swatch of palette.swatches) {
        const match = catalog.find(
          (c) =>
            c.hex.toUpperCase() === swatch.hex.toUpperCase() ||
            c.name.toLowerCase() === swatch.name.toLowerCase()
        );
        if (match && !currentFavIds.has(match._id)) {
          const res = await api.toggleFavoriteColor(match._id);
          latestFavs = res?.favoriteColors || latestFavs;
          currentFavIds.add(match._id);
          addedCount += 1;
        }
      }

      onUserUpdated({ ...currentUser, favoriteColors: latestFavs });
      showToast(
        addedCount > 0
          ? `Added ${addedCount} palette color${addedCount === 1 ? '' : 's'} to Favorites`
          : 'All palette colors are already in your Favorites'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to add colors to favorites.');
    } finally {
      setBusyId(null);
    }
  };

  const handleApplyPalette = (palette: ColorPalette) => {
    visualizerHandoff.setPendingPalette(palette);
    setActivePalette(null);
    navigate('visualizer');
  };

  const handleCopyHex = async (hex: string) => {
    const val = hex.toUpperCase();
    try {
      await navigator.clipboard.writeText(val);
      setCopiedHex(val);
      showToast(`Copied ${val}`);
      window.setTimeout(() => setCopiedHex(null), 1600);
    } catch {
      showToast(`HEX: ${val}`);
    }
  };

  return (
    <div className="bg-[#F9F8F6] min-h-screen">
      {/* Header Band */}
      <section className="bg-white border-b border-[#E6E2DB]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#71717A]">
            Coordinated Design Stories
          </p>
          <div className="mt-2 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#18181B] tracking-tight">
                Curated Color Palettes
              </h1>
              <p className="text-sm sm:text-base text-[#52525B] mt-2 max-w-2xl leading-relaxed">
                Harmonized multi-wall color combinations tailored for ceilings, primary walls,
                accents, and architectural trim. Save any palette or apply it directly to your room.
              </p>
            </div>
            <div className="text-sm text-[#52525B] tabular-nums">
              <span className="font-semibold text-[#18181B]">{filteredPalettes.length}</span> curated palettes
            </div>
          </div>

          {/* Category Filters */}
          <div className="mt-7 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-subtle">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                selectedCategory === 'All'
                  ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                  : 'bg-white text-[#3F3F46] border-[#E6E2DB] hover:border-[#18181B]'
              }`}
            >
              All Categories ({CURATED_PALETTES.length})
            </button>
            {PALETTE_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                  selectedCategory === category
                    ? 'bg-[#18181B] text-white border-[#18181B] font-semibold'
                    : 'bg-white text-[#3F3F46] border-[#E6E2DB] hover:border-[#18181B]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Palette Cards Grid */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {filteredPalettes.map((palette) => {
            const isSaved = savedPaletteIds.has(palette.id);
            return (
              <article
                key={palette.id}
                className="bg-white border border-[#E6E2DB] rounded-md overflow-hidden flex flex-col"
              >
                {/* Preview Strip */}
                <div className="flex h-40 w-full">
                  {palette.swatches.map((swatch) => (
                    <button
                      key={swatch.code}
                      type="button"
                      onClick={() => handleCopyHex(swatch.hex)}
                      title={`Copy ${swatch.name} (${swatch.hex})`}
                      className="flex-1 relative group cursor-pointer transition-all hover:flex-[1.25]"
                      style={{ backgroundColor: swatch.hex }}
                    >
                      <span
                        className="absolute bottom-2 inset-x-1 text-[10px] font-mono opacity-0 group-hover:opacity-95 transition-opacity truncate text-center"
                        style={{ color: getContrastText(swatch.hex) }}
                      >
                        {swatch.hex}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Details */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717A]">
                          {palette.category} &middot; {palette.swatches.length} Shades
                        </div>
                        <h2 className="font-display text-2xl font-medium text-[#18181B] mt-1">
                          {palette.name}
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleSavePalette(palette)}
                        disabled={busyId === palette.id}
                        aria-label={isSaved ? 'Remove saved palette' : 'Save palette'}
                        className={`p-2 rounded-md border transition-colors cursor-pointer shrink-0 ${
                          isSaved
                            ? 'bg-[#EEF3F8] border-[#1E3A5F] text-[#1E3A5F]'
                            : 'bg-white border-[#E6E2DB] text-[#52525B] hover:border-[#18181B]'
                        }`}
                      >
                        {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                      </button>
                    </div>

                    <p className="text-sm text-[#52525B] mt-2 leading-relaxed">
                      {palette.description}
                    </p>

                    {/* Swatch Metadata Table */}
                    <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                      {palette.swatches.map((swatch) => (
                        <div key={swatch.code} className="min-w-0">
                          <div className="text-xs font-semibold text-[#18181B] truncate">
                            {swatch.name}
                          </div>
                          <div className="text-[11px] font-mono text-[#71717A] tabular-nums">
                            {swatch.hex}
                          </div>
                          <div className="text-[10px] text-[#71717A] truncate">{swatch.family}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-6 pt-5 border-t border-[#E6E2DB] flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleApplyPalette(palette)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#1E3A5F] text-white text-xs font-semibold hover:bg-[#152A45] transition-colors cursor-pointer"
                    >
                      <Paintbrush className="w-3.5 h-3.5" />
                      <span>Apply Palette to Room</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePalette(palette)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#E6E2DB] text-[#18181B] text-xs font-semibold hover:border-[#18181B] transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Palette</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddPaletteColorsToFavorites(palette)}
                      disabled={busyId === `colors-${palette.id}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-[#52525B] hover:text-[#991B1B] hover:bg-[#FEF2F2] text-xs font-medium transition-colors cursor-pointer ml-auto"
                    >
                      <Heart className="w-3.5 h-3.5" />
                      <span>
                        {busyId === `colors-${palette.id}` ? 'Saving...' : 'Save Colors'}
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Palette Detail Modal */}
      {activePalette && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setActivePalette(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white w-full max-w-3xl rounded-lg overflow-hidden shadow-2xl border border-[#E6E2DB] max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-44 w-full overflow-hidden shrink-0">
              <img
                src={activePalette.roomImage}
                alt={activePalette.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#18181B]/75 to-transparent" />
              <button
                type="button"
                onClick={() => setActivePalette(null)}
                aria-label="Close palette details"
                className="absolute top-4 right-4 p-1.5 rounded-full bg-black/30 hover:bg-black/50 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-4 left-6 right-6 text-white">
                <div className="text-[11px] uppercase tracking-widest text-white/80">
                  {activePalette.category}
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-medium mt-0.5">
                  {activePalette.name}
                </h2>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              <p className="text-sm text-[#52525B] leading-relaxed">{activePalette.description}</p>

              <div className="divide-y divide-[#E6E2DB] border border-[#E6E2DB] rounded-md overflow-hidden">
                {activePalette.swatches.map((swatch) => (
                  <div
                    key={swatch.code}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-white"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className="w-12 h-12 rounded-md border border-black/10 shrink-0"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#18181B]">{swatch.name}</div>
                        <div className="text-xs text-[#71717A] font-mono tabular-nums">
                          {swatch.code} &middot; {swatch.hex} &middot; RGB {swatch.rgb}
                        </div>
                        <div className="text-[11px] text-[#52525B] mt-0.5">
                          {swatch.family}
                          {swatch.role ? ` · Suggested: ${swatch.role}` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopyHex(swatch.hex)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#E6E2DB] text-xs font-medium text-[#3F3F46] hover:bg-[#F9F8F6] cursor-pointer"
                      >
                        {copiedHex === swatch.hex.toUpperCase() ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{swatch.hex}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          visualizerHandoff.setPendingColor({
                            name: swatch.name,
                            hex: swatch.hex,
                            rgb: swatch.rgb,
                            code: swatch.code,
                            family: swatch.family,
                          });
                          setActivePalette(null);
                          navigate('visualizer');
                        }}
                        className="px-3 py-1.5 rounded bg-[#1E3A5F] text-white text-xs font-semibold hover:bg-[#152A45] cursor-pointer"
                      >
                        Use Shade
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleToggleSavePalette(activePalette)}
                  className="px-4 py-2.5 rounded-md border border-[#E6E2DB] text-sm font-semibold text-[#18181B] hover:border-[#18181B] cursor-pointer"
                >
                  {savedPaletteIds.has(activePalette.id) ? 'Saved in Favorites' : 'Save Palette'}
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPalette(activePalette)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#1E3A5F] text-white text-sm font-semibold hover:bg-[#152A45] cursor-pointer"
                >
                  <Paintbrush className="w-4 h-4" />
                  <span>Apply Palette to Room</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-md bg-[#18181B] text-white text-sm font-medium shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
};
