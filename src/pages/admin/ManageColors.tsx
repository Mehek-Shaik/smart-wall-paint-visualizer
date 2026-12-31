import React, { useEffect, useState, useMemo } from 'react';
import { api } from '../../services/api';
import { Color } from '../../types';
import {
  Palette,
  ArrowLeft,
  Plus,
  Trash2,
  Edit2,
  Search,
  Filter,
  Check,
  AlertCircle,
  X,
  Tag,
  Building,
} from 'lucide-react';

interface ManageColorsProps {
  navigate: (route: string) => void;
}

const AVAILABLE_CATEGORIES = [
  'All',
  'Whites',
  'Off Whites',
  'Grays',
  'Blacks',
  'Beiges',
  'Browns',
  'Reds',
  'Pinks',
  'Oranges',
  'Yellows',
  'Greens',
  'Blues',
  'Purples',
  'Neutrals',
];

const STANDARD_FINISHES = ['Matte', 'Eggshell', 'Satin', 'Semi-Gloss', 'High-Gloss'];

export const ManageColors: React.FC<ManageColorsProps> = ({ navigate }) => {
  const [colors, setColors] = useState<Color[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Form Modal State (for both Add and Edit)
  const [showModal, setShowModal] = useState(false);
  const [editingColor, setEditingColor] = useState<Color | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [hex, setHex] = useState('#2B6CB0');
  const [rgb, setRgb] = useState('43, 108, 176');
  const [brand, setBrand] = useState('Smart Paint Co.');
  const [manufacturer, setManufacturer] = useState('Smart Color Labs');
  const [category, setCategory] = useState('Neutral');
  const [selectedFinishes, setSelectedFinishes] = useState<string[]>(['Matte', 'Eggshell', 'Satin']);
  const [tagsInput, setTagsInput] = useState('Living Room, Accent');
  const [swatchImage, setSwatchImage] = useState('');

  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [colorToDelete, setColorToDelete] = useState<Color | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const categoryOptions = useMemo(() => {
    const merged = new Set<string>(AVAILABLE_CATEGORIES);
    colors.forEach((c) => {
      if (c.category && c.category.trim()) merged.add(c.category.trim());
    });
    return Array.from(merged);
  }, [colors]);

  const loadColors = async () => {
    setIsLoading(true);
    try {
      const data = await api.getColors();
      setColors(data);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to load paint colors.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadColors();
  }, []);

  // Update RGB automatically when HEX changes
  const handleHexChange = (newHex: string) => {
    setHex(newHex);
    const cleanHex = newHex.replace('#', '');
    if (cleanHex.length === 6) {
      const r = parseInt(cleanHex.substring(0, 2), 16) || 0;
      const g = parseInt(cleanHex.substring(2, 4), 16) || 0;
      const b = parseInt(cleanHex.substring(4, 6), 16) || 0;
      setRgb(`${r}, ${g}, ${b}`);
    }
  };

  const openAddModal = () => {
    setEditingColor(null);
    setName('');
    setHex('#2B6CB0');
    setRgb('43, 108, 176');
    setBrand('Smart Paint Co.');
    setManufacturer('Smart Color Labs');
    setCategory('Neutral');
    setSelectedFinishes(['Matte', 'Eggshell', 'Satin', 'Semi-Gloss']);
    setTagsInput('Interior, Accent');
    setSwatchImage('');
    setShowModal(true);
  };

  const openEditModal = (color: Color) => {
    setEditingColor(color);
    setName(color.name);
    setHex(color.hex);
    setRgb(color.rgb || '');
    setBrand(color.brand || 'Smart Paint Co.');
    setManufacturer(color.manufacturer || 'Smart Color Labs');
    setCategory(color.category || 'Neutral');
    setSelectedFinishes(
      color.finishOptions && color.finishOptions.length > 0
        ? color.finishOptions
        : ['Matte', 'Eggshell', 'Satin']
    );
    setTagsInput((color.tags || []).join(', '));
    setSwatchImage(color.swatchImage || '');
    setShowModal(true);
  };

  const toggleFinish = (finish: string) => {
    if (selectedFinishes.includes(finish)) {
      if (selectedFinishes.length > 1) {
        setSelectedFinishes(selectedFinishes.filter((f) => f !== finish));
      }
    } else {
      setSelectedFinishes([...selectedFinishes, finish]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !hex.trim()) return;

    const cleanHex = hex.trim();
    if (!/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(cleanHex)) {
      setErrorMessage('Please enter a valid HEX code (e.g. #2B6CB0 or #FFF).');
      return;
    }

    setIsSubmitting(true);
    setMessage('');
    setErrorMessage('');

    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload: Partial<Color> = {
      name: name.trim(),
      hex: cleanHex.toUpperCase(),
      rgb: rgb.trim() || undefined,
      brand: brand.trim() || 'Smart Paint Co.',
      manufacturer: manufacturer.trim() || 'Smart Color Labs',
      category: category.trim() || 'Neutral',
      finishOptions: selectedFinishes.length > 0 ? selectedFinishes : ['Matte', 'Eggshell', 'Satin'],
      tags: parsedTags,
      swatchImage: swatchImage.trim() || undefined,
    };

    try {
      if (editingColor) {
        const updated = await api.updateColorAdmin(editingColor._id, payload);
        setColors(colors.map((c) => (c._id === editingColor._id ? updated : c)));
        setMessage(`Paint swatch "${updated.name}" updated successfully!`);
      } else {
        const created = await api.createColorAdmin(payload);
        setColors([created, ...colors]);
        setMessage(`New paint swatch "${created.name}" created and added to catalog!`);
      }
      setShowModal(false);
      setTimeout(() => setMessage(''), 3500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to save color.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDeleteColor = async () => {
    if (!colorToDelete) return;
    setIsDeleting(true);
    setErrorMessage('');
    try {
      await api.deleteColorAdmin(colorToDelete._id);
      setColors(colors.filter((c) => c._id !== colorToDelete._id));
      setMessage(`Deleted color "${colorToDelete.name}" from catalog.`);
      setColorToDelete(null);
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to delete color.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Filtered & Searched list
  const filteredColors = useMemo(() => {
    return colors.filter((c) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        c.category?.toLowerCase() === selectedCategory.toLowerCase();

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.hex.toLowerCase().includes(q) ||
        (c.brand && c.brand.toLowerCase().includes(q)) ||
        (c.category && c.category.toLowerCase().includes(q)) ||
        (c.tags && c.tags.some((t) => t.toLowerCase().includes(q)));

      return matchesCategory && matchesSearch;
    });
  }, [colors, selectedCategory, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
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
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Paint Swatch Catalog</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage architectural paint palette, RGB optical calibration, brands, manufacturer tags, and finish sheens
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Paint Swatch</span>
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
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search paint colors by name, hex (#2B6CB0), brand, or tag..."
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

        {/* Category Pills */}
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

      {/* Color Cards Grid */}
      {isLoading ? (
        <div className="py-16 text-center text-slate-400 text-sm">Loading color catalog from MongoDB...</div>
      ) : filteredColors.length === 0 ? (
        <div className="p-12 bg-white border border-dashed border-slate-200 rounded-2xl text-center">
          <Palette className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-xs font-semibold text-slate-600">No paint swatches matched your query.</p>
          <p className="text-[11px] text-slate-400 mt-1">Try searching a different term or clear the filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredColors.map((c) => (
            <div
              key={c._id}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-sm transition-shadow flex flex-col"
            >
              {/* Swatch Header Preview */}
              <div
                className="h-24 w-full relative border-b border-black/5"
                style={{ backgroundColor: c.hex }}
              >
                {c.swatchImage && (
                  <img
                    src={c.swatchImage}
                    alt={c.name}
                    className="w-12 h-12 object-cover rounded-lg border-2 border-white shadow-md absolute bottom-2 right-2"
                  />
                )}
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/40 text-white text-[10px] font-mono backdrop-blur-xs font-medium uppercase">
                  {c.hex}
                </span>
                <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-white/90 text-slate-800 text-[10px] font-bold shadow-xs">
                  {c.category || 'Standard'}
                </span>
              </div>

              {/* Swatch Details */}
              <div className="p-4 flex flex-col flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 truncate">{c.name}</h3>
                    <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                      <Building className="w-3 h-3 text-slate-400" />
                      <span>{c.brand || 'Smart Paint Co.'}</span>
                    </div>
                  </div>
                </div>

                <div className="text-[10px] text-slate-400 font-mono mt-1">
                  RGB: {c.rgb || 'Auto-calibrated'}
                </div>

                {c.manufacturer && (
                  <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                    Mfr: {c.manufacturer}
                  </div>
                )}

                {/* Finish Sheens */}
                <div className="mt-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Available Sheens
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {(c.finishOptions || ['Matte', 'Eggshell', 'Satin']).map((f, i) => (
                      <span
                        key={i}
                        className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-[9px] font-medium"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Tags */}
                {c.tags && c.tags.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {c.tags.map((t, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded text-[9px] font-semibold"
                      >
                        <Tag className="w-2.5 h-2.5" />
                        <span>{t}</span>
                      </span>
                    ))}
                  </div>
                )}

                {/* Card Actions Footer */}
                <div className="mt-auto pt-4 flex items-center justify-end gap-2 border-t border-slate-100">
                  <button
                    onClick={() => openEditModal(c)}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => setColorToDelete(c)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer transition-colors"
                    title="Delete Swatch"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Color Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-blue-600" />
                <h2 className="text-base font-bold text-slate-900">
                  {editingColor ? `Edit Paint Swatch: ${editingColor.name}` : 'Create New Designer Paint Swatch'}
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
              {/* Name & Hex */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Color Name *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Nordic Spruce"
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Color HEX *</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={/^#[0-9a-fA-F]{6}$/.test(hex) ? hex : '#2B6CB0'}
                      onChange={(e) => handleHexChange(e.target.value)}
                      className="w-9 h-9 rounded-lg cursor-pointer p-0 border border-slate-200 shrink-0"
                    />
                    <input
                      type="text"
                      value={hex}
                      onChange={(e) => handleHexChange(e.target.value)}
                      placeholder="#2B6CB0"
                      required
                      className="flex-1 px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono uppercase text-slate-900 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* RGB & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">RGB (Auto-computed)</label>
                  <input
                    type="text"
                    value={rgb}
                    onChange={(e) => setRgb(e.target.value)}
                    placeholder="e.g. 43, 108, 176"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white text-slate-900 focus:outline-none focus:border-blue-500"
                  >
                    <option value="Neutral">Neutral</option>
                    <option value="Blue">Blue</option>
                    <option value="Green">Green</option>
                    <option value="Grey">Grey</option>
                    <option value="Earth Tone">Earth Tone</option>
                    <option value="Pastel">Pastel</option>
                    <option value="Warm Tone">Warm Tone</option>
                    <option value="Cool Tone">Cool Tone</option>
                  </select>
                </div>
              </div>

              {/* Brand & Manufacturer */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Brand</label>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="e.g. Smart Paint Co."
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Manufacturer</label>
                  <input
                    type="text"
                    value={manufacturer}
                    onChange={(e) => setManufacturer(e.target.value)}
                    placeholder="e.g. Smart Color Labs"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Finish Options Checkboxes */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Available Finish Options
                </label>
                <div className="flex flex-wrap gap-2">
                  {STANDARD_FINISHES.map((f) => {
                    const isChecked = selectedFinishes.includes(f);
                    return (
                      <button
                        key={f}
                        type="button"
                        onClick={() => toggleFinish(f)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border transition-all ${
                          isChecked
                            ? 'bg-blue-50 border-blue-300 text-blue-700'
                            : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                        }`}
                      >
                        {isChecked ? '✓ ' : '+ '}
                        {f}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="e.g. Living Room, Accent, Calming, Nordic"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Swatch Image URL */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Custom Swatch Image URL (Optional)
                </label>
                <input
                  type="url"
                  value={swatchImage}
                  onChange={(e) => setSwatchImage(e.target.value)}
                  placeholder="https://..."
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
                    : editingColor
                    ? 'Save Color Changes'
                    : 'Add Color to Database'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {colorToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 className="text-base font-bold text-slate-900">Delete Paint Color?</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Permanently remove <span className="font-semibold text-slate-800">"{colorToDelete.name}"</span> ({colorToDelete.hex}) from the catalog? This cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 mt-5 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setColorToDelete(null)}
                disabled={isDeleting}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteColor}
                disabled={isDeleting}
                className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete Color'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
