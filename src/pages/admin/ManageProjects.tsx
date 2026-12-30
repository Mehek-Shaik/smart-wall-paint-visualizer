import React, { useEffect, useState, useMemo } from 'react';
import { api } from '../../services/api';
import { Project } from '../../types';
import {
  Home,
  ArrowLeft,
  Trash2,
  Check,
  AlertCircle,
  ExternalLink,
  Search,
  Filter,
  Eye,
  X,
  Layers,
  Palette,
  Sliders,
} from 'lucide-react';

interface ManageProjectsProps {
  navigate: (route: string, param?: string) => void;
}

export const ManageProjects: React.FC<ManageProjectsProps> = ({ navigate }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'ALL' | 'WITH_WALLS' | 'WITH_PATTERNS'>('ALL');
  const [inspectProject, setInspectProject] = useState<Project | null>(null);

  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const formatOpacityPercent = (val?: number) => {
    if (typeof val !== 'number' || Number.isNaN(val)) return '82%';
    return `${Math.round(val <= 1 ? val * 100 : val)}%`;
  };

  const loadProjects = async () => {
    setIsLoading(true);
    try {
      const data = await api.getAllProjectsAdmin();
      setProjects(data);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to load projects');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const confirmDeleteProject = async () => {
    if (!projectToDelete) return;
    setIsDeleting(true);
    setErrorMessage('');
    try {
      await api.deleteProjectAdmin(projectToDelete._id);
      setProjects(projects.filter((p) => p._id !== projectToDelete._id));
      if (inspectProject && inspectProject._id === projectToDelete._id) {
        setInspectProject(null);
      }
      setMessage(`Project "${projectToDelete.name}" removed from database.`);
      setProjectToDelete(null);
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to delete project.');
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (filterMode === 'WITH_WALLS' && (!p.wallSelections || p.wallSelections.length === 0)) {
        return false;
      }
      if (
        filterMode === 'WITH_PATTERNS' &&
        (!p.appliedPatterns || p.appliedPatterns.length === 0) &&
        !p.wallSelections?.some((w) => w.patternName)
      ) {
        return false;
      }

      const q = searchQuery.toLowerCase().trim();
      const ownerObj = p.userId && typeof p.userId === 'object' ? (p.userId as any) : null;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        ownerObj?.name?.toLowerCase().includes(q) ||
        ownerObj?.email?.toLowerCase().includes(q) ||
        p.wallSelections?.some((w) => w.colorName?.toLowerCase().includes(q) || w.patternName?.toLowerCase().includes(q));

      return matchesSearch;
    });
  }, [projects, filterMode, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Return Button */}
      <button
        onClick={() => navigate('admin/dashboard')}
        className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1.5 mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Return to Admin Console</span>
      </button>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Global Project Moderation</h1>
          <p className="text-sm text-slate-500 mt-1">
            Audit room uploads, inspect wall polygon coordinates, review colour coats, and manage stored designs
          </p>
        </div>

        <div className="text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl self-start sm:self-auto">
          Total Projects: {projects.length}
        </div>
      </div>

      {/* Notifications */}
      {message && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {errorMessage && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs mb-6 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects by title, designer name, or applied paint color..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-1" />
          {(
            [
              { key: 'ALL', label: 'All Projects' },
              { key: 'WITH_WALLS', label: 'Painted Walls' },
              { key: 'WITH_PATTERNS', label: 'With Wallpapers' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilterMode(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                filterMode === tab.key
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Project Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        {isLoading ? (
          <div className="py-16 text-center text-slate-400 text-xs">Loading all projects from database...</div>
        ) : filteredProjects.length === 0 ? (
          <div className="py-16 text-center text-slate-400 text-xs">No projects matched your criteria.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="px-5 py-3.5">Room</th>
                  <th className="px-5 py-3.5">Project Name</th>
                  <th className="px-5 py-3.5">Owner</th>
                  <th className="px-5 py-3.5">Wall Regions</th>
                  <th className="px-5 py-3.5">Applied Finishes</th>
                  <th className="px-5 py-3.5">Created</th>
                  <th className="px-5 py-3.5 text-right">Moderation Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProjects.map((p) => {
                  const ownerObj = p.userId && typeof p.userId === 'object' ? (p.userId as any) : null;
                  return (
                  <tr key={p._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-3 w-20">
                      <img
                        src={p.originalImageUrl}
                        alt={p.name}
                        className="w-16 h-11 object-cover rounded-lg border border-slate-200"
                      />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-900">{p.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">ID: {p._id}</div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      <div className="font-medium text-slate-800">{ownerObj?.name || 'Registered Designer'}</div>
                      {ownerObj?.email && <div className="text-[10px] text-slate-400">{ownerObj.email}</div>}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] font-semibold text-slate-700">
                        {p.wallSelections?.length || 0} wall{p.wallSelections?.length !== 1 ? 's' : ''}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {p.wallSelections && p.wallSelections.length > 0 ? (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {p.wallSelections.slice(0, 3).map((w, i) => (
                            <span
                              key={i}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 text-[10px]"
                            >
                              {w.colorHex && (
                                <span
                                  className="w-2.5 h-2.5 rounded-full border border-black/10"
                                  style={{ backgroundColor: w.colorHex }}
                                />
                              )}
                              <span>{w.colorName || w.patternName || 'Wall'}</span>
                            </span>
                          ))}
                          {p.wallSelections.length > 3 && (
                            <span className="text-[10px] text-slate-400">+{p.wallSelections.length - 3} more</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">No walls configured</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500">
                      {new Date(p.createdAt || Date.now()).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-1.5">
                      <button
                        onClick={() => setInspectProject(p)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                        title="View Full Metadata"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Metadata</span>
                      </button>
                      <button
                        onClick={() => navigate('visualizer', p._id)}
                        className="px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <span>Open Studio</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => setProjectToDelete(p)}
                        className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer transition-colors"
                        title="Delete Project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Metadata Inspect Modal */}
      {inspectProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">{inspectProject.name}</h2>
                <span className="text-[11px] text-slate-400 font-mono">ID: {inspectProject._id}</span>
              </div>
              <button
                onClick={() => setInspectProject(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Image Preview */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Original Room Image
                  </span>
                  <div className="h-40 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                    <img
                      src={inspectProject.originalImageUrl}
                      alt={inspectProject.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Saved Render / Visualization
                  </span>
                  <div className="h-40 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center">
                    {inspectProject.processedImageUrl ? (
                      <img
                        src={inspectProject.processedImageUrl}
                        alt="Rendered visualization"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-slate-400 text-[11px] italic">No saved composite export</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Settings */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-1 font-bold text-slate-800 mb-2">
                  <Sliders className="w-3.5 h-3.5 text-blue-600" />
                  <span>Optical Calibration Settings</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-slate-600">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Brightness:</span>
                    <span className="font-mono font-semibold">{inspectProject.settings?.brightness ?? 100}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Contrast:</span>
                    <span className="font-mono font-semibold">{inspectProject.settings?.contrast ?? 100}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Opacity:</span>
                    <span className="font-mono font-semibold">{formatOpacityPercent(inspectProject.settings?.opacity)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Blend Mode:</span>
                    <span className="font-mono font-semibold">{inspectProject.settings?.blendMode ?? 'multiply'}</span>
                  </div>
                </div>
              </div>

              {/* Walls & Selections */}
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Wall Selections & Surface Mapping ({inspectProject.wallSelections?.length || 0})
                </span>
                {!inspectProject.wallSelections || inspectProject.wallSelections.length === 0 ? (
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-slate-400 text-center">
                    No walls selected yet.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {inspectProject.wallSelections.map((w, idx) => (
                      <div
                        key={w.id || idx}
                        className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2.5">
                          {w.colorHex ? (
                            <span
                              className="w-5 h-5 rounded-md border border-black/10 shrink-0"
                              style={{ backgroundColor: w.colorHex }}
                            />
                          ) : (
                            <span className="w-5 h-5 rounded-md bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-[10px]">
                              W
                            </span>
                          )}
                          <div>
                            <div className="font-bold text-slate-800">
                              {w.name || `Wall Surface ${idx + 1}`}
                            </div>
                            <div className="text-[10px] text-slate-500">
                              {w.colorName ? `${w.colorName} (${w.finish || 'Eggshell'})` : w.patternName ? `Wallpaper: ${w.patternName}` : 'Unpainted selection'}
                            </div>
                          </div>
                        </div>

                        <div className="text-right text-[10px] text-slate-400 font-mono">
                          {w.type === 'brush'
                            ? `${w.brushStrokes?.length || 0} brush strokes`
                            : `${w.points?.length || 0} polygon vertices`}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 mt-5">
              <button
                onClick={() => {
                  setInspectProject(null);
                  navigate('visualizer', inspectProject._id);
                }}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>Launch in Visualizer Studio</span>
                <ExternalLink className="w-3 h-3" />
              </button>
              <button
                onClick={() => setInspectProject(null)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Project Modal */}
      {projectToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 className="text-base font-bold text-slate-900">Delete Project?</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Permanently remove project <span className="font-semibold text-slate-800">"{projectToDelete.name}"</span> and all associated wall data? This cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 mt-5 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setProjectToDelete(null)}
                disabled={isDeleting}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteProject}
                disabled={isDeleting}
                className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete Project'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
