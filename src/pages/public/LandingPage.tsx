import React, { useEffect, useState } from 'react';
import { Color } from '../../types';
import { api } from '../../services/api';
import { ROOM_IMAGES } from '../../data/roomImages';
import { CURATED_COLLECTIONS, CURATED_PALETTES } from '../../data/palettesAndCollections';
import { COLOR_FAMILIES, FAMILY_SWATCH_PREVIEW } from '../../utils/colorMath';
import { visualizerHandoff } from '../../utils/visualizerHandoff';
import { ArrowRight, Paintbrush, SwatchBook, Layers } from 'lucide-react';

interface LandingPageProps {
  navigate: (route: string, param?: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ navigate }) => {
  const [popularShades, setPopularShades] = useState<Color[]>([]);

  useEffect(() => {
    let active = true;
    api
      .getColors()
      .then((list) => {
        if (!active || !Array.isArray(list)) return;
        const preferredNames = [
          'Pure Gallery White',
          'Warm Beige',
          'Sage Green',
          'Ocean Breeze Blue',
          'Terracotta',
          'Dusty Rose',
          'Charcoal Slate',
          'Olive Canopy',
          'Coastal Slate',
          'Soft Ivory',
          'Morning Linen',
          'Heritage Brick',
        ];
        const picked: Color[] = [];
        for (const name of preferredNames) {
          const found = list.find((c) => c.name === name);
          if (found) picked.push(found);
        }
        const remaining = list.filter((c) => !picked.some((p) => p._id === c._id));
        setPopularShades([...picked, ...remaining].slice(0, 12));
      })
      .catch(() => {
        // Silently keep empty popular shades if API unavailable on initial load
      });
    return () => {
      active = false;
    };
  }, []);

  const handleUseShade = (shade: Color) => {
    visualizerHandoff.setPendingColor({
      id: shade._id,
      name: shade.name,
      hex: shade.hex,
      rgb: shade.rgb,
      code: shade.code,
      family: shade.category,
    });
    navigate('visualizer');
  };

  const featuredCollections = CURATED_COLLECTIONS.slice(0, 4);
  const trendingPalettes = CURATED_PALETTES.slice(0, 3);

  return (
    <div className="bg-[#F9F8F6] text-[#18181B]">
      {/* 1. Editorial Hero Section */}
      <section className="relative w-full min-h-[540px] lg:min-h-[600px] flex items-end overflow-hidden bg-[#27272A]">
        <img
          src={ROOM_IMAGES.heroLivingRoom}
          alt="Sunlit architectural living room with warm greige painted walls"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#18181B]/75 via-[#18181B]/30 to-[#18181B]/10" />

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F4F2EE]/90 mb-4">
              Smart Wall Paint Visualizer
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[62px] font-medium text-white leading-[1.05] tracking-[-0.02em]">
              Find Your Perfect Color
            </h1>
            <p className="mt-5 text-base sm:text-lg text-white/90 leading-relaxed max-w-xl font-normal">
              Browse curated architectural paint shades, build coordinated room palettes, and
              preview colours accurately on your own walls before you lift a brush.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                onClick={() => navigate('explore-colors')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-white text-[#18181B] text-sm font-semibold hover:bg-[#F4F2EE] transition-colors cursor-pointer"
              >
                <span>Explore Colors</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigate('visualizer')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-[#1E3A5F] text-white text-sm font-semibold hover:bg-[#152A45] border border-white/15 transition-colors cursor-pointer"
              >
                <Paintbrush className="w-4 h-4" />
                <span>Visualize Your Room</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Browse by 14 Color Families */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#71717A]">
              Colour Families
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#18181B] mt-1 tracking-tight">
              Browse by Shade Family
            </h2>
          </div>
          <button
            onClick={() => navigate('explore-colors')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A5F] hover:text-[#152A45] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>View all 112+ shades</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
          {COLOR_FAMILIES.map((family) => (
            <button
              key={family}
              onClick={() => navigate('explore-colors', family)}
              className="group text-left bg-white border border-[#E6E2DB] rounded-md overflow-hidden hover:border-[#1E3A5F] transition-colors cursor-pointer"
            >
              <div
                className="h-16 w-full transition-transform duration-300 group-hover:scale-[1.03]"
                style={{ backgroundColor: FAMILY_SWATCH_PREVIEW[family] }}
              />
              <div className="px-3 py-2.5 text-xs font-semibold text-[#18181B] truncate">
                {family}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Featured Color Collections */}
      <section className="bg-white border-y border-[#E6E2DB] py-16 lg:py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#71717A]">
                Curated Edits
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#18181B] mt-1 tracking-tight">
                Featured Color Collections
              </h2>
            </div>
            <button
              onClick={() => navigate('color-collections')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A5F] hover:text-[#152A45] transition-colors cursor-pointer self-start sm:self-auto"
            >
              <span>Explore all 8 collections</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredCollections.map((collection) => (
              <button
                key={collection.id}
                onClick={() => navigate('color-collections', collection.id)}
                className="group text-left flex flex-col cursor-pointer"
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-md bg-[#EAE7E1]">
                  <img
                    src={collection.bannerImage}
                    alt={collection.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex h-2.5 w-full mt-2.5 rounded-sm overflow-hidden">
                  {collection.swatches.map((swatch) => (
                    <div
                      key={swatch.code}
                      className="flex-1"
                      style={{ backgroundColor: swatch.hex }}
                    />
                  ))}
                </div>
                <div className="mt-3">
                  <div className="text-[11px] font-medium text-[#71717A] uppercase tracking-[0.08em]">
                    {collection.roomType}
                  </div>
                  <h3 className="text-base font-semibold text-[#18181B] mt-0.5 group-hover:text-[#1E3A5F] transition-colors">
                    {collection.title}
                  </h3>
                  <p className="text-xs text-[#52525B] mt-1 line-clamp-2 leading-relaxed">
                    {collection.subtitle}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Popular Paint Shades */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#71717A]">
              Designer Favorites
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#18181B] mt-1 tracking-tight">
              Popular Paint Shades
            </h2>
          </div>
          <button
            onClick={() => navigate('explore-colors')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A5F] hover:text-[#152A45] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>Browse full swatch library</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {popularShades.map((shade) => (
            <button
              key={shade._id}
              onClick={() => handleUseShade(shade)}
              className="group bg-white border border-[#E6E2DB] rounded-md overflow-hidden text-left hover:border-[#1E3A5F] transition-all cursor-pointer flex flex-col"
            >
              <div
                className="aspect-[4/3] w-full transition-transform duration-300 group-hover:scale-[1.03]"
                style={{ backgroundColor: shade.hex }}
              />
              <div className="p-3 bg-white flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-sm font-semibold text-[#18181B] truncate">{shade.name}</div>
                  <div className="text-[11px] text-[#71717A] tabular-nums mt-0.5 font-mono">
                    {shade.code ? `${shade.code} · ` : ''}
                    {shade.hex.toUpperCase()}
                  </div>
                </div>
                <div className="mt-2 text-[11px] font-medium text-[#1E3A5F] opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1">
                  <span>Visualize</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. Trending Color Combinations (Palettes) */}
      <section className="bg-white border-y border-[#E6E2DB] py-16 lg:py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#71717A]">
                Coordinated Palettes
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#18181B] mt-1 tracking-tight">
                Trending Color Combinations
              </h2>
            </div>
            <button
              onClick={() => navigate('color-palettes')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A5F] hover:text-[#152A45] transition-colors cursor-pointer self-start sm:self-auto"
            >
              <span>View all 10 palettes</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {trendingPalettes.map((palette) => (
              <div
                key={palette.id}
                className="border border-[#E6E2DB] rounded-md overflow-hidden bg-[#F9F8F6] flex flex-col"
              >
                <div className="flex h-36 w-full">
                  {palette.swatches.map((swatch) => (
                    <div
                      key={swatch.code}
                      className="flex-1 relative group"
                      style={{ backgroundColor: swatch.hex }}
                      title={`${swatch.name} (${swatch.hex})`}
                    />
                  ))}
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between bg-white">
                  <div>
                    <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#71717A]">
                      {palette.category} &middot; {palette.swatches.length} Shades
                    </div>
                    <h3 className="text-lg font-semibold text-[#18181B] mt-1">{palette.name}</h3>
                    <p className="text-sm text-[#52525B] mt-1.5 leading-relaxed">
                      {palette.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#E6E2DB] flex items-center justify-between">
                    <button
                      onClick={() => navigate('color-palettes')}
                      className="text-xs font-semibold text-[#52525B] hover:text-[#18181B] transition-colors cursor-pointer"
                    >
                      View Palette
                    </button>
                    <button
                      onClick={() => {
                        visualizerHandoff.setPendingPalette(palette);
                        navigate('visualizer');
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A5F] hover:text-[#152A45] transition-colors cursor-pointer"
                    >
                      <span>Apply to Room</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Inspirational Room Designs */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#71717A]">
            Room Inspiration
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#18181B] mt-1.5 tracking-tight">
            See Every Hue in Context
          </h2>
          <p className="text-sm sm:text-base text-[#52525B] mt-3 leading-relaxed">
            Upload your own room photo, mask individual walls with Polygon or Brush precision, test
            dual-tone pairings and wallpapers, and compare Before &amp; After side by side.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-7 relative rounded-md overflow-hidden aspect-[4/3] bg-[#EAE7E1] group">
            <img
              src={ROOM_IMAGES.kitchen}
              alt="Kitchen with muted sage green cabinetry and warm alabaster walls"
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-[#18181B]/75 to-transparent text-white">
              <div className="text-[11px] uppercase tracking-[0.1em] text-white/80">
                Kitchen &middot; Nature Inspired Greens
              </div>
              <div className="text-xl font-medium font-display mt-0.5">
                Sage Green &amp; Warm Chalk
              </div>
            </div>
          </div>

          <div className="md:col-span-5 flex flex-col gap-6">
            <div className="relative rounded-md overflow-hidden flex-1 min-h-[200px] bg-[#EAE7E1] group">
              <img
                src={ROOM_IMAGES.bedroom}
                alt="Serene bedroom painted in coastal slate blue"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#18181B]/75 to-transparent text-white">
                <div className="text-[11px] uppercase tracking-[0.1em] text-white/80">
                  Bedroom &middot; Coastal Blues
                </div>
                <div className="text-lg font-medium font-display mt-0.5">
                  Harbor Mist &amp; Slate
                </div>
              </div>
            </div>
            <div className="relative rounded-md overflow-hidden flex-1 min-h-[200px] bg-[#EAE7E1] group">
              <img
                src={ROOM_IMAGES.dining}
                alt="Dining room with warm clay taupe walls"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#18181B]/75 to-transparent text-white">
                <div className="text-[11px] uppercase tracking-[0.1em] text-white/80">
                  Dining Room &middot; Warm Earth Tones
                </div>
                <div className="text-lg font-medium font-display mt-0.5">
                  Clay Taupe &amp; Timber
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Concise 3-step studio overview */}
        <div className="mt-16 pt-12 border-t border-[#E6E2DB] grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex gap-4">
            <SwatchBook className="w-5 h-5 text-[#1E3A5F] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-[#18181B]">1. Discover &amp; Save Shades</h3>
              <p className="text-sm text-[#52525B] mt-1 leading-relaxed">
                Search across 14 paint families, inspect coordinating harmonies, and save favorites
                or complete palettes to your account.
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <Layers className="w-5 h-5 text-[#1E3A5F] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-[#18181B]">2. Mask Walls Precisely</h3>
              <p className="text-sm text-[#52525B] mt-1 leading-relaxed">
                Upload your room photo and trace individual surfaces using Polygon points or freehand
                Brush and Eraser tools.
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <Paintbrush className="w-5 h-5 text-[#1E3A5F] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-[#18181B]">3. Compare &amp; Export</h3>
              <p className="text-sm text-[#52525B] mt-1 leading-relaxed">
                Test dual-tone walls, wallpaper patterns, and opacity with real-time Before/After
                sliders, then save or export high-resolution PNGs.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
