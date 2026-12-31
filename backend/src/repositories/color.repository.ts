import mongoose from 'mongoose';
import { ColorModel, IColor } from '../models/color.model';

const memoryColors: Map<string, any> = new Map();

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class ColorRepository {
  private isMongooseReady(): boolean {
    return mongoose.connection.readyState === 1;
  }

  async findAll(query: { category?: string; search?: string } = {}): Promise<IColor[]> {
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
          { code: regex },
          { hex: regex },
          { brand: regex },
          { category: regex },
          { tags: regex },
        ];
      }
      return await (ColorModel as any).find(filter).sort({ name: 1 }).exec();
    }

    let list = Array.from(memoryColors.values());
    if (category && category !== 'All') {
      list = list.filter(c => c.category?.toLowerCase() === category.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        c =>
          c.name.toLowerCase().includes(q) ||
          (c.code && c.code.toLowerCase().includes(q)) ||
          c.hex.toLowerCase().includes(q) ||
          (c.brand && c.brand.toLowerCase().includes(q)) ||
          (c.category && c.category.toLowerCase().includes(q)) ||
          (Array.isArray(c.tags) && c.tags.some((t: string) => t.toLowerCase().includes(q)))
      );
    }
    return list.sort((a, b) => a.name.localeCompare(b.name));
  }

  async find(query: { category?: string; search?: string } = {}): Promise<IColor[]> {
    return this.findAll(query);
  }

  async findById(id: string): Promise<IColor | null> {
    if (this.isMongooseReady()) {
      return await (ColorModel as any).findById(id).exec();
    }
    const color = memoryColors.get(id.toString());
    return color ? { ...color } : null;
  }

  async findByName(name: string): Promise<IColor | null> {
    if (typeof name !== 'string' || !name.trim()) return null;
    const cleanName = name.trim();
    if (this.isMongooseReady()) {
      return await (ColorModel as any)
        .findOne({ name: { $regex: new RegExp(`^${escapeRegex(cleanName)}$`, 'i') } })
        .exec();
    }
    for (const c of memoryColors.values()) {
      if (c.name.toLowerCase() === cleanName.toLowerCase()) {
        return { ...c };
      }
    }
    return null;
  }

  async create(colorData: Partial<IColor>): Promise<IColor> {
    if (this.isMongooseReady()) {
      const color = new ColorModel(colorData);
      return await color.save();
    }
    const id = new mongoose.Types.ObjectId().toString();
    const now = new Date();
    const created: any = {
      _id: id,
      code: colorData.code || '',
      name: colorData.name || 'Untitled Color',
      hex: colorData.hex || '#FFFFFF',
      rgb: colorData.rgb || '255, 255, 255',
      brand: colorData.brand || 'Smart Paint Co.',
      manufacturer: colorData.manufacturer || 'Smart Color Labs',
      finishOptions: colorData.finishOptions || ['Matte', 'Eggshell', 'Satin', 'Semi-Gloss'],
      category: colorData.category || 'Neutral',
      tags: colorData.tags || [],
      swatchImage: colorData.swatchImage || '',
      createdAt: now,
      updatedAt: now,
    };
    memoryColors.set(id, created);
    return { ...created };
  }

  async update(id: string, colorData: Partial<IColor>): Promise<IColor | null> {
    if (this.isMongooseReady()) {
      return await (ColorModel as any).findByIdAndUpdate(id, { $set: colorData }, { new: true }).exec();
    }
    const existing = memoryColors.get(id.toString());
    if (!existing) return null;
    const updated = {
      ...existing,
      ...colorData,
      updatedAt: new Date(),
    };
    memoryColors.set(id.toString(), updated);
    return { ...updated };
  }

  async delete(id: string): Promise<boolean> {
    if (this.isMongooseReady()) {
      const res = await (ColorModel as any).findByIdAndDelete(id).exec();
      return !!res;
    }
    return memoryColors.delete(id.toString());
  }

  async count(): Promise<number> {
    if (this.isMongooseReady()) {
      return await (ColorModel as any).countDocuments().exec();
    }
    return memoryColors.size;
  }
}

export const colorRepository = new ColorRepository();
