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
      favoriteColors: updated.favoriteColors,
      favoritePatterns: updated.favoritePatterns,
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
