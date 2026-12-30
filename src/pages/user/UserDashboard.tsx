import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Project, User } from '../../types';
import { Plus, Paintbrush, Clock, Trash2, ArrowRight, AlertCircle, Check, X, Loader2 } from 'lucide-react';

interface UserDashboardProps {
  currentUser: User;
  navigate: (route: string, param?: string) => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({ currentUser, navigate }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadProjects = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const data = await api.getProjects();
      setProjects(data);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to load your room projects.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-lg mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="text-xs font-semibold text-blue-200 uppercase tracking-wider">
            Smart Wall Paint Visualizer
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Hello, {currentUser.name}!
          </h1>
          <p className="text-sm text-blue-100/90 max-w-xl">
            Select a saved room design to resume painting, or photograph a new room to start your wall color transformation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={() => navigate('upload-room')}
            className="px-4 py-2.5 rounded-xl bg-white text-blue-700 font-semibold text-sm hover:bg-blue-50 transition-colors shadow-sm flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Upload New Room</span>
          </button>
          <button
            onClick={() => navigate('visualizer')}
            className="px-4 py-2.5 rounded-xl bg-blue-600/80 hover:bg-blue-600 border border-blue-400/30 text-white font-semibold text-sm transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Paintbrush className="w-4 h-4" />
            <span>Open Visualizer</span>
          </button>
        </div>
      </div>

      {/* Status & Error Banners */}
      {statusMessage && (
        <div className="mb-6 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium rounded-xl flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusMessage}</span>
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

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Saved Rooms</div>
          <div className="text-2xl font-black text-slate-900 mt-1">{projects.length}</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Favorite Paint Swatches</div>
          <div className="text-2xl font-black text-slate-900 mt-1">{currentUser.favoriteColors?.length || 0}</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Saved Wallpapers</div>
          <div className="text-2xl font-black text-slate-900 mt-1">{currentUser.favoritePatterns?.length || 0}</div>
        </div>
      </div>

      {/* Projects Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">Your Room Projects</h2>
          <button
            onClick={() => navigate('upload-room')}
            className="text-sm font-semibold text-blue-600 hover:text-blue-700 cursor-pointer flex items-center gap-1"
          >
            <span>Add Project</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-slate-400 text-sm">Loading your designs...</div>
        ) : projects.length === 0 ? (
          <div className="p-12 bg-white border border-dashed border-slate-200 rounded-2xl text-center">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 inline-flex items-center justify-center mb-3">
              <Paintbrush className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">No Saved Room Projects Yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
              Get started by uploading a room photo or launch the visualizer with our pre-calibrated sample studio!
            </p>
            <button
              onClick={() => navigate('upload-room')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 cursor-pointer"
            >
              Upload Your First Room Photo
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((p) => (
              <div
                key={p._id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col group"
              >
                <div className="relative h-48 bg-slate-100 overflow-hidden cursor-pointer" onClick={() => navigate('visualizer', p._id)}>
                  <img
                    src={p.processedImageUrl || p.originalImageUrl}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {p.appliedColors?.length > 0 && (
                    <div className="absolute bottom-2 left-2 flex items-center gap-1.5 bg-slate-900/80 backdrop-blur-xs px-2 py-1 rounded-md text-white text-xs">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white/40"
                        style={{ backgroundColor: p.appliedColors[0].hex }}
                      />
                      <span>{p.appliedColors[0].colorName}</span>
                    </div>
                  )}
                </div>

                <div className="p-4 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-slate-900 text-base">{p.name}</h3>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setProjectToDelete(p);
                      }}
                      className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                      title="Delete Project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-2">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(p.createdAt || Date.now()).toLocaleDateString()}
                    </span>
                    <span>&bull;</span>
                    <span>{p.wallSelections?.length || 0} wall regions</span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <button
                      onClick={() => navigate('project-details', p._id)}
                      className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      View Details
                    </button>
                    <button
                      onClick={() => navigate('visualizer', p._id)}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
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
      </div>

      {/* Delete Confirmation Modal */}
      {projectToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Delete Room Project?</h3>
            <p className="text-xs text-slate-600">
              Are you sure you want to delete <span className="font-semibold text-slate-900">"{projectToDelete.name}"</span>? This action cannot be undone.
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
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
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
