import React, { useEffect, useState } from 'react';
import { api, authStorage } from '../../services/api';
import { User, Color, Pattern } from '../../types';
import { User as UserIcon, Shield, Star, Check, AlertCircle, Trash2, Loader2 } from 'lucide-react';

interface ProfilePageProps {
  currentUser: User;
  onUserUpdated: (user: User) => void;
  navigate: (route: string) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ currentUser, onUserUpdated, navigate }) => {
  const [name, setName] = useState(currentUser.name || '');
  const [newPassword, setNewPassword] = useState('');
  const [favoriteColors, setFavoriteColors] = useState<Color[]>([]);
  const [favoritePatterns, setFavoritePatterns] = useState<Pattern[]>([]);
  const [rawFavColors, setRawFavColors] = useState<string[]>(currentUser.favoriteColors || []);
  const [rawFavPatterns, setRawFavPatterns] = useState<string[]>(currentUser.favoritePatterns || []);
  const [isLoadingFavorites, setIsLoadingFavorites] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let active = true;
    const loadFavorites = async () => {
      setIsLoadingFavorites(true);
      try {
        const [profile, colors, patterns] = await Promise.all([
          api.getProfile().catch(() => currentUser),
          api.getColors(),
          api.getPatterns(),
        ]);
        if (!active) return;

        const favC = profile.favoriteColors || [];
        const favP = profile.favoritePatterns || [];
        setRawFavColors(favC);
        setRawFavPatterns(favP);
        setFavoriteColors(colors.filter((c) => favC.includes(c._id) || favC.includes(c.name)));
        setFavoritePatterns(patterns.filter((p) => favP.includes(p._id) || favP.includes(p.name)));

        const token = authStorage.getToken();
        if (token && profile._id) {
          authStorage.setSession(token, profile);
          onUserUpdated(profile);
        }
      } catch (err: any) {
        if (active) setErrorMessage(err?.message || 'Failed to load favourites.');
      } finally {
        if (active) setIsLoadingFavorites(false);
      }
    };

    loadFavorites();
    return () => {
      active = false;
    };
  }, []);

  const showStatus = (msg: string) => {
    setErrorMessage('');
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 3500);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSaving(true);
    setStatusMessage('');
    setErrorMessage('');

    try {
      const payload: { name: string; password?: string } = { name: name.trim() };
      if (newPassword.trim()) {
        if (newPassword.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }
        payload.password = newPassword;
      }

      const updated = await api.updateProfile(payload);
      authStorage.setSession(authStorage.getToken() || '', updated);
      onUserUpdated(updated);
      setNewPassword('');
      showStatus('Profile information saved successfully!');
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveFavoriteColor = async (color: Color) => {
    const key = rawFavColors.includes(color._id) ? color._id : color.name;
    setErrorMessage('');
    try {
      const res = await api.toggleFavoriteColor(key);
      setRawFavColors(res.favoriteColors);
      setFavoriteColors((prev) => prev.filter((c) => c._id !== color._id));
      const updatedUser: User = { ...currentUser, favoriteColors: res.favoriteColors, favoritePatterns: rawFavPatterns };
      const token = authStorage.getToken();
      if (token) authStorage.setSession(token, updatedUser);
      onUserUpdated(updatedUser);
      showStatus(`Removed "${color.name}" from favourites.`);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to remove favourite colour.');
    }
  };

  const handleRemoveFavoritePattern = async (pattern: Pattern) => {
    const key = rawFavPatterns.includes(pattern._id) ? pattern._id : pattern.name;
    setErrorMessage('');
    try {
      const res = await api.toggleFavoritePattern(key);
      setRawFavPatterns(res.favoritePatterns);
      setFavoritePatterns((prev) => prev.filter((p) => p._id !== pattern._id));
      const updatedUser: User = { ...currentUser, favoriteColors: rawFavColors, favoritePatterns: res.favoritePatterns };
      const token = authStorage.getToken();
      if (token) authStorage.setSession(token, updatedUser);
      onUserUpdated(updatedUser);
      showStatus(`Removed "${pattern.name}" from favourites.`);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to remove favourite wallpaper.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Account Profile</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your Smart Wall Paint Visualizer account credentials and saved palettes
        </p>
      </div>

      {statusMessage && (
        <div className="mb-6 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium rounded-xl flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 text-sm font-medium rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Credentials Form */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 shadow-xs">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <UserIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Personal Information</h2>
              <div className="text-xs text-slate-500">Update display name and password</div>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Email Address (Read Only)
              </label>
              <input
                type="email"
                value={currentUser.email}
                disabled
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Account Authority
              </label>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-700">
                <Shield className="w-3.5 h-3.5 text-blue-600" />
                <span>{currentUser.role}</span>
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Update Password (leave empty to keep unchanged)
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-sm shadow-xs transition-colors disabled:opacity-60 cursor-pointer"
            >
              {isSaving ? 'Updating Profile...' : 'Save Profile Changes'}
            </button>
          </form>
        </div>

        {/* Favorite Colors and Patterns */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>Bookmarked Swatches ({favoriteColors.length})</span>
            </h3>

            {isLoadingFavorites ? (
              <div className="flex items-center gap-2 text-xs text-slate-400 py-4">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading saved colours...</span>
              </div>
            ) : favoriteColors.length === 0 ? (
              <div className="space-y-2">
                <p className="text-xs text-slate-500 italic">
                  No bookmarked paint colors yet. Save custom favorites from the visualizer!
                </p>
                <button
                  onClick={() => navigate('visualizer')}
                  className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                >
                  Browse colours in Studio
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {favoriteColors.map((c) => (
                  <div
                    key={c._id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-lg border border-black/10"
                        style={{ backgroundColor: c.hex }}
                      />
                      <div>
                        <div className="text-xs font-bold text-slate-900">{c.name}</div>
                        <div className="text-[10px] text-slate-500">{c.category} &bull; {c.hex}</div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleRemoveFavoriteColor(c)}
                      className="text-slate-400 hover:text-red-500 p-1 cursor-pointer"
                      title="Remove from favourites"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Star className="w-4 h-4 text-indigo-500 fill-indigo-500" />
              <span>Saved Wallpaper Styles ({favoritePatterns.length})</span>
            </h3>

            {isLoadingFavorites ? (
              <div className="flex items-center gap-2 text-xs text-slate-400 py-4">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading saved wallpapers...</span>
              </div>
            ) : favoritePatterns.length === 0 ? (
              <p className="text-xs text-slate-500 italic">
                No saved wallpapers yet. Click the heart icon on any wallpaper in the visualizer!
              </p>
            ) : (
              <div className="space-y-2">
                {favoritePatterns.map((p) => (
                  <div
                    key={p._id}
                    className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <div className="flex items-center gap-3">
                      <img src={p.imageUrl} alt={p.name} className="w-8 h-8 rounded-lg object-cover" />
                      <div>
                        <div className="text-xs font-bold text-slate-900">{p.name}</div>
                        <div className="text-[10px] text-slate-500">{p.style}</div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleRemoveFavoritePattern(p)}
                      className="text-slate-400 hover:text-red-500 p-1 cursor-pointer"
                      title="Remove from favourites"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
