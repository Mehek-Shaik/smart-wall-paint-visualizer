import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { AdminStats } from '../../types';
import {
  Users,
  Palette,
  Layers,
  Home,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  RefreshCw,
  Clock,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  BarChart3,
} from 'lucide-react';

interface AdminDashboardProps {
  navigate: (route: string, param?: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ navigate }) => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchStats = async () => {
    setIsRefreshing(true);
    setError(null);
    try {
      const data = await api.getAdminStats();
      setStats(data);
    } catch (err: any) {
      console.error('Failed to load admin stats:', err);
      setError(err.message || 'Failed to load live statistics from MongoDB.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 pb-6 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-bold uppercase tracking-wider mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Administrator Control Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Smart Wall Paint Visualizer Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Live database analytics, design asset catalogs, recent projects, and user moderation
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchStats}
            disabled={isRefreshing}
            className="px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-600' : ''}`} />
            <span>{isRefreshing ? 'Refreshing...' : 'Refresh Live Stats'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchStats}
            className="text-xs font-bold underline hover:text-red-900 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Primary Statistics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-blue-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Users</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 mt-2">
            {isLoading ? '...' : stats?.totalUsers ?? 0}
          </div>
          <button
            onClick={() => navigate('admin/users')}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 mt-3 flex items-center gap-1 cursor-pointer group"
          >
            <span>Manage accounts</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-pink-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Colours</span>
            <div className="w-9 h-9 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center">
              <Palette className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 mt-2">
            {isLoading ? '...' : stats?.totalColors ?? 0}
          </div>
          <button
            onClick={() => navigate('admin/colors')}
            className="text-xs font-semibold text-pink-600 hover:text-pink-700 mt-3 flex items-center gap-1 cursor-pointer group"
          >
            <span>Manage catalog</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-indigo-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Patterns</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 mt-2">
            {isLoading ? '...' : stats?.totalPatterns ?? 0}
          </div>
          <button
            onClick={() => navigate('admin/patterns')}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 mt-3 flex items-center gap-1 cursor-pointer group"
          >
            <span>Manage wallpapers</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-emerald-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Projects</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Home className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 mt-2">
            {isLoading ? '...' : stats?.totalProjects ?? 0}
          </div>
          <button
            onClick={() => navigate('admin/projects')}
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 mt-3 flex items-center gap-1 cursor-pointer group"
          >
            <span>Moderate projects</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>

      {/* Basic KPIs Section */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">Key Performance Indicators (KPIs)</h2>
          </div>
          <span className="text-[11px] font-medium text-slate-400">Live Database Aggregations</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-[11px] font-semibold text-slate-500 uppercase block">Room Photos Uploaded</span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">
              {isLoading ? '...' : stats?.kpis?.roomImagesUploaded ?? 0}
            </span>
            <span className="text-[10px] text-slate-400 mt-1 block">Visualizer intake source</span>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-[11px] font-semibold text-slate-500 uppercase block">Designs Saved</span>
            <span className="text-2xl font-black text-emerald-700 mt-1 block">
              {isLoading ? '...' : stats?.kpis?.designsSaved ?? 0}
            </span>
            <span className="text-[10px] text-slate-400 mt-1 block">With painted walls/renders</span>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-[11px] font-semibold text-slate-500 uppercase block">Total Users</span>
            <span className="text-2xl font-black text-blue-700 mt-1 block">
              {isLoading ? '...' : stats?.kpis?.totalUsers ?? 0}
            </span>
            <span className="text-[10px] text-slate-400 mt-1 block">Designers & Admins</span>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-[11px] font-semibold text-slate-500 uppercase block">Colour Applications</span>
            <span className="text-2xl font-black text-pink-700 mt-1 block">
              {isLoading ? '...' : stats?.kpis?.colorUsage ?? 0}
            </span>
            <span className="text-[10px] text-slate-400 mt-1 block">Total walls painted</span>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-[11px] font-semibold text-slate-500 uppercase block">Pattern Usage</span>
            <span className="text-2xl font-black text-indigo-700 mt-1 block">
              {isLoading ? '...' : stats?.kpis?.patternUsage ?? 0}
            </span>
            <span className="text-[10px] text-slate-400 mt-1 block">Wallpaper applications</span>
          </div>
        </div>
      </div>

      {/* Analytics: Most Used Colours & Most Used Patterns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Most Used Colours */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-pink-600" />
              <h2 className="text-base font-bold text-slate-900">Most Used Colours</h2>
            </div>
            <button
              onClick={() => navigate('admin/colors')}
              className="text-xs font-semibold text-pink-600 hover:text-pink-700 cursor-pointer"
            >
              View all
            </button>
          </div>

          {isLoading ? (
            <div className="py-8 text-center text-xs text-slate-400">Loading color metrics...</div>
          ) : !stats?.mostUsedColors || stats.mostUsedColors.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">No color applications recorded yet.</div>
          ) : (
            <div className="space-y-3.5">
              {stats.mostUsedColors.map((color, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-lg shrink-0 border border-black/10 shadow-2xs"
                    style={{ backgroundColor: color.hex }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-slate-800 truncate">{color.name}</span>
                      <span className="text-slate-500 font-mono text-[11px]">
                        {color.count} application{color.count !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          backgroundColor: color.hex,
                          width: `${color.count > 0 ? Math.max(5, color.percentage) : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 shrink-0 uppercase">{color.hex}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Most Used Patterns */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900">Most Used Patterns</h2>
            </div>
            <button
              onClick={() => navigate('admin/patterns')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              View all
            </button>
          </div>

          {isLoading ? (
            <div className="py-8 text-center text-xs text-slate-400">Loading wallpaper metrics...</div>
          ) : !stats?.mostUsedPatterns || stats.mostUsedPatterns.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">No pattern applications recorded yet.</div>
          ) : (
            <div className="space-y-3.5">
              {stats.mostUsedPatterns.map((pattern, index) => (
                <div key={index} className="flex items-center gap-3">
                  {pattern.imageUrl ? (
                    <img
                      src={pattern.imageUrl}
                      alt={pattern.name}
                      className="w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs shrink-0">
                      {pattern.name.charAt(0)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-slate-800 truncate">{pattern.name}</span>
                      <span className="text-slate-500 font-mono text-[11px]">
                        {pattern.count} application{pattern.count !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pattern.count > 0 ? Math.max(5, pattern.percentage) : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0">{pattern.style || 'Wallpaper'}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recently Created Projects */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">Recently Created Projects</h2>
          </div>
          <button
            onClick={() => navigate('admin/projects')}
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 cursor-pointer"
          >
            Moderate all projects
          </button>
        </div>

        {isLoading ? (
          <div className="py-8 text-center text-xs text-slate-400">Loading project activity...</div>
        ) : !stats?.recentlyCreatedProjects || stats.recentlyCreatedProjects.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">No projects found in database.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="px-4 py-3">Room</th>
                  <th className="px-4 py-3">Project Title</th>
                  <th className="px-4 py-3">Designer / Owner</th>
                  <th className="px-4 py-3">Wall Zones</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Studio Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recentlyCreatedProjects.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/50">
                    <td className="px-4 py-2.5 w-16">
                      <img
                        src={p.originalImageUrl}
                        alt={p.name}
                        className="w-12 h-9 object-cover rounded-md border border-slate-200"
                      />
                    </td>
                    <td className="px-4 py-2.5 font-bold text-slate-900 max-w-[200px] truncate">{p.name}</td>
                    <td className="px-4 py-2.5 text-slate-600">
                      <div>{p.userName}</div>
                      {p.userEmail && <div className="text-[10px] text-slate-400">{p.userEmail}</div>}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="bg-slate-100 px-2 py-0.5 rounded text-[10px] font-semibold text-slate-700">
                        {p.wallCount} wall{p.wallCount !== 1 ? 's' : ''}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-500">
                      {new Date(p.createdAt || Date.now()).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        onClick={() => navigate('visualizer', p._id)}
                        className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <span>Open</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Admin Modules Quick Launch Navigation */}
      <div>
        <h2 className="text-base font-bold text-slate-900 mb-4">Administration Consoles</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            onClick={() => navigate('admin/colors')}
            className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs hover:shadow-md hover:border-pink-300 transition-all cursor-pointer group"
          >
            <div className="text-2xl mb-2">🎨</div>
            <h3 className="font-bold text-slate-900 text-sm group-hover:text-pink-600 transition-colors">
              Paint Swatch Catalog
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Add, edit, and delete paint colors with brand, manufacturer, RGB, finishes, categories, and tags.
            </p>
          </div>

          <div
            onClick={() => navigate('admin/patterns')}
            className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer group"
          >
            <div className="text-2xl mb-2">🧱</div>
            <h3 className="font-bold text-slate-900 text-sm group-hover:text-indigo-600 transition-colors">
              Wallpaper & Patterns
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Add, edit, and delete wallpaper patterns with custom repeat scaling and category filtering.
            </p>
          </div>

          <div
            onClick={() => navigate('admin/users')}
            className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs hover:shadow-md hover:border-blue-300 transition-all cursor-pointer group"
          >
            <div className="text-2xl mb-2">👥</div>
            <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition-colors">
              User Accounts & Roles
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Search users, view project counts, inspect user profiles, and manage ADMIN access authorities.
            </p>
          </div>

          <div
            onClick={() => navigate('admin/projects')}
            className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs hover:shadow-md hover:border-emerald-300 transition-all cursor-pointer group"
          >
            <div className="text-2xl mb-2">📁</div>
            <h3 className="font-bold text-slate-900 text-sm group-hover:text-emerald-600 transition-colors">
              Project Moderation
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Audit room photo uploads, inspect wall polygon metadata, and delete orphaned or violating designs.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
