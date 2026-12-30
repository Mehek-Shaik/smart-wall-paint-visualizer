import mongoose from 'mongoose';
import { PatternModel, IPattern } from '../models/pattern.model';

const memoryPatterns: Map<string, any> = new Map();

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class PatternRepository {
  private isMongooseReady(): boolean {
    return mongoose.connection.readyState === 1;
  }

  async findAll(query: { category?: string; search?: string } = {}): Promise<IPattern[]> {
    const category = typeof query.category === 'string' ? query.category.trim() : '';
    const search = typeof query.search === 'string' ? query.search.trim() : '';

    if (this.isMongooseReady()) {
      const filter: any = {};
      if (category && category !== 'All') {
        filter.category = { $regex: new RegExp(`^${escapeRegex(category)}$`, 'i') };
      }
      if (search) {
        const regex = { $regex: escapeRegex(search), $options: 'i' };
        filter.$or = [
          { name: regex },
          { style: regex },
          { category: regex },
          { description: regex },
        ];
      }
      return await (PatternModel as any).find(filter).sort({ name: 1 }).exec();
    }

    let list = Array.from(memoryPatterns.values());
    if (category && category !== 'All') {
      list = list.filter(p => p.category?.toLowerCase() === category.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        p =>
          p.name.toLowerCase().includes(q) ||
          (p.style && p.style.toLowerCase().includes(q)) ||
          (p.category && p.category.toLowerCase().includes(q)) ||
          (p.description && p.description.toLowerCase().includes(q))
      );
    }
    return list.sort((a, b) => a.name.localeCompare(b.name));
  }

  async findById(id: string): Promise<IPattern | null> {
    if (this.isMongooseReady()) {
      return await (PatternModel as any).findById(id).exec();
    }
    const pattern = memoryPatterns.get(id.toString());
    return pattern ? { ...pattern } : null;
  }

  async findByName(name: string): Promise<IPattern | null> {
    if (typeof name !== 'string' || !name.trim()) return null;
    const cleanName = name.trim();
    if (this.isMongooseReady()) {
      return await (PatternModel as any)
        .findOne({ name: { $regex: new RegExp(`^${escapeRegex(cleanName)}$`, 'i') } })
        .exec();
    }
    for (const p of memoryPatterns.values()) {
      if (p.name.toLowerCase() === cleanName.toLowerCase()) {
        return { ...p };
      }
    }
    return null;
  }

  async create(patternData: Partial<IPattern>): Promise<IPattern> {
    if (this.isMongooseReady()) {
      const pattern = new PatternModel(patternData);
      return await pattern.save();
    }
    const id = new mongoose.Types.ObjectId().toString();
    const now = new Date();
    const created: any = {
      _id: id,
      name: patternData.name || 'Untitled Pattern',
      description: patternData.description || '',
      category: patternData.category || 'Modern',
      style: patternData.style || 'Contemporary',
      imageUrl: patternData.imageUrl || '',
      scalingInfo: patternData.scalingInfo || { scale: 1, repeat: 'repeat' },
      createdAt: now,
      updatedAt: now,
    };
    memoryPatterns.set(id, created);
    return { ...created };
  }

  async update(id: string, patternData: Partial<IPattern>): Promise<IPattern | null> {
    if (this.isMongooseReady()) {
      return await (PatternModel as any).findByIdAndUpdate(id, { $set: patternData }, { new: true }).exec();
    }
    const existing = memoryPatterns.get(id.toString());
    if (!existing) return null;
    const updated = {
      ...existing,
      ...patternData,
      updatedAt: new Date(),
    };
    memoryPatterns.set(id.toString(), updated);
    return { ...updated };
  }

  async delete(id: string): Promise<boolean> {
    if (this.isMongooseReady()) {
      const res = await (PatternModel as any).findByIdAndDelete(id).exec();
      return !!res;
    }
    return memoryPatterns.delete(id.toString());
  }

  async count(): Promise<number> {
    if (this.isMongooseReady()) {
      return await (PatternModel as any).countDocuments().exec();
    }
    return memoryPatterns.size;
  }
}

export const patternRepository = new PatternRepository();
