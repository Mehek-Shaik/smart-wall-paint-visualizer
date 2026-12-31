import React, { useEffect, useMemo, useState } from 'react';
import { ColorCollection, User } from '../../types';
import { api } from '../../services/api';
import { CURATED_COLLECTIONS } from '../../data/palettesAndCollections';
import { visualizerHandoff } from '../../utils/visualizerHandoff';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Copy,
  Check,
  Heart,
  Paintbrush,
} from 'lucide-react';

interface ColorCollectionsPageProps {
  initialCollectionId?: string;
  currentUser: User | null;
  onUserUpdated: (user: User) => void;
  navigate: (route: string, param?: string) => void;
}

export const ColorCollectionsPage: React.FC<ColorCollectionsPageProps> = ({
  initialCollectionId,
  currentUser,
  onUserUpdated,
  navigate,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(initialCollectionId || null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setSelectedId(initialCollectionId || null);
  }, [initialCollectionId]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2600);
  };

  const savedCollections = useMemo(
    () => new Set(currentUser?.savedCollections || []),
    [currentUser]
  );

  const activeCollection: ColorCollection | null = useMemo(() => {
    if (!selectedId) return null;
    return CURATED_COLLECTIONS.find((c) => c.id === selectedId) || null;
  }, [selectedId]);

  const handleToggleSaveCollection = async (collection: ColorCollection) => {
    if (!currentUser) {
      showToast('Sign in to save color collections.');
      navigate('login');
      return;
    }
    setBusyKey(collection.id);
    try {
      const res = await api.toggleSavedCollection(collection.id);
      const next = res?.savedCollections || [];
      onUserUpdated({ ...currentUser, savedCollections: next });
      showToast(
        next.includes(collection.id)
          ? `Saved "${collection.title}"`
          : `Removed "${collection.title}"`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save collection.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleSaveSingleShade = async (hex: string, name: string) => {
    if (!currentUser) {
      showToast('Sign in to save favorite shades.');
      navigate('login');
      return;
    }
    setBusyKey(`shade-${hex}`);
    try {
      const allColors = await api.getColors();
      const catalog = Array.isArray(allColors) ? allColors : [];
      const match = catalog.find(
        (c) =>
          c.hex.toUpperCase() === hex.toUpperCase() ||
          c.name.toLowerCase() === name.toLowerCase()
      );
      if (!match) {
        showToast(`${name} is ready to use in the Room Visualizer.`);
        return;
      }
      const res = await api.toggleFavoriteColor(match._id);
      onUserUpdated({ ...currentUser, favoriteColors: res?.favoriteColors || [] });
      showToast(`Updated Favorites with ${name}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update favorites.');
    } finally {
      setBusyKey(null);
    }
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

  const handleApplyShade = (swatch: {
    name: string;
    hex: string;
    rgb: string;
    code: string;
    family: string;
  }) => {
    visualizerHandoff.setPendingColor({
      name: swatch.name,
      hex: swatch.hex,
      rgb: swatch.rgb,
      code: swatch.code,
      family: swatch.family,
    });
    navigate('visualizer');
  };

  if (activeCollection) {
    const isSaved = savedCollections.has(activeCollection.id);
    return (
      <div className="bg-[#F9F8F6] min-h-screen">
        {/* Banner Hero */}
        <section className="relative h-[320px] sm:h-[380px] w-full overflow-hidden bg-[#27272A]">
          <img
            src={activeCollection.bannerImage}
            alt={activeCollection.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#18181B]/80 via-[#18181B]/30 to-[#18181B]/10" />
          <div className="absolute inset-0 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col justify-between">
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-white/90 hover:text-white self-start cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Collections</span>
            </button>

            <div className="max-w-2xl text-white">
              <div className="text-xs font-semibold uppercase tracking-[0.12em] text-white/80">
                {activeCollection.roomType} &middot; {activeCollection.swatches.length} Curated Shades
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-medium mt-1.5 tracking-tight">
                {activeCollection.title}
              </h1>
              <p className="text-sm sm:text-base text-white/90 mt-2.5 leading-relaxed">
                {activeCollection.description}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleToggleSaveCollection(activeCollection)}
                  disabled={busyKey === activeCollection.id}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    isSaved
                      ? 'bg-white text-[#1E3A5F]'
                      : 'bg-[#1E3A5F] text-white hover:bg-[#152A45]'
                  }`}
                >
                  {isSaved ? (
                    <BookmarkCheck className="w-4 h-4" />
                  ) : (
                    <Bookmark className="w-4 h-4" />
                  )}
                  <span>{isSaved ? 'Collection Saved' : 'Save Collection'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    visualizerHandoff.setPendingPalette({
                      id: activeCollection.id,
                      name: activeCollection.title,
                      category: activeCollection.roomType,
                      description: activeCollection.description,
                      roomImage: activeCollection.bannerImage,
                      swatches: activeCollection.swatches,
                    });
                    navigate('visualizer');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-white/95 text-[#18181B] text-xs font-semibold hover:bg-white transition-colors cursor-pointer"
                >
                  <Paintbrush className="w-4 h-4" />
                  <span>Try Collection in Room</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Individual Shades */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h2 className="font-display text-2xl font-medium text-[#18181B] mb-6">
            Shades in This Collection
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeCollection.swatches.map((swatch) => (
              <div
                key={swatch.code}
                className="bg-white border border-[#E6E2DB] rounded-md overflow-hidden flex flex-col"
              >
                <div className="h-44 w-full" style={{ backgroundColor: swatch.hex }} />
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                      {swatch.family}
                    </div>
                    <h3 className="text-lg font-semibold text-[#18181B] mt-0.5">{swatch.name}</h3>
                    <div className="text-xs font-mono text-[#71717A] tabular-nums mt-1">
                      {swatch.code} &middot; {swatch.hex} &middot; RGB {swatch.rgb}
                    </div>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#E6E2DB] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleApplyShade(swatch)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#1E3A5F] text-white text-xs font-semibold hover:bg-[#152A45] cursor-pointer"
                    >
                      <Paintbrush className="w-3.5 h-3.5" />
                      <span>Use in Room</span>
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopyHex(swatch.hex)}
                        aria-label={`Copy ${swatch.hex}`}
                        className="p-2 rounded-md border border-[#E6E2DB] text-[#52525B] hover:text-[#18181B] cursor-pointer"
                      >
                        {copiedHex === swatch.hex.toUpperCase() ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveSingleShade(swatch.hex, swatch.name)}
                        disabled={busyKey === `shade-${swatch.hex}`}
                        aria-label={`Save ${swatch.name}`}
                        className="p-2 rounded-md border border-[#E6E2DB] text-[#52525B] hover:text-[#991B1B] hover:border-[#FECACA] cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {toast && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-md bg-[#18181B] text-white text-sm font-medium shadow-lg">
            {toast}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-[#F9F8F6] min-h-screen">
      {/* Header */}
      <section className="bg-white border-b border-[#E6E2DB]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#71717A]">
            Room-by-Room Guidance
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#18181B] mt-2 tracking-tight">
            Color Collections
          </h1>
          <p className="text-sm sm:text-base text-[#52525B] mt-2 max-w-2xl leading-relaxed">
            Explore eight editorial collections designed around real architectural light, room
            proportions, and lasting material pairings.
          </p>
        </div>
      </section>

      {/* Grid of 8 Collections */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {CURATED_COLLECTIONS.map((collection) => {
            const isSaved = savedCollections.has(collection.id);
            return (
              <article
                key={collection.id}
                className="bg-white border border-[#E6E2DB] rounded-md overflow-hidden flex flex-col group"
              >
                <button
                  type="button"
                  onClick={() => setSelectedId(collection.id)}
                  className="relative aspect-[16/10] w-full overflow-hidden bg-[#EAE7E1] text-left cursor-pointer"
                >
                  <img
                    src={collection.bannerImage}
                    alt={collection.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#18181B]/65 via-transparent to-transparent" />
                  <span className="absolute top-4 left-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-white bg-black/35 backdrop-blur-xs px-2.5 py-1 rounded">
                    {collection.roomType}
                  </span>
                </button>

                {/* Color Ribbon */}
                <div className="flex h-3 w-full">
                  {collection.swatches.map((swatch) => (
                    <div
                      key={swatch.code}
                      className="flex-1"
                      style={{ backgroundColor: swatch.hex }}
                      title={`${swatch.name} (${swatch.hex})`}
                    />
                  ))}
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2 className="font-display text-2xl font-medium text-[#18181B]">
                          {collection.title}
                        </h2>
                        <p className="text-xs font-medium text-[#71717A] mt-0.5">
                          {collection.subtitle} &middot; {collection.swatches.length} shades
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleSaveCollection(collection)}
                        disabled={busyKey === collection.id}
                        aria-label={isSaved ? 'Remove collection from saved' : 'Save collection'}
                        className={`p-2 rounded-md border transition-colors cursor-pointer shrink-0 ${
                          isSaved
                            ? 'bg-[#EEF3F8] border-[#1E3A5F] text-[#1E3A5F]'
                            : 'bg-white border-[#E6E2DB] text-[#52525B] hover:border-[#18181B]'
                        }`}
                      >
                        {isSaved ? (
                          <BookmarkCheck className="w-4 h-4" />
                        ) : (
                          <Bookmark className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    <p className="text-sm text-[#52525B] mt-3 leading-relaxed">
                      {collection.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E6E2DB] flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setSelectedId(collection.id)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A5F] hover:text-[#152A45] transition-colors cursor-pointer"
                    >
                      <span>View Collection</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        visualizerHandoff.setPendingPalette({
                          id: collection.id,
                          name: collection.title,
                          category: collection.roomType,
                          description: collection.description,
                          roomImage: collection.bannerImage,
                          swatches: collection.swatches,
                        });
                        navigate('visualizer');
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52525B] hover:text-[#18181B] transition-colors cursor-pointer"
                    >
                      <Paintbrush className="w-3.5 h-3.5" />
                      <span>Visualize Shades</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-md bg-[#18181B] text-white text-sm font-medium shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
};
