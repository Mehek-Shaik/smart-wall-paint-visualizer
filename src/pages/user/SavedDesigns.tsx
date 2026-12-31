import React, { useEffect, useState, useCallback } from 'react';
import { api } from '../../services/api';
import { Project } from '../../types';
import { exportProjectAsPng, normalizeOpacity } from '../../utils/canvasRenderer';
import {
  FolderHeart,
  Paintbrush,
  Calendar,
  Trash2,
  Copy,
  Download,
  Eye,
  ArrowRight,
  X,
  Check,
  Pencil,
  Search,
  AlertCircle,
  Loader2,
  FileText,
  Layers,
} from 'lucide-react';

interface SavedDesignsProps {
  navigate: (route: string, param?: string) => void;
}

function getProjectColors(p: Project) {
  if (p.appliedColors && p.appliedColors.length > 0) return p.appliedColors;
  return (p.wallSelections || [])
    .filter((w) => !!w.colorHex)
    .map((w) => ({
      wallId: w.id,
      colorName: w.colorName || 'Custom Paint',
      hex: w.colorHex!,
      finish: w.finish || 'Eggshell',
    }));
}

function getProjectPatterns(p: Project) {
  if (p.appliedPatterns && p.appliedPatterns.length > 0) return p.appliedPatterns;
  return (p.wallSelections || [])
    .filter((w) => !!w.patternName || !!w.patternUrl)
    .map((w) => ({
      wallId: w.id,
      patternId: w.patternId,
      patternName: w.patternName || 'Wallpaper Pattern',
      scale: w.patternScale || 1,
    }));
}

