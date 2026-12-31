import bcrypt from 'bcryptjs';
import { userRepository } from '../repositories/user.repository';

export class UserService {
  async getProfile(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error('User profile not found.');
    }
    return {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      favoriteColors: user.favoriteColors || [],
      favoritePatterns: user.favoritePatterns || [],
      favoritePalettes: user.favoritePalettes || [],
      savedCollections: user.savedCollections || [],
      recentColors: user.recentColors || [],
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async updateProfile(userId: string, data: { name?: string; email?: string; password?: string }) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found.');
    }

    const updates: any = {};
    if (data.name) updates.name = data.name.trim();

    if (data.email && data.email.toLowerCase() !== user.email.toLowerCase()) {
      const existing = await userRepository.findByEmail(data.email);
      if (existing && existing._id.toString() !== userId) {
        throw new Error('Email is already in use by another account.');
      }
      updates.email = data.email.toLowerCase().trim();
    }

    if (data.password) {
      if (data.password.length < 6) {
        throw new Error('New password must be at least 6 characters.');
      }
      const salt = await bcrypt.genSalt(10);
      updates.passwordHash = await bcrypt.hash(data.password, salt);
    }

    const updated = await userRepository.update(userId, updates);
    if (!updated) {
      throw new Error('Failed to update profile.');
    }

    return {
      _id: updated._id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      favoriteColors: updated.favoriteColors || [],
      favoritePatterns: updated.favoritePatterns || [],
      favoritePalettes: updated.favoritePalettes || [],
      savedCollections: updated.savedCollections || [],
      recentColors: updated.recentColors || [],
      updatedAt: updated.updatedAt,
    };
  }

  async toggleFavoriteColor(userId: string, colorId: string) {
    if (typeof colorId !== 'string' || !colorId.trim()) {
      throw new Error('Invalid color identifier.');
    }
    const cleanId = colorId.trim();
    const user = await userRepository.findById(userId);
    if (!user) throw new Error('User not found.');

    const favorites = [...(user.favoriteColors || [])];
    const index = favorites.indexOf(cleanId);

    if (index > -1) {
      favorites.splice(index, 1);
    } else {
      favorites.push(cleanId);
    }

    const updated = await userRepository.update(userId, { favoriteColors: favorites });
    return updated?.favoriteColors || [];
  }

  async toggleFavoritePattern(userId: string, patternId: string) {
    if (typeof patternId !== 'string' || !patternId.trim()) {
      throw new Error('Invalid pattern identifier.');
    }
    const cleanId = patternId.trim();
    const user = await userRepository.findById(userId);
    if (!user) throw new Error('User not found.');

    const favorites = [...(user.favoritePatterns || [])];
    const index = favorites.indexOf(cleanId);

    if (index > -1) {
      favorites.splice(index, 1);
    } else {
      favorites.push(cleanId);
    }

    const updated = await userRepository.update(userId, { favoritePatterns: favorites });
    return updated?.favoritePatterns || [];
  }

  async toggleFavoritePalette(userId: string, paletteId: string) {
    if (typeof paletteId !== 'string' || !paletteId.trim()) {
      throw new Error('Invalid palette identifier.');
    }
    const cleanId = paletteId.trim().slice(0, 80);
    const user = await userRepository.findById(userId);
    if (!user) throw new Error('User not found.');

    const palettes = [...(user.favoritePalettes || [])];
    const index = palettes.indexOf(cleanId);
    if (index > -1) {
      palettes.splice(index, 1);
    } else {
      palettes.push(cleanId);
    }
    const updated = await userRepository.update(userId, { favoritePalettes: palettes });
    return updated?.favoritePalettes || [];
  }

  async toggleSavedCollection(userId: string, collectionId: string) {
    if (typeof collectionId !== 'string' || !collectionId.trim()) {
      throw new Error('Invalid collection identifier.');
    }
    const cleanId = collectionId.trim().slice(0, 80);
    const user = await userRepository.findById(userId);
    if (!user) throw new Error('User not found.');

    const collections = [...(user.savedCollections || [])];
    const index = collections.indexOf(cleanId);
    if (index > -1) {
      collections.splice(index, 1);
    } else {
      collections.push(cleanId);
    }
    const updated = await userRepository.update(userId, { savedCollections: collections });
    return updated?.savedCollections || [];
  }

  async addRecentColor(
    userId: string,
    payload: { name?: unknown; hex?: unknown; code?: unknown; rgb?: unknown; category?: unknown }
  ) {
    if (typeof payload.hex !== 'string' || !/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(payload.hex.trim())) {
      throw new Error('Invalid HEX color code.');
    }
    if (typeof payload.name !== 'string' || !payload.name.trim()) {
      throw new Error('Color name is required.');
    }
    const user = await userRepository.findById(userId);
    if (!user) throw new Error('User not found.');

    const cleanHex = payload.hex.trim().toUpperCase();
    const entry = {
      name: payload.name.trim().slice(0, 80),
      hex: cleanHex,
      code: typeof payload.code === 'string' ? payload.code.trim().slice(0, 32) : '',
      rgb: typeof payload.rgb === 'string' ? payload.rgb.trim().slice(0, 32) : '',
      category: typeof payload.category === 'string' ? payload.category.trim().slice(0, 40) : '',
      exploredAt: new Date(),
    };

    const existing = Array.isArray(user.recentColors) ? user.recentColors : [];
    const filtered = existing.filter((c: any) => (c?.hex || '').toUpperCase() !== cleanHex);
    const nextRecent = [entry, ...filtered].slice(0, 12);
    const updated = await userRepository.update(userId, { recentColors: nextRecent });
    return updated?.recentColors || [];
  }

  async getAllUsers() {
    return await userRepository.findAll();
  }

  async updateUserRole(userId: string, role: unknown, requestingAdminId?: string) {
    if (role !== 'USER' && role !== 'ADMIN') {
      throw new Error('Invalid role. Role must be USER or ADMIN.');
    }
    if (requestingAdminId && userId.toString() === requestingAdminId.toString() && role !== 'ADMIN') {
      throw new Error('Cannot demote or delete your own administrator account.');
    }
    const user = await userRepository.findById(userId);
    if (!user) throw new Error('User not found.');
    const updated = await userRepository.update(userId, { role });
    if (!updated) throw new Error('User not found.');
    const safeUser: any =
      typeof (updated as any).toObject === 'function' ? (updated as any).toObject() : { ...updated };
    delete safeUser.passwordHash;
    return safeUser;
  }

  async deleteUser(userId: string, requestingAdminId?: string) {
    if (requestingAdminId && userId.toString() === requestingAdminId.toString()) {
      throw new Error('Cannot demote or delete your own administrator account.');
    }
    const user = await userRepository.findById(userId);
    if (!user) throw new Error('User not found.');
    return await userRepository.delete(userId);
  }
}

export const userService = new UserService();
