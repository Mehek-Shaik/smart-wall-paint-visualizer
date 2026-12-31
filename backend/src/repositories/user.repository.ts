import mongoose from 'mongoose';
import { UserModel, IUser } from '../models/user.model';

// In-memory store fallback when external MongoDB daemon is not running
const memoryUsers: Map<string, any> = new Map();

export class UserRepository {
  private isMongooseReady(): boolean {
    return mongoose.connection.readyState === 1;
  }

  async findByEmail(email: string): Promise<IUser | null> {
    const cleanEmail = email.toLowerCase().trim();
    if (this.isMongooseReady()) {
      return await (UserModel as any).findOne({ email: cleanEmail }).exec();
    }
    for (const user of memoryUsers.values()) {
      if (user.email === cleanEmail) {
        return { ...user };
      }
    }
    return null;
  }

  async findById(id: string): Promise<IUser | null> {
    if (this.isMongooseReady()) {
      return await (UserModel as any).findById(id).exec();
    }
    const user = memoryUsers.get(id.toString());
    return user ? { ...user } : null;
  }

  async create(userData: Partial<IUser>): Promise<IUser> {
    if (this.isMongooseReady()) {
      const newUser = new UserModel(userData);
      return await newUser.save();
    }
    const id = new mongoose.Types.ObjectId().toString();
    const now = new Date();
    const created: any = {
      _id: id,
      name: userData.name || '',
      email: (userData.email || '').toLowerCase().trim(),
      passwordHash: userData.passwordHash || '',
      role: userData.role || 'USER',
      favoriteColors: userData.favoriteColors || [],
      favoritePatterns: userData.favoritePatterns || [],
      favoritePalettes: userData.favoritePalettes || [],
      savedCollections: userData.savedCollections || [],
      recentColors: userData.recentColors || [],
      createdAt: now,
      updatedAt: now,
    };
    memoryUsers.set(id, created);
    return { ...created };
  }

  async update(id: string, updateData: Partial<IUser>): Promise<IUser | null> {
    if (this.isMongooseReady()) {
      return await (UserModel as any).findByIdAndUpdate(id, { $set: updateData }, { new: true }).exec();
    }
    const user = memoryUsers.get(id.toString());
    if (!user) return null;
    const updated = {
      ...user,
      ...updateData,
      updatedAt: new Date(),
    };
    memoryUsers.set(id.toString(), updated);
    return { ...updated };
  }

  async delete(id: string): Promise<boolean> {
    if (this.isMongooseReady()) {
      const res = await (UserModel as any).findByIdAndDelete(id).exec();
      return !!res;
    }
    return memoryUsers.delete(id.toString());
  }

  async findAll(): Promise<IUser[]> {
    if (this.isMongooseReady()) {
      return await (UserModel as any).find().select('-passwordHash').sort({ createdAt: -1 }).exec();
    }
    return Array.from(memoryUsers.values()).map(u => {
      const copy = { ...u };
      delete copy.passwordHash;
      return copy;
    });
  }

  async count(): Promise<number> {
    if (this.isMongooseReady()) {
      return await (UserModel as any).countDocuments().exec();
    }
    return memoryUsers.size;
  }
}

export const userRepository = new UserRepository();