export const SavedDesigns: React.FC<SavedDesignsProps> = ({ navigate }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  // Quick Preview Modal State
  const [selectedPreviewProject, setSelectedPreviewProject] = useState<Project | null>(null);
  const [previewMode, setPreviewMode] = useState<'after' | 'before'>('after');

  // Inline Rename State
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // In-page Delete Confirmation State
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);

  const showMessage = (msg: string) => {
    setErrorMessage('');
    setActionMessage(msg);
    setTimeout(() => setActionMessage(''), 4000);
  };

  const showError = (msg: string) => {
    setActionMessage('');
    setErrorMessage(msg);
  };

  const loadProjects = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const data = await api.getProjects();
      setProjects(data);
    } catch (err: any) {
      setLoadError(err?.message || 'Failed to load saved room designs.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleConfirmDelete = async () => {
    if (!projectToDelete) return;
    const { _id, name } = projectToDelete;
    setBusyId(_id);
    try {
      await api.deleteProject(_id);
      setProjects((prev) => prev.filter((p) => p._id !== _id));
      if (selectedPreviewProject?._id === _id) setSelectedPreviewProject(null);
      setProjectToDelete(null);
      showMessage(`Project "${name}" was deleted.`);
    } catch (err: any) {
      showError(err?.message || 'Failed to delete project.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDuplicate = async (p: Project) => {
    setBusyId(p._id);
    try {
      const duplicated = await api.duplicateProject(p._id);
      setProjects((prev) => [duplicated, ...prev]);
      showMessage(`Duplicated "${p.name}" as "${duplicated.name}".`);
    } catch (err: any) {
      showError(err?.message || 'Failed to duplicate project.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRenameSubmit = async (e: React.FormEvent, p: Project) => {
    e.preventDefault();
    const trimmed = renameDraft.trim();
    if (!trimmed) {
      showError('Project name cannot be empty.');
      return;
    }
    if (trimmed === p.name) {
      setRenamingId(null);
      return;
    }
    setBusyId(p._id);
    try {
      const updated = await api.updateProject(p._id, { name: trimmed });
      setProjects((prev) => prev.map((item) => (item._id === p._id ? updated : item)));
      if (selectedPreviewProject?._id === p._id) setSelectedPreviewProject(updated);
      setRenamingId(null);
      showMessage(`Renamed project to "${updated.name}".`);
    } catch (err: any) {
      showError(err?.message || 'Failed to rename project.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDownload = async (p: Project) => {
    setDownloadingId(p._id);
    setErrorMessage('');
    try {
      await exportProjectAsPng(p);
      showMessage(`Exported "${p.name}" as PNG!`);
    } catch (err: any) {
      showError(err?.message || 'Could not export PNG image for this project.');
    } finally {
      setDownloadingId(null);
    }
  };

  const filteredProjects = projects.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const cols = getProjectColors(p);
    const pats = getProjectPatterns(p);
    return (
      p.name.toLowerCase().includes(q) ||
      cols.some((c) => c.colorName.toLowerCase().includes(q) || c.hex.toLowerCase().includes(q)) ||
      pats.some((pat) => pat.patternName.toLowerCase().includes(q))
    );
  });

  return (
    <div className="bg-[#F9F8F6] min-h-screen">
      <section className="bg-white border-b border-[#E6E2DB]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#71717A]">
              Project Archive
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#18181B] mt-1 tracking-tight">
              My Saved Designs
            </h1>
            <p className="text-sm text-[#52525B] mt-1.5">
              Browse, rename, resume, duplicate, and export all your room color visualizations.
            </p>
          </div>
          <button
            onClick={() => navigate('upload-room')}
            className="px-4 py-2.5 bg-[#1E3A5F] hover:bg-[#152A45] text-white text-xs font-semibold rounded-md flex items-center gap-2 cursor-pointer w-fit transition-colors"
          >
            <Paintbrush className="w-4 h-4" />
            <span>New Room Project</span>
          </button>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* Search Bar */}
      {projects.length > 0 && (
        <div className="relative max-w-md mb-6">
          <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by project name, paint colour, or pattern..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
          />
        </div>
      )}

      {actionMessage && (
        <div className="mb-6 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium rounded-xl flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-800 text-xs font-medium rounded-xl flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage('')} className="text-red-500 hover:text-red-800 p-0.5 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="p-16 text-center text-slate-500 text-sm flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
          <span>Loading your saved designs...</span>
        </div>
      ) : loadError ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
          <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
          <h3 className="font-bold text-red-900 text-base">Unable to Load Saved Designs</h3>
          <p className="text-xs text-red-700 mt-1 mb-4">{loadError}</p>
          <button
            onClick={loadProjects}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
          >
            Try Again
          </button>
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-12 text-center">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 inline-flex items-center justify-center mb-3">
            <FolderHeart className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">No Saved Designs Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
            Upload an image of your space to start custom wall color visualizations.
          </p>
          <button
            onClick={() => navigate('upload-room')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 cursor-pointer"
          >
            Create New Project
          </button>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
          No projects match "{searchQuery}".
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((p) => {
            const colors = getProjectColors(p);
            const patterns = getProjectPatterns(p);
            const opacityPct = Math.round(normalizeOpacity(p.settings?.opacity, 0.7) * 100);
            const isBusy = busyId === p._id;
            const isDownloading = downloadingId === p._id;

            return (
              <div
                key={p._id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col group"
              >
                {/* Thumbnail */}
                <div
                  className="relative h-52 bg-slate-900 overflow-hidden cursor-pointer"
                  onClick={() => navigate('visualizer', p._id)}
                >
                  <img
                    src={p.processedImageUrl || p.originalImageUrl}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 right-3 bg-slate-950/75 backdrop-blur-xs text-white text-[11px] font-semibold px-2.5 py-1 rounded-full border border-white/10">
                    {p.wallSelections?.length || 0} Wall {p.wallSelections?.length === 1 ? 'Zone' : 'Zones'}
                  </div>
                  {(p.processedImageUrl || colors.length > 0 || patterns.length > 0) && (
                    <div className="absolute bottom-3 left-3 bg-blue-600/90 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded tracking-wider uppercase">
                      Painted
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-2">
                    {renamingId === p._id ? (
                      <form onSubmit={(e) => handleRenameSubmit(e, p)} className="flex items-center gap-1.5 flex-1">
                        <input
                          type="text"
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          autoFocus
                          maxLength={120}
                          className="flex-1 px-2 py-1 text-sm font-semibold border border-blue-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                        <button
                          type="submit"
                          disabled={isBusy}
                          className="p-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer disabled:opacity-50"
                          title="Save name"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setRenamingId(null)}
                          className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
                          title="Cancel"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    ) : (
                      <>
                        <h3 className="font-bold text-slate-900 text-base tracking-tight line-clamp-1 flex-1">
                          {p.name}
                        </h3>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            onClick={() => {
                              setRenamingId(p._id);
                              setRenameDraft(p.name);
                            }}
                            className="text-slate-400 hover:text-blue-600 p-1 cursor-pointer transition-colors"
                            title="Rename Project"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setProjectToDelete(p)}
                            disabled={isBusy}
                            className="text-slate-400 hover:text-red-500 p-1 cursor-pointer transition-colors disabled:opacity-40"
                            title="Delete Project"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Applied Colours & Patterns */}
                  {colors.length > 0 || patterns.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {colors.map((col, idx) => (
                        <div
                          key={`${col.wallId}-${idx}`}
                          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-50 border border-slate-200 text-[11px] text-slate-700 font-medium"
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                            style={{ backgroundColor: col.hex }}
                          />
                          <span className="truncate max-w-[125px]">
                            {col.colorName} ({col.finish})
                          </span>
                        </div>
                      ))}
                      {patterns.map((pat, idx) => (
                        <div
                          key={`pat-${pat.wallId}-${idx}`}
                          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-indigo-50 border border-indigo-200 text-[11px] text-indigo-700 font-medium"
                        >
                          <Layers className="w-3 h-3 shrink-0" />
                          <span className="truncate max-w-[125px]">{pat.patternName}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-slate-400 mt-3 italic">Raw unpainted room photo</div>
                  )}

                  {/* Card Footer Actions */}
                  <div className="mt-auto pt-4 border-t border-slate-100 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        Updated {new Date(p.updatedAt || p.createdAt || Date.now()).toLocaleDateString()}
                      </span>
                      <span>Opacity: {opacityPct}%</span>
                    </div>

                    <div className="flex items-center justify-between gap-1.5 pt-1">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setPreviewMode('after');
                            setSelectedPreviewProject(p);
                          }}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                          title="Quick Before/After Preview"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => navigate('project-details', p._id)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                          title="View Project Specifications"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDuplicate(p)}
                          disabled={isBusy}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-blue-50 cursor-pointer disabled:opacity-40"
                          title="Duplicate Design"
                        >
                          {isBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Copy className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => handleDownload(p)}
                          disabled={isDownloading}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 cursor-pointer disabled:opacity-40"
                          title="Download Rendered PNG"
                        >
                          {isDownloading ? (
                            <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                          ) : (
                            <Download className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      <button
                        onClick={() => navigate('visualizer', p._id)}
                        className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Paintbrush className="w-3.5 h-3.5" />
                        <span>Edit in Studio</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick View Modal with Before/After Toggle */}
      {selectedPreviewProject && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-slate-900 text-base">{selectedPreviewProject.name}</h3>
                <div className="text-xs text-slate-500">
                  {selectedPreviewProject.wallSelections?.length || 0} Defined Wall Zones &bull; Updated{' '}
                  {new Date(selectedPreviewProject.updatedAt || selectedPreviewProject.createdAt || Date.now()).toLocaleDateString()}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
                  <button
                    onClick={() => setPreviewMode('after')}
                    className={`px-2.5 py-1 rounded-md cursor-pointer ${
                      previewMode === 'after' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    After
                  </button>
                  <button
                    onClick={() => setPreviewMode('before')}
                    className={`px-2.5 py-1 rounded-md cursor-pointer ${
                      previewMode === 'before' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    Before
                  </button>
                </div>
                <button
                  onClick={() => setSelectedPreviewProject(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 space-y-4">
              <div className="relative rounded-xl overflow-hidden bg-slate-900 max-h-[380px] flex items-center justify-center">
                <img
                  src={
                    previewMode === 'before'
                      ? selectedPreviewProject.originalImageUrl
                      : selectedPreviewProject.processedImageUrl || selectedPreviewProject.originalImageUrl
                  }
                  alt={selectedPreviewProject.name}
                  className="w-full h-auto max-h-[380px] object-contain"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-slate-950/75 text-white text-[10px] font-bold uppercase tracking-wider">
                  {previewMode === 'before' ? 'Before (Original)' : 'After (Painted)'}
                </span>
              </div>

              {getProjectColors(selectedPreviewProject).length > 0 && (
                <div>
                  <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Applied Wall Paints
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {getProjectColors(selectedPreviewProject).map((col, i) => (
                      <div key={i} className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-2">
                        <span className="w-5 h-5 rounded-md border border-black/10 shrink-0" style={{ backgroundColor: col.hex }} />
                        <div className="overflow-hidden">
                          <div className="text-xs font-semibold text-slate-800 truncate">{col.colorName}</div>
                          <div className="text-[10px] text-slate-500">{col.finish}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {getProjectPatterns(selectedPreviewProject).length > 0 && (
                <div>
                  <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Applied Wallpapers
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {getProjectPatterns(selectedPreviewProject).map((pat, i) => (
                      <div
                        key={i}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-800"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>{pat.patternName}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
              <button
                onClick={() => handleDownload(selectedPreviewProject)}
                disabled={downloadingId === selectedPreviewProject._id}
                className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {downloadingId === selectedPreviewProject._id ? (
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                ) : (
                  <Download className="w-4 h-4 text-emerald-600" />
                )}
                <span>Download PNG</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const id = selectedPreviewProject._id;
                    setSelectedPreviewProject(null);
                    navigate('project-details', id);
                  }}
                  className="px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  Full Details
                </button>
                <button
                  onClick={() => setSelectedPreviewProject(null)}
                  className="px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200 cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    const id = selectedPreviewProject._id;
                    setSelectedPreviewProject(null);
                    navigate('visualizer', id);
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Paintbrush className="w-4 h-4" />
                  <span>Open in Visualizer</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal (replaces browser confirm) */}
      {projectToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Delete Saved Design?</h3>
            <p className="text-xs text-slate-600">
              Are you sure you want to permanently remove <span className="font-semibold text-slate-900">"{projectToDelete.name}"</span>? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setProjectToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={busyId === projectToDelete._id}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {busyId === projectToDelete._id && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Delete Project</span>
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};
