import React, { useEffect, useState, useMemo } from 'react';
import { api } from '../../services/api';
import { Pattern } from '../../types';
import {
  Layers,
  ArrowLeft,
  Plus,
  Trash2,
  Edit2,
  Search,
  Filter,
  Check,
  AlertCircle,
  X,
  ExternalLink,
  ZoomIn,
} from 'lucide-react';

interface ManagePatternsProps {
  navigate: (route: string) => void;
}

const PATTERN_CATEGORIES = [
  'All',
  'Modern',
  'Organic',
  'Minimal',
  'Artistic',
  'Textured',
  'Geometric',
  'Floral',
];

export const ManagePatterns: React.FC<ManagePatternsProps> = ({ navigate }) => {
  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingPattern, setEditingPattern] = useState<Pattern | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [category, setCategory] = useState('Modern');
  const [style, setStyle] = useState('Contemporary');
  const [description, setDescription] = useState('');
  const [scale, setScale] = useState(1.0);
  const [repeat, setRepeat] = useState('repeat');

  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [patternToDelete, setPatternToDelete] = useState<Pattern | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const categoryOptions = useMemo(() => {
    const merged = new Set<string>(PATTERN_CATEGORIES);
    patterns.forEach((p) => {
      if (p.category && p.category.trim()) merged.add(p.category.trim());
    });
    return Array.from(merged);
  }, [patterns]);

  const loadPatterns = async () => {
    setIsLoading(true);
    try {
      const data = await api.getPatterns();
      setPatterns(data);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to load wallpaper patterns.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPatterns();
  }, []);

  const openAddModal = () => {
    setEditingPattern(null);
    setName('');
    setImageUrl('');
    setCategory('Modern');
    setStyle('Contemporary Geometric');
    setDescription('');
    setScale(1.0);
    setRepeat('repeat');
    setShowModal(true);
  };

  const openEditModal = (pattern: Pattern) => {
    setEditingPattern(pattern);
    setName(pattern.name);
    setImageUrl(pattern.imageUrl);
    setCategory(pattern.category || 'Modern');
    setStyle(pattern.style || 'Contemporary');
    setDescription(pattern.description || '');
    setScale(pattern.scale || pattern.scalingInfo?.scale || 1.0);
    setRepeat(pattern.repeat || pattern.scalingInfo?.repeat || 'repeat');
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !imageUrl.trim()) return;

    setIsSubmitting(true);
    setMessage('');
    setErrorMessage('');

    const payload: Partial<Pattern> = {
      name: name.trim(),
      imageUrl: imageUrl.trim(),
      category: category.trim(),
      style: style.trim(),
      description: description.trim(),
      scale: Number(scale) || 1.0,
      repeat,
      scalingInfo: {
        scale: Number(scale) || 1.0,
        repeat,
      },
    };

    try {
      if (editingPattern) {
        const updated = await api.updatePatternAdmin(editingPattern._id, payload);
        setPatterns(patterns.map((p) => (p._id === editingPattern._id ? updated : p)));
        setMessage(`Pattern "${updated.name}" updated successfully!`);
      } else {
        const created = await api.createPatternAdmin(payload);
        setPatterns([created, ...patterns]);
        setMessage(`New wallpaper pattern "${created.name}" added to library!`);
      }
      setShowModal(false);
      setTimeout(() => setMessage(''), 3500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to save pattern.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDeletePattern = async () => {
    if (!patternToDelete) return;
    setIsDeleting(true);
    setErrorMessage('');
    try {
      await api.deletePatternAdmin(patternToDelete._id);
      setPatterns(patterns.filter((p) => p._id !== patternToDelete._id));
      setMessage(`Deleted pattern "${patternToDelete.name}".`);
      setPatternToDelete(null);
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to delete pattern.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Filter and search
  const filteredPatterns = useMemo(() => {
    return patterns.filter((p) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        (p.category && p.category.toLowerCase() === selectedCategory.toLowerCase()) ||
        (p.style && p.style.toLowerCase().includes(selectedCategory.toLowerCase()));

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.style && p.style.toLowerCase().includes(q)) ||
        (p.category && p.category.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q));

      return matchesCategory && matchesSearch;
    });
  }, [patterns, selectedCategory, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back to Admin Dashboard */}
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
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Wallpaper & Patterns Library</h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure architectural wallpapers, repeating textures, scale multipliers, and room visualizer styles
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Wallpaper Pattern</span>
        </button>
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

      {/* Search & Category Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs mb-6 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search patterns by name, style, category, or description..."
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

        {/* Categories */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-1 mr-1" />
          {categoryOptions.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Patterns Grid */}
      {isLoading ? (
        <div className="py-16 text-center text-slate-400 text-sm">Loading wallpaper patterns from MongoDB...</div>
      ) : filteredPatterns.length === 0 ? (
        <div className="p-12 bg-white border border-dashed border-slate-200 rounded-2xl text-center">
          <Layers className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-xs font-semibold text-slate-600">No wallpaper patterns matched your search.</p>
          <p className="text-[11px] text-slate-400 mt-1">Try another search term or click "All" in categories.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredPatterns.map((p) => (
            <div
              key={p._id}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-sm transition-shadow flex flex-col group"
            >
              {/* Pattern Texture Image */}
              <div className="h-36 w-full relative overflow-hidden bg-slate-100 border-b border-slate-100">
                <img
                  src={p.imageUrl}
                  alt={p.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/50 text-white text-[10px] font-bold backdrop-blur-xs">
                  {p.category || 'Wallpaper'}
                </span>
                <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-white/90 text-slate-800 text-[10px] font-mono font-semibold shadow-xs">
                  Scale: {p.scale || p.scalingInfo?.scale || 1.0}x
                </span>
              </div>

              {/* Pattern Info */}
              <div className="p-4 flex flex-col flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 truncate">{p.name}</h3>
                    <span className="text-[11px] font-medium text-slate-500 block mt-0.5">
                      {p.style || 'Contemporary Style'}
                    </span>
                  </div>
                </div>

                {p.description && (
                  <p className="text-[11px] text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                    {p.description}
                  </p>
                )}

                <div className="mt-3 flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-mono">
                    Repeat: {p.repeat || p.scalingInfo?.repeat || 'repeat'}
                  </span>
                </div>

                {/* Footer Action Buttons */}
                <div className="mt-auto pt-4 flex items-center justify-end gap-2 border-t border-slate-100">
                  <button
                    onClick={() => openEditModal(p)}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => setPatternToDelete(p)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer transition-colors"
                    title="Delete Pattern"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Pattern Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-blue-600" />
                <h2 className="text-base font-bold text-slate-900">
                  {editingPattern ? `Edit Pattern: ${editingPattern.name}` : 'Add Designer Wallpaper Pattern'}
                </h2>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Pattern Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Pattern Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Scandinavian Diamond Chevron"
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Image URL */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Wallpaper Image URL *
                </label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                />
                {imageUrl && (
                  <div className="mt-2 h-24 w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-50 relative">
                    <img
                      src={imageUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Category & Style */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white text-slate-900 focus:outline-none focus:border-blue-500"
                  >
                    <option value="Modern">Modern</option>
                    <option value="Organic">Organic</option>
                    <option value="Minimal">Minimal</option>
                    <option value="Artistic">Artistic</option>
                    <option value="Textured">Textured</option>
                    <option value="Geometric">Geometric</option>
                    <option value="Floral">Floral</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Style Label</label>
                  <input
                    type="text"
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                    placeholder="e.g. Nordic Minimalist"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Scale & Repeat */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Texture Scale Multiplier ({scale}x)
                  </label>
                  <input
                    type="range"
                    min="0.4"
                    max="2.5"
                    step="0.1"
                    value={scale}
                    onChange={(e) => setScale(parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer mt-2"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>Dense (0.4x)</span>
                    <span>Normal (1.0x)</span>
                    <span>Large (2.5x)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Repeat Mode</label>
                  <select
                    value={repeat}
                    onChange={(e) => setRepeat(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white text-slate-900 focus:outline-none focus:border-blue-500"
                  >
                    <option value="repeat">Repeat (2D Tiled)</option>
                    <option value="repeat-x">Repeat Horizontal Only</option>
                    <option value="repeat-y">Repeat Vertical Only</option>
                    <option value="no-repeat">No Repeat (Single Stencil)</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Clean architectural diamond line art ideal for modern master bedrooms..."
                  rows={2}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs cursor-pointer disabled:opacity-50 transition-colors"
                >
                  {isSubmitting
                    ? 'Saving...'
                    : editingPattern
                    ? 'Save Pattern Changes'
                    : 'Add Pattern to Library'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {patternToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 className="text-base font-bold text-slate-900">Delete Wallpaper Pattern?</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Permanently remove <span className="font-semibold text-slate-800">"{patternToDelete.name}"</span> from the library? This cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 mt-5 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setPatternToDelete(null)}
                disabled={isDeleting}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeletePattern}
                disabled={isDeleting}
                className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete Pattern'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
