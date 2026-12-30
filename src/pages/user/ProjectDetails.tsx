import React, { useEffect, useState, useCallback } from 'react';
import { api } from '../../services/api';
import { Project } from '../../types';
import { exportProjectAsPng, normalizeOpacity } from '../../utils/canvasRenderer';
import {
  Paintbrush,
  ArrowLeft,
  Calendar,
  Layers,
  Sliders,
  Trash2,
  Copy,
  Download,
  Pencil,
  Check,
  X,
  AlertCircle,
  Loader2,
} from 'lucide-react';

interface ProjectDetailsProps {
  projectId: string;
  navigate: (route: string, param?: string) => void;
}

export const ProjectDetails: React.FC<ProjectDetailsProps> = ({ projectId, navigate }) => {
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameDraft, setRenameDraft] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const loadProject = useCallback(async () => {
    if (!projectId) return;
    setIsLoading(true);
    setLoadError('');
    try {
      const data = await api.getProjectById(projectId);
      setProject(data);
      setRenameDraft(data.name);
    } catch (err: any) {
      setLoadError(err?.message || 'Failed to load project specifications.');
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  const showStatus = (msg: string) => {
    setErrorMessage('');
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 4000);
  };

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project) return;
    const trimmed = renameDraft.trim();
    if (!trimmed) {
      setErrorMessage('Project name cannot be empty.');
      return;
    }
    if (trimmed === project.name) {
      setIsRenaming(false);
      return;
    }
    setIsBusy(true);
    try {
      const updated = await api.updateProject(project._id, { name: trimmed });
      setProject(updated);
      setRenameDraft(updated.name);
      setIsRenaming(false);
      showStatus(`Project renamed to "${updated.name}".`);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to rename project.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleDuplicate = async () => {
    if (!project) return;
    setIsBusy(true);
    try {
      const duplicated = await api.duplicateProject(project._id);
      showStatus(`Created duplicate "${duplicated.name}".`);
      navigate('project-details', duplicated._id);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to duplicate project.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!project) return;
    setIsBusy(true);
    try {
      await api.deleteProject(project._id);
      setShowDeleteModal(false);
      navigate('saved-designs');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to delete project.');
      setIsBusy(false);
    }
  };

  const handleDownload = async () => {
    if (!project) return;
    setIsDownloading(true);
    setErrorMessage('');
    try {
      await exportProjectAsPng(project);
      showStatus('Rendered room visualization downloaded as PNG!');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to export PNG image.');
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-16 text-center text-slate-500 text-sm flex items-center justify-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
        <span>Loading project specifications...</span>
      </div>
    );
  }

  if (loadError || !project) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center">
        <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
        <h2 className="text-lg font-bold text-slate-800">{loadError ? 'Unable to Load Project' : 'Project Not Found'}</h2>
        {loadError && <p className="text-xs text-slate-500 mt-1">{loadError}</p>}
        <div className="flex items-center justify-center gap-2 mt-4">
          {loadError && (
            <button
              onClick={loadProject}
              className="px-4 py-2 bg-slate-800 text-white rounded-lg text-xs font-semibold cursor-pointer"
            >
              Retry
            </button>
          )}
          <button
            onClick={() => navigate('saved-designs')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold cursor-pointer"
          >
            Return to Saved Designs
          </button>
        </div>
      </div>
    );
  }

  const appliedColors =
    project.appliedColors?.length > 0
      ? project.appliedColors
      : (project.wallSelections || [])
          .filter((w) => !!w.colorHex)
          .map((w) => ({
            wallId: w.id,
            colorName: w.colorName || 'Custom Paint',
            hex: w.colorHex!,
            finish: w.finish || 'Eggshell',
          }));

  const appliedPatterns =
    project.appliedPatterns?.length > 0
      ? project.appliedPatterns
      : (project.wallSelections || [])
          .filter((w) => !!w.patternName || !!w.patternUrl)
          .map((w) => ({
            wallId: w.id,
            patternId: w.patternId,
            patternName: w.patternName || 'Wallpaper Pattern',
            scale: w.patternScale || 1,
          }));

  const opacityPct = Math.round(normalizeOpacity(project.settings?.opacity, 0.7) * 100);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back button */}
      <button
        onClick={() => navigate('saved-designs')}
        className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1.5 mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Saved Designs</span>
      </button>

      {statusMessage && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium rounded-xl flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 text-xs font-medium rounded-xl flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage('')} className="text-red-500 hover:text-red-800 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            {isRenaming ? (
              <form onSubmit={handleRename} className="flex items-center gap-2">
                <input
                  type="text"
                  value={renameDraft}
                  onChange={(e) => setRenameDraft(e.target.value)}
                  autoFocus
                  maxLength={120}
                  className="px-3 py-1.5 border border-blue-400 rounded-xl text-xl font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <button
                  type="submit"
                  disabled={isBusy}
                  className="p-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                  title="Save name"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsRenaming(false);
                    setRenameDraft(project.name);
                  }}
                  className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
                  title="Cancel"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  {project.name}
                </h1>
                <button
                  onClick={() => {
                    setRenameDraft(project.name);
                    setIsRenaming(true);
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
                  title="Rename Project"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1.5">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              Created {new Date(project.createdAt || Date.now()).toLocaleDateString()}
            </span>
            <span>&bull;</span>
            <span>Updated {new Date(project.updatedAt || project.createdAt || Date.now()).toLocaleDateString()}</span>
            <span>&bull;</span>
            <span>{project.wallSelections?.length || 0} Segmented Wall Regions</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleDownload}
            disabled={isDownloading}
            className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {isDownloading ? (
              <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
            ) : (
              <Download className="w-4 h-4 text-emerald-600" />
            )}
            <span>Download PNG</span>
          </button>
          <button
            onClick={handleDuplicate}
            disabled={isBusy}
            className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-blue-50 hover:text-blue-700 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Copy className="w-4 h-4" />
            <span>Duplicate</span>
          </button>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-red-50 hover:text-red-600 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete</span>
          </button>
          <button
            onClick={() => navigate('visualizer', project._id)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs flex items-center gap-2 cursor-pointer"
          >
            <Paintbrush className="w-4 h-4" />
            <span>Open in Visualizer Studio</span>
          </button>
        </div>
      </div>

      {/* Visual Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Rendered Preview */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="p-3 bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-700 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            <span>After — Rendered Color Visualization</span>
          </div>
          <div className="h-72 bg-slate-900">
            <img
              src={project.processedImageUrl || project.originalImageUrl}
              alt="Processed Visualizer Output"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Original Untouched Photo */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="p-3 bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-700 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-slate-400" />
            <span>Before — Original Room Photograph</span>
          </div>
          <div className="h-72 bg-slate-900">
            <img
              src={project.originalImageUrl}
              alt="Original Room Source"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Specification Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Applied Swatches & Patterns */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Paintbrush className="w-4 h-4 text-blue-600" />
              <span>Applied Paint Colours ({appliedColors.length})</span>
            </h3>

            {appliedColors.length > 0 ? (
              <div className="space-y-2.5">
                {appliedColors.map((c, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-lg border border-black/10 shadow-xs"
                        style={{ backgroundColor: c.hex }}
                      />
                      <div>
                        <div className="text-xs font-bold text-slate-900">{c.colorName}</div>
                        <div className="text-[11px] font-mono text-slate-500">{c.hex}</div>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold bg-white border border-slate-200 px-2.5 py-1 rounded-md text-slate-700">
                      {c.finish} Finish
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-slate-500 italic">No paint colours applied yet.</div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 mb-2.5 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              <span>Applied Wallpaper Patterns ({appliedPatterns.length})</span>
            </h3>
            {appliedPatterns.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {appliedPatterns.map((pat, i) => (
                  <div
                    key={i}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-800"
                  >
                    <span>{pat.patternName}</span>
                    {pat.scale && <span className="text-[10px] text-indigo-500 font-mono">{pat.scale}x</span>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-slate-500 italic">No wallpaper patterns applied.</div>
            )}
          </div>
        </div>

        {/* Optical Canvas Settings */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-blue-600" />
            <span>Canvas Optical Calibrations</span>
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-400">Pigment Opacity</span>
              <div className="text-lg font-extrabold text-slate-900 mt-0.5">{opacityPct}%</div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-400">Blend Mode</span>
              <div className="text-lg font-extrabold text-blue-600 uppercase mt-0.5">
                {project.settings?.blendMode || 'multiply'}
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-400">Ambient Brightness</span>
              <div className="text-lg font-extrabold text-slate-900 mt-0.5">
                {project.settings?.brightness ?? 100}%
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-400">Surface Contrast</span>
              <div className="text-lg font-extrabold text-slate-900 mt-0.5">
                {project.settings?.contrast ?? 100}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Wall Regions Breakdown */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Layers className="w-4 h-4 text-blue-600" />
          <span>Saved Wall Selections ({project.wallSelections?.length || 0})</span>
        </h3>

        {!project.wallSelections?.length ? (
          <div className="text-xs text-slate-500 italic">No wall regions saved in this project yet.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {project.wallSelections.map((w, idx) => (
              <div key={w.id || idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {w.patternUrl ? (
                      <img src={w.patternUrl} alt={w.patternName || 'Pattern'} className="w-4 h-4 rounded-full object-cover border border-black/10 shrink-0" />
                    ) : (
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: w.colorHex || '#CBD5E1' }}
                      />
                    )}
                    <span className="text-xs font-bold text-slate-900 truncate">{w.name || `Wall #${idx + 1}`}</span>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600 font-mono">
                    {w.type || 'polygon'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 flex items-center justify-between">
                  <span className="truncate">{w.patternName || w.colorName || w.colorHex || 'Unpainted'}</span>
                  <span className="text-slate-400 shrink-0">
                    {Math.round(normalizeOpacity(w.opacity, normalizeOpacity(project.settings?.opacity, 0.7)) * 100)}% &bull; {w.finish || 'Eggshell'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Delete Project?</h3>
            <p className="text-xs text-slate-600">
              Permanently delete <span className="font-semibold text-slate-900">"{project.name}"</span>? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isBusy}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {isBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Delete Project</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
