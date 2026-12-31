import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import { Color, Project, RecentColor, User } from '../../types';
import { visualizerHandoff } from '../../utils/visualizerHandoff';
import {
  Plus,
  Paintbrush,
  Clock,
  Trash2,
  ArrowRight,
  AlertCircle,
  Check,
  X,
  Loader2,
  SwatchBook,
  Heart,
} from 'lucide-react';

interface UserDashboardProps {
  currentUser: User;
  navigate: (route: string, param?: string) => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({ currentUser, navigate }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [allColors, setAllColors] = useState<Color[]>([]);
  const [recentColors, setRecentColors] = useState<RecentColor[]>(
    () => currentUser.recentColors?.length ? currentUser.recentColors : visualizerHandoff.getLocalRecentColors()
  );
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const [projData, colorData, profileData] = await Promise.all([
        api.getProjects(),
        api.getColors().catch(() => []),
        api.getProfile().catch(() => null),
      ]);
      setProjects(projData);
      setAllColors(Array.isArray(colorData) ? colorData : []);
      if (profileData?.recentColors?.length) {
        setRecentColors(profileData.recentColors);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to load your room projects.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const favoriteSwatches = useMemo(() => {
    const keys = new Set(currentUser.favoriteColors || []);
    return allColors.filter((c) => keys.has(c._id) || keys.has(c.name)).slice(0, 8);
  }, [allColors, currentUser.favoriteColors]);

  const handleConfirmDelete = async () => {
    if (!projectToDelete) return;
    setIsDeleting(true);
    setErrorMessage('');
    try {
      await api.deleteProject(projectToDelete._id);
      setProjects((prev) => prev.filter((p) => p._id !== projectToDelete._id));
      setStatusMessage(`Deleted "${projectToDelete.name}".`);
      setProjectToDelete(null);
      setTimeout(() => setStatusMessage(''), 3500);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to delete project.');
    } finally {
      setIsDeleting(false);
    }
  };

  const applySwatchToVisualizer = (swatch: {
    id?: string;
    name: string;
    hex: string;
    rgb?: string;
    code?: string;
    category?: string;
  }) => {
    visualizerHandoff.setPendingColor({
      id: swatch.id,
      name: swatch.name,
      hex: swatch.hex,
      rgb: swatch.rgb,
      code: swatch.code,
      family: swatch.category,
    });
    navigate('visualizer');
  };

  return (
    <div className="bg-[#F9F8F6] min-h-screen">
      {/* Header Welcome Band */}
      <section className="bg-white border-b border-[#E6E2DB]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#71717A]">
                Design Studio Dashboard
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#18181B] mt-1 tracking-tight">
                Welcome back, {currentUser.name}
              </h1>
              <p className="text-sm text-[#52525B] mt-2 max-w-xl leading-relaxed">
                Resume a saved room visualization, review your saved paint colors, or explore new
                coordinated palettes.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                onClick={() => navigate('explore-colors')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#E6E2DB] bg-white text-[#18181B] text-xs font-semibold hover:border-[#18181B] transition-colors cursor-pointer"
              >
                <SwatchBook className="w-4 h-4" />
                <span>Explore Colors</span>
              </button>
              <button
                onClick={() => navigate('upload-room')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#E6E2DB] bg-[#F9F8F6] text-[#18181B] text-xs font-semibold hover:border-[#18181B] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Upload Room</span>
              </button>
              <button
                onClick={() => navigate('visualizer')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#1E3A5F] text-white text-xs font-semibold hover:bg-[#152A45] transition-colors cursor-pointer"
              >
                <Paintbrush className="w-4 h-4" />
                <span>Open Room Visualizer</span>
              </button>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="mt-8 pt-6 border-t border-[#E6E2DB] grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                Saved Designs
              </div>
              <div className="text-3xl font-semibold text-[#18181B] mt-1 tabular-nums">
                {projects.length}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                Favorite Colors
              </div>
              <div className="text-3xl font-semibold text-[#18181B] mt-1 tabular-nums">
                {currentUser.favoriteColors?.length || 0}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                Saved Palettes
              </div>
              <div className="text-3xl font-semibold text-[#18181B] mt-1 tabular-nums">
                {currentUser.favoritePalettes?.length || 0}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                Recently Explored
              </div>
              <div className="text-3xl font-semibold text-[#18181B] mt-1 tabular-nums">
                {recentColors.length}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {statusMessage && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium rounded-md flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs font-medium rounded-md flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button onClick={() => setErrorMessage('')} className="text-red-500 hover:text-red-800 p-0.5 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Saved Room Designs */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display text-2xl font-medium text-[#18181B]">
                Recently Edited Designs
              </h2>
              <p className="text-xs text-[#71717A] mt-0.5">
                Pick up right where you left off in the Room Visualizer
              </p>
            </div>
            <button
              onClick={() => navigate('saved-designs')}
              className="text-xs font-semibold text-[#1E3A5F] hover:text-[#152A45] cursor-pointer inline-flex items-center gap-1"
            >
              <span>View all saved designs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="bg-white border border-[#E6E2DB] rounded-md h-72 animate-pulse" />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="p-12 bg-white border border-dashed border-[#D4D0C8] rounded-md text-center">
              <Paintbrush className="w-7 h-7 text-[#1E3A5F] mx-auto mb-3" />
              <h3 className="font-display text-xl font-medium text-[#18181B]">
                No Saved Room Designs Yet
              </h3>
              <p className="text-xs text-[#52525B] max-w-sm mx-auto mt-1.5 mb-5">
                Upload a photo of your room or start exploring paint colors to preview your first transformation.
              </p>
              <div className="flex flex-wrap justify-center gap-2.5">
                <button
                  onClick={() => navigate('upload-room')}
                  className="px-4 py-2 bg-[#1E3A5F] text-white rounded-md text-xs font-semibold hover:bg-[#152A45] cursor-pointer"
                >
                  Upload Your First Room
                </button>
                <button
                  onClick={() => navigate('explore-colors')}
                  className="px-4 py-2 bg-white border border-[#E6E2DB] text-[#18181B] rounded-md text-xs font-semibold hover:border-[#18181B] cursor-pointer"
                >
                  Explore Colors
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.slice(0, 6).map((p) => (
                <div
                  key={p._id}
                  className="bg-white border border-[#E6E2DB] rounded-md overflow-hidden hover:border-[#1E3A5F] transition-colors flex flex-col group"
                >
                  <div
                    className="relative aspect-[16/10] bg-[#EAE7E1] overflow-hidden cursor-pointer"
                    onClick={() => navigate('visualizer', p._id)}
                  >
                    <img
                      src={p.processedImageUrl || p.originalImageUrl}
                      alt={p.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  <div className="p-4 flex flex-col flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-[#18181B] text-base line-clamp-1">
                        {p.name}
                      </h3>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setProjectToDelete(p);
                        }}
                        className="text-[#A1A1AA] hover:text-[#991B1B] p-1 cursor-pointer shrink-0"
                        title="Delete Project"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-[#71717A] mt-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{new Date(p.updatedAt || p.createdAt || Date.now()).toLocaleDateString()}</span>
                      <span>&middot;</span>
                      <span>{p.wallSelections?.length || 0} wall regions</span>
                    </div>

                    {p.appliedColors && p.appliedColors.length > 0 && (
                      <div className="flex items-center gap-1.5 mt-3">
                        {p.appliedColors.slice(0, 5).map((col, idx) => (
                          <span
                            key={`${col.wallId}-${idx}`}
                            title={`${col.colorName} (${col.hex})`}
                            className="w-5 h-5 rounded-sm border border-black/15"
                            style={{ backgroundColor: col.hex }}
                          />
                        ))}
                      </div>
                    )}

                    <div className="mt-4 pt-3 border-t border-[#F4F2EE] flex items-center justify-between">
                      <button
                        onClick={() => navigate('project-details', p._id)}
                        className="text-xs font-medium text-[#52525B] hover:text-[#18181B] cursor-pointer"
                      >
                        View Details
                      </button>
                      <button
                        onClick={() => navigate('visualizer', p._id)}
                        className="text-xs font-semibold text-[#1E3A5F] hover:text-[#152A45] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Open Canvas</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Favorite Swatches & Recently Explored */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Favorite Colors Row */}
          <section className="bg-white border border-[#E6E2DB] rounded-md p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-[#991B1B]" />
                <h2 className="font-display text-xl font-medium text-[#18181B]">
                  Favorite Colors
                </h2>
              </div>
              <button
                onClick={() => navigate('favorites')}
                className="text-xs font-semibold text-[#1E3A5F] hover:text-[#152A45] cursor-pointer"
              >
                Manage All
              </button>
            </div>

            {favoriteSwatches.length === 0 ? (
              <p className="text-xs text-[#71717A] py-6">
                You haven&apos;t saved any favorite shades yet. Visit Explore Colors to build your
                palette.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {favoriteSwatches.map((shade) => (
                  <button
                    key={shade._id}
                    type="button"
                    onClick={() =>
                      applySwatchToVisualizer({
                        id: shade._id,
                        name: shade.name,
                        hex: shade.hex,
                        rgb: shade.rgb,
                        code: shade.code,
                        category: shade.category,
                      })
                    }
                    className="group text-left border border-[#E6E2DB] rounded-md overflow-hidden hover:border-[#1E3A5F] transition-colors cursor-pointer"
                  >
                    <div className="h-14 w-full" style={{ backgroundColor: shade.hex }} />
                    <div className="p-2">
                      <div className="text-xs font-semibold text-[#18181B] truncate">
                        {shade.name}
                      </div>
                      <div className="text-[10px] font-mono text-[#71717A]">
                        {shade.hex.toUpperCase()}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Recently Explored Colors */}
          <section className="bg-white border border-[#E6E2DB] rounded-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-xl font-medium text-[#18181B]">
                Recently Explored Colors
              </h2>
              <button
                onClick={() => navigate('explore-colors')}
                className="text-xs font-semibold text-[#1E3A5F] hover:text-[#152A45] cursor-pointer"
              >
                Explore Library
              </button>
            </div>

            {recentColors.length === 0 ? (
              <p className="text-xs text-[#71717A] py-6">
                Colors you view in Explore Colors or apply inside the visualizer will appear here
                for quick access.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {recentColors.slice(0, 8).map((rc) => (
                  <button
                    key={rc.hex}
                    type="button"
                    onClick={() =>
                      applySwatchToVisualizer({
                        name: rc.name,
                        hex: rc.hex,
                        rgb: rc.rgb,
                        code: rc.code,
                        category: rc.category,
                      })
                    }
                    className="group text-left border border-[#E6E2DB] rounded-md overflow-hidden hover:border-[#1E3A5F] transition-colors cursor-pointer"
                  >
                    <div className="h-14 w-full" style={{ backgroundColor: rc.hex }} />
                    <div className="p-2">
                      <div className="text-xs font-semibold text-[#18181B] truncate">{rc.name}</div>
                      <div className="text-[10px] font-mono text-[#71717A]">
                        {rc.hex.toUpperCase()}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {projectToDelete && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-sm w-full p-6 shadow-2xl border border-[#E6E2DB] space-y-4">
            <h3 className="text-base font-semibold text-[#18181B]">Delete Room Project?</h3>
            <p className="text-xs text-[#52525B]">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-[#18181B]">&ldquo;{projectToDelete.name}&rdquo;</span>?
              This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setProjectToDelete(null)}
                className="px-4 py-2 rounded-md text-xs font-medium text-[#52525B] hover:bg-[#F4F2EE] cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 rounded-md bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {isDeleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Delete Project</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
