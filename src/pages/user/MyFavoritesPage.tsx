import React, { useEffect, useMemo, useState } from 'react';
import { Color, ColorCollection, ColorPalette, Pattern, User } from '../../types';
import { api } from '../../services/api';
import { CURATED_COLLECTIONS, CURATED_PALETTES } from '../../data/palettesAndCollections';
import { visualizerHandoff } from '../../utils/visualizerHandoff';
import {
  Heart,
  Trash2,
  Paintbrush,
  Copy,
  Check,
  Bookmark,
  Layers,
  ArrowRight,
  SwatchBook,
} from 'lucide-react';

interface MyFavoritesPageProps {
  currentUser: User;
  onUserUpdated: (user: User) => void;
  navigate: (route: string, param?: string) => void;
}

type FavTab = 'colors' | 'palettes' | 'collections' | 'wallpapers';

export const MyFavoritesPage: React.FC<MyFavoritesPageProps> = ({
  currentUser,
  onUserUpdated,
  navigate,
}) => {
  const [activeTab, setActiveTab] = useState<FavTab>('colors');
  const [allColors, setAllColors] = useState<Color[]>([]);
  const [allPatterns, setAllPatterns] = useState<Pattern[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([api.getColors(), api.getPatterns(), api.getProfile().catch(() => null)])
      .then(([colorsList, patternsList, freshUser]) => {
        if (!active) return;
        setAllColors(Array.isArray(colorsList) ? colorsList : []);
        setAllPatterns(Array.isArray(patternsList) ? patternsList : []);
        if (freshUser) onUserUpdated(freshUser);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2400);
  };

  const favoriteColors = useMemo(() => {
    const keys = new Set(currentUser.favoriteColors || []);
    return allColors.filter((c) => keys.has(c._id) || keys.has(c.name));
  }, [allColors, currentUser.favoriteColors]);

  const savedPalettes: ColorPalette[] = useMemo(() => {
    const ids = new Set(currentUser.favoritePalettes || []);
    return CURATED_PALETTES.filter((p) => ids.has(p.id));
  }, [currentUser.favoritePalettes]);

  const savedCollections: ColorCollection[] = useMemo(() => {
    const ids = new Set(currentUser.savedCollections || []);
    return CURATED_COLLECTIONS.filter((c) => ids.has(c.id));
  }, [currentUser.savedCollections]);

  const favoritePatterns = useMemo(() => {
    const keys = new Set(currentUser.favoritePatterns || []);
    return allPatterns.filter((p) => keys.has(p._id) || keys.has(p.name));
  }, [allPatterns, currentUser.favoritePatterns]);

  const handleRemoveColor = async (color: Color) => {
    const key = (currentUser.favoriteColors || []).includes(color._id) ? color._id : color.name;
    try {
      const res = await api.toggleFavoriteColor(key);
      onUserUpdated({ ...currentUser, favoriteColors: res.favoriteColors });
      showToast(`Removed ${color.name} from Favorites`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update favorites.');
    }
  };

  const handleRemovePalette = async (palette: ColorPalette) => {
    try {
      const res = await api.toggleFavoritePalette(palette.id);
      onUserUpdated({ ...currentUser, favoritePalettes: res.favoritePalettes });
      showToast(`Removed "${palette.name}"`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to remove palette.');
    }
  };

  const handleRemoveCollection = async (collection: ColorCollection) => {
    try {
      const res = await api.toggleSavedCollection(collection.id);
      onUserUpdated({ ...currentUser, savedCollections: res.savedCollections });
      showToast(`Removed "${collection.title}"`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to remove collection.');
    }
  };

  const handleRemovePattern = async (pattern: Pattern) => {
    const key = (currentUser.favoritePatterns || []).includes(pattern._id)
      ? pattern._id
      : pattern.name;
    try {
      const res = await api.toggleFavoritePattern(key);
      onUserUpdated({ ...currentUser, favoritePatterns: res.favoritePatterns });
      showToast(`Removed "${pattern.name}"`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to remove wallpaper.');
    }
  };

  const handleCopyHex = async (hex: string) => {
    const value = hex.toUpperCase();
    try {
      await navigator.clipboard.writeText(value);
      setCopiedHex(value);
      showToast(`Copied ${value}`);
      window.setTimeout(() => setCopiedHex(null), 1600);
    } catch {
      showToast(`HEX: ${value}`);
    }
  };

  return (
    <div className="bg-[#F9F8F6] min-h-screen">
      {/* Header Band */}
      <section className="bg-white border-b border-[#E6E2DB]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#71717A]">
            Personal Library
          </p>
          <div className="mt-1.5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#18181B] tracking-tight">
                My Favorites
              </h1>
              <p className="text-sm text-[#52525B] mt-1.5">
                Saved paint shades, coordinated palettes, room collections, and wallpaper textures
                synced to your account.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('explore-colors')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1E3A5F] text-white text-xs font-semibold hover:bg-[#152A45] cursor-pointer self-start sm:self-auto"
            >
              <SwatchBook className="w-3.5 h-3.5" />
              <span>Explore More Colors</span>
            </button>
          </div>

          {/* Underline Tabs */}
          <div className="mt-8 flex items-center gap-6 overflow-x-auto border-b border-[#E6E2DB] -mb-[1px]">
            {([
              { id: 'colors', label: `Favorite Colors (${favoriteColors.length})` },
              { id: 'palettes', label: `Saved Palettes (${savedPalettes.length})` },
              { id: 'collections', label: `Saved Collections (${savedCollections.length})` },
              { id: 'wallpapers', label: `Wallpapers (${favoritePatterns.length})` },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'border-[#1E3A5F] text-[#1E3A5F] font-semibold'
                    : 'border-transparent text-[#52525B] hover:text-[#18181B] font-medium'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="bg-white border border-[#E6E2DB] rounded-md h-52 animate-pulse" />
            ))}
          </div>
        ) : activeTab === 'colors' ? (
          favoriteColors.length === 0 ? (
            <div className="bg-white border border-[#E6E2DB] rounded-md py-16 px-6 text-center">
              <Heart className="w-8 h-8 text-[#D4D0C8] mx-auto mb-3" />
              <h2 className="font-display text-2xl font-medium text-[#18181B]">No favorite colors yet</h2>
              <p className="text-sm text-[#52525B] mt-2">
                Click the heart icon on any shade while exploring to save it here.
              </p>
              <button
                onClick={() => navigate('explore-colors')}
                className="mt-6 px-5 py-2.5 rounded-md bg-[#1E3A5F] text-white text-sm font-semibold hover:bg-[#152A45] cursor-pointer"
              >
                Browse Paint Colors
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {favoriteColors.map((color) => (
                <div
                  key={color._id}
                  className="bg-white border border-[#E6E2DB] rounded-md overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] w-full" style={{ backgroundColor: color.hex }} />
                  <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-[#18181B] truncate">{color.name}</div>
                      <div className="text-[11px] font-mono text-[#71717A] tabular-nums mt-0.5">
                        {color.hex.toUpperCase()}
                        {color.code ? ` · ${color.code}` : ''}
                      </div>
                      <div className="text-[11px] text-[#71717A] mt-0.5">{color.category}</div>
                    </div>

                    <div className="flex items-center gap-1.5 pt-2.5 border-t border-[#F4F2EE]">
                      <button
                        type="button"
                        onClick={() => {
                          visualizerHandoff.setPendingColor({
                            id: color._id,
                            name: color.name,
                            hex: color.hex,
                            rgb: color.rgb,
                            code: color.code,
                            family: color.category,
                          });
                          navigate('visualizer');
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded bg-[#1E3A5F] text-white text-[11px] font-semibold hover:bg-[#152A45] cursor-pointer"
                      >
                        <Paintbrush className="w-3 h-3" />
                        <span>Apply</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyHex(color.hex)}
                        aria-label={`Copy ${color.hex}`}
                        className="p-1.5 rounded border border-[#E6E2DB] text-[#52525B] hover:text-[#18181B] cursor-pointer"
                      >
                        {copiedHex === color.hex.toUpperCase() ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveColor(color)}
                        aria-label={`Remove ${color.name}`}
                        className="p-1.5 rounded border border-[#E6E2DB] text-[#71717A] hover:text-[#991B1B] hover:border-[#FECACA] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : activeTab === 'palettes' ? (
          savedPalettes.length === 0 ? (
            <div className="bg-white border border-[#E6E2DB] rounded-md py-16 px-6 text-center">
              <Bookmark className="w-8 h-8 text-[#D4D0C8] mx-auto mb-3" />
              <h2 className="font-display text-2xl font-medium text-[#18181B]">No saved palettes yet</h2>
              <p className="text-sm text-[#52525B] mt-2">
                Bookmark coordinated room palettes to revisit and apply them anytime.
              </p>
              <button
                onClick={() => navigate('color-palettes')}
                className="mt-6 px-5 py-2.5 rounded-md bg-[#1E3A5F] text-white text-sm font-semibold hover:bg-[#152A45] cursor-pointer"
              >
                Browse Color Palettes
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {savedPalettes.map((palette) => (
                <div
                  key={palette.id}
                  className="bg-white border border-[#E6E2DB] rounded-md overflow-hidden flex flex-col"
                >
                  <div className="flex h-32 w-full">
                    {palette.swatches.map((s) => (
                      <div key={s.code} className="flex-1" style={{ backgroundColor: s.hex }} />
                    ))}
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                        {palette.category} &middot; {palette.swatches.length} Shades
                      </div>
                      <h3 className="font-display text-xl font-medium text-[#18181B] mt-0.5">
                        {palette.name}
                      </h3>
                      <p className="text-xs text-[#52525B] mt-1.5 leading-relaxed">
                        {palette.description}
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-[#E6E2DB] flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => {
                          visualizerHandoff.setPendingPalette(palette);
                          navigate('visualizer');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#1E3A5F] text-white text-xs font-semibold hover:bg-[#152A45] cursor-pointer"
                      >
                        <Paintbrush className="w-3.5 h-3.5" />
                        <span>Apply to Room</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemovePalette(palette)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#71717A] hover:text-[#991B1B] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : activeTab === 'collections' ? (
          savedCollections.length === 0 ? (
            <div className="bg-white border border-[#E6E2DB] rounded-md py-16 px-6 text-center">
              <Layers className="w-8 h-8 text-[#D4D0C8] mx-auto mb-3" />
              <h2 className="font-display text-2xl font-medium text-[#18181B]">No saved collections yet</h2>
              <p className="text-sm text-[#52525B] mt-2">
                Save room-by-room inspiration collections to build your design board.
              </p>
              <button
                onClick={() => navigate('color-collections')}
                className="mt-6 px-5 py-2.5 rounded-md bg-[#1E3A5F] text-white text-sm font-semibold hover:bg-[#152A45] cursor-pointer"
              >
                Explore Collections
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedCollections.map((collection) => (
                <div
                  key={collection.id}
                  className="bg-white border border-[#E6E2DB] rounded-md overflow-hidden flex flex-col"
                >
                  <img
                    src={collection.bannerImage}
                    alt={collection.title}
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <div className="flex h-2.5 w-full">
                    {collection.swatches.map((s) => (
                      <div key={s.code} className="flex-1" style={{ backgroundColor: s.hex }} />
                    ))}
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                        {collection.roomType}
                      </div>
                      <h3 className="font-display text-xl font-medium text-[#18181B] mt-0.5">
                        {collection.title}
                      </h3>
                    </div>
                    <div className="mt-4 pt-4 border-t border-[#E6E2DB] flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => navigate('color-collections', collection.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A5F] hover:text-[#152A45] cursor-pointer"
                      >
                        <span>Open Collection</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveCollection(collection)}
                        className="text-xs text-[#71717A] hover:text-[#991B1B] cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : favoritePatterns.length === 0 ? (
          <div className="bg-white border border-[#E6E2DB] rounded-md py-16 px-6 text-center">
            <Layers className="w-8 h-8 text-[#D4D0C8] mx-auto mb-3" />
            <h2 className="font-display text-2xl font-medium text-[#18181B]">No favorite wallpapers yet</h2>
            <p className="text-sm text-[#52525B] mt-2">
              Open the Room Visualizer and heart any wallpaper pattern to save it here.
            </p>
            <button
              onClick={() => navigate('visualizer')}
              className="mt-6 px-5 py-2.5 rounded-md bg-[#1E3A5F] text-white text-sm font-semibold hover:bg-[#152A45] cursor-pointer"
            >
              Open Room Visualizer
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
            {favoritePatterns.map((pattern) => (
              <div
                key={pattern._id}
                className="bg-white border border-[#E6E2DB] rounded-md overflow-hidden flex flex-col"
              >
                <img
                  src={pattern.imageUrl}
                  alt={pattern.name}
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="p-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#18181B] truncate">
                      {pattern.name}
                    </div>
                    <div className="text-[11px] text-[#71717A] truncate">{pattern.style}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemovePattern(pattern)}
                    aria-label={`Remove ${pattern.name}`}
                    className="p-1.5 rounded border border-[#E6E2DB] text-[#71717A] hover:text-[#991B1B] cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-md bg-[#18181B] text-white text-sm font-medium shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
};
