import React, { useState, useEffect } from 'react';
import { Color, Pattern } from '../../types';
import { api } from '../../services/api';
import { Paintbrush, CheckCircle2, ArrowRight, Layers, Image as ImageIcon, Palette } from 'lucide-react';

interface LandingPageProps {
  navigate: (route: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ navigate }) => {
  const [colors, setColors] = useState<Color[]>([]);
  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [selectedHex, setSelectedHex] = useState('#2B6CB0');
  const [selectedName, setSelectedName] = useState('Ocean Breeze Blue');
  const [selectedSheen, setSelectedSheen] = useState('Eggshell');

  useEffect(() => {
    api.getColors().then((c) => setColors(c.slice(0, 8))).catch(() => setColors([]));
    api.getPatterns().then((p) => setPatterns(p.slice(0, 4))).catch(() => setPatterns([]));
  }, []);

  return (
    <div className="pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-100/80 via-white to-slate-50 pt-12 pb-20 px-4 sm:px-6 lg:px-8 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
              <Paintbrush className="w-3.5 h-3.5" />
              <span>Smart Wall Paint Visualizer</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight font-serif">
              Visualize Your Walls Before You Paint
            </h1>

            <p className="text-lg text-slate-600 leading-relaxed">
              Upload photographs of your actual living room, bedroom, or interior space. Tap any wall surface and instantly preview authentic designer paint pigments, architectural sheens, and textured wallpaper with realistic lighting blending.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => navigate('register')}
                className="px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-lg shadow-blue-500/25 flex items-center gap-2 cursor-pointer transition-all hover:-translate-y-0.5"
              >
                <span>Start Visualizing Free</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigate('login')}
                className="px-6 py-3.5 rounded-xl bg-white border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer transition-all"
              >
                Sign In to Saved Projects
              </button>
            </div>

            <div className="pt-6 border-t border-slate-200 grid grid-cols-3 gap-6">
              <div>
                <div className="text-2xl font-black text-slate-900">100%</div>
                <div className="text-xs text-slate-500 font-medium mt-0.5">Accurate HEX & RGB</div>
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900">4+</div>
                <div className="text-xs text-slate-500 font-medium mt-0.5">Finish Sheens</div>
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900">Instant</div>
                <div className="text-xs text-slate-500 font-medium mt-0.5">HTML5 Canvas Engine</div>
              </div>
            </div>
          </div>

          {/* Interactive Live Canvas Hero Mockup */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Sample Catalogue Preview
                </span>
                <div
                  className="px-2.5 py-1 rounded-full text-white text-xs font-semibold shadow-xs flex items-center gap-1.5"
                  style={{ backgroundColor: selectedHex }}
                >
                  <span className="w-2 h-2 rounded-full bg-white/80"></span>
                  <span>{selectedName} ({selectedSheen})</span>
                </div>
              </div>

              <div className="relative h-72 sm:h-80 w-full overflow-hidden bg-slate-900">
                <img
                  src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&auto=format&fit=crop&q=80"
                  alt="Interior Room Preview"
                  className="w-full h-full object-cover"
                />
                {/* Simulated Wall Tint Layer */}
                <div
                  className="absolute inset-0 pointer-events-none transition-colors duration-300"
                  style={{
                    backgroundColor: selectedHex,
                    opacity: 0.45,
                    mixBlendMode: 'multiply',
                  }}
                />
              </div>

              {/* Swatch Picker Bar */}
              <div className="p-4 bg-white border-t border-slate-200">
                <div className="text-xs font-semibold text-slate-500 mb-2">Test Architectural Palettes:</div>
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {colors.map((c) => (
                    <button
                      key={c._id}
                      onClick={() => {
                        setSelectedHex(c.hex);
                        setSelectedName(c.name);
                        if (c.finishOptions?.length) setSelectedSheen(c.finishOptions[0]);
                      }}
                      title={c.name}
                      style={{ backgroundColor: c.hex }}
                      className={`w-8 h-8 rounded-full border-2 cursor-pointer transition-all hover:scale-110 shrink-0 ${
                        selectedHex === c.hex
                          ? 'border-blue-600 ring-2 ring-blue-400 scale-110'
                          : 'border-white shadow-xs'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Value Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <h2 className="text-3xl font-bold text-slate-900 font-serif">
            Architectural Precision for Designers & Homeowners
          </h2>
          <p className="text-slate-600 mt-2">
            Built with a React and TypeScript frontend, Express REST backend, Mongoose/MongoDB persistence, and HTML5 Canvas wall masking.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg mb-4">
              <ImageIcon className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg mb-2">Room Photo Upload</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Upload custom JPG, JPEG, and PNG room photos with automatic MIME checks and file size limits up to 10MB.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg mb-4">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg mb-2">HTML5 Canvas Polygon Engine</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Define wall boundary vertices, click to fill wall zones, and calibrate opacity and multiply lighting blend modes.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold text-lg mb-4">
              <Palette className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg mb-2">Finishes & Wallpapers</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Matte, Eggshell, Satin, and Semi-Gloss sheens plus geometric, floral, and brick wallpaper textures.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg mb-4">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg mb-2">MongoDB Persistence</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Save wall coordinates, color layers, and brightness configurations securely into MongoDB via Express REST endpoints.
            </p>
          </div>
        </div>
      </section>

      {/* Sample Wallpaper & Texture Catalogue Section */}
      {patterns.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Sample Catalogue Data
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 font-serif mt-1">
                Featured Wallpaper &amp; Texture Library
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Seeded demo textures you can apply inside the studio after signing in.
              </p>
            </div>
            <button
              onClick={() => navigate('visualizer')}
              className="self-start sm:self-auto px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>Open Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {patterns.map((pat) => (
              <div
                key={pat._id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow"
              >
                <div className="h-36 bg-slate-100 overflow-hidden">
                  <img
                    src={pat.imageUrl}
                    alt={pat.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="p-4">
                  <div className="font-bold text-sm text-slate-900 truncate">{pat.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {pat.style} &bull; {pat.category}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
