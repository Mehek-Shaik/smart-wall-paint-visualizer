import { patternRepository } from '../repositories/pattern.repository';
import { IPattern } from '../models/pattern.model';

const ALLOWED_REPEATS = ['repeat', 'repeat-x', 'repeat-y', 'no-repeat'];

function isSafeImageUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/uploads/') || url.startsWith('/patterns/')) return true;
  if (/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(url)) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function normalizeScalingInfo(rawScale: unknown, rawRepeat: unknown, fallback = { scale: 1, repeat: 'repeat' }) {
  const numScale = typeof rawScale === 'number' ? rawScale : Number(rawScale);
  const scale = Number.isFinite(numScale) ? Math.min(5, Math.max(0.2, numScale)) : fallback.scale;
  const repeat =
    typeof rawRepeat === 'string' && ALLOWED_REPEATS.includes(rawRepeat) ? rawRepeat : fallback.repeat;
  return { scale, repeat };
}

export class PatternService {
  async getAllPatterns(query?: { category?: string; search?: string }) {
    return await patternRepository.findAll(query);
  }

  async getPatternById(id: string) {
    const pattern = await patternRepository.findById(id);
    if (!pattern) {
      throw new Error('Pattern not found.');
    }
    return pattern;
  }

  async createPattern(data: Partial<IPattern> & { scale?: number; repeat?: string }) {
    if (typeof data.name !== 'string' || !data.name.trim()) {
      throw new Error('Pattern name is required.');
    }

    const name = data.name.trim();
    const existing = await patternRepository.findByName(name);
    if (existing) {
      throw new Error('A pattern with this name already exists.');
    }

    const rawUrl = typeof data.imageUrl === 'string' && data.imageUrl.trim()
      ? data.imageUrl.trim()
      : '/patterns/geometric.png';
    if (!isSafeImageUrl(rawUrl)) {
      throw new Error('Invalid pattern image URL.');
    }

    const scalingInfo = normalizeScalingInfo(
      data.scalingInfo?.scale ?? data.scale,
      data.scalingInfo?.repeat ?? data.repeat
    );

    const payload: Partial<IPattern> = {
      name,
      description: typeof data.description === 'string' ? data.description.trim() : '',
      category: typeof data.category === 'string' && data.category.trim() ? data.category.trim() : 'Modern',
      style: typeof data.style === 'string' && data.style.trim() ? data.style.trim() : 'Contemporary',
      imageUrl: rawUrl,
      scalingInfo,
    };

    return await patternRepository.create(payload);
  }

  async updatePattern(id: string, data: Partial<IPattern> & { scale?: number; repeat?: string }) {
    const existing = await patternRepository.findById(id);
    if (!existing) {
      throw new Error('Pattern not found.');
    }

    const updates: Partial<IPattern> = {};

    if (data.name !== undefined) {
      if (typeof data.name !== 'string' || !data.name.trim()) {
        throw new Error('Pattern name must be a non-empty string.');
      }
      const cleanName = data.name.trim();
      if (cleanName.toLowerCase() !== existing.name.toLowerCase()) {
        const dup = await patternRepository.findByName(cleanName);
        if (dup && dup._id.toString() !== id.toString()) {
          throw new Error('A pattern with this name already exists.');
        }
      }
      updates.name = cleanName;
    }

    if (data.description !== undefined && typeof data.description === 'string') {
      updates.description = data.description.trim();
    }
    if (data.category !== undefined && typeof data.category === 'string') {
      updates.category = data.category.trim() || 'Modern';
    }
    if (data.style !== undefined && typeof data.style === 'string') {
      updates.style = data.style.trim() || 'Contemporary';
    }
    if (data.imageUrl !== undefined) {
      if (typeof data.imageUrl !== 'string' || !isSafeImageUrl(data.imageUrl.trim())) {
        throw new Error('Invalid pattern image URL.');
      }
      updates.imageUrl = data.imageUrl.trim();
    }
    if (data.scalingInfo !== undefined || data.scale !== undefined || data.repeat !== undefined) {
      updates.scalingInfo = normalizeScalingInfo(
        data.scalingInfo?.scale ?? data.scale,
        data.scalingInfo?.repeat ?? data.repeat,
        existing.scalingInfo || { scale: 1, repeat: 'repeat' }
      );
    }

    return await patternRepository.update(id, updates);
  }

  async deletePattern(id: string) {
    const existing = await patternRepository.findById(id);
    if (!existing) {
      throw new Error('Pattern not found.');
    }
    return await patternRepository.delete(id);
  }
}

export const patternService = new PatternService();
