import { colorRepository } from '../repositories/color.repository';
import { IColor } from '../models/color.model';

const HEX_REGEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function isSafeImageUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/uploads/') || url.startsWith('/patterns/')) return true;
  if (/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(url)) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function hexToRgb(hex: string): string {
  let clean = hex.replace('#', '');
  if (clean.length === 3) {
    clean = clean
      .split('')
      .map((ch) => ch + ch)
      .join('');
  }
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

function sanitizeStringArray(val: unknown, fallback: string[] = []): string[] {
  if (!Array.isArray(val)) return fallback;
  return val
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 20);
}

export class ColorService {
  async getAllColors(query?: { category?: string; search?: string }) {
    return await colorRepository.findAll(query);
  }

  async getColorById(id: string) {
    const color = await colorRepository.findById(id);
    if (!color) {
      throw new Error('Color not found.');
    }
    return color;
  }

  async createColor(data: Partial<IColor>) {
    if (typeof data.name !== 'string' || !data.name.trim()) {
      throw new Error('Color name and hex code are required.');
    }
    if (typeof data.hex !== 'string' || !data.hex.trim()) {
      throw new Error('Color name and hex code are required.');
    }

    const name = data.name.trim();
    const hex = data.hex.trim().toUpperCase();
    if (!HEX_REGEX.test(hex)) {
      throw new Error('Invalid HEX color code. Use #RGB or #RRGGBB format.');
    }

    const existing = await colorRepository.findByName(name);
    if (existing) {
      throw new Error('A color with this name already exists.');
    }

    const swatchImage = typeof data.swatchImage === 'string' ? data.swatchImage.trim() : '';
    if (!isSafeImageUrl(swatchImage)) {
      throw new Error('Invalid swatch image URL.');
    }

    const payload: Partial<IColor> = {
      code: typeof data.code === 'string' ? data.code.trim().toUpperCase() : '',
      name,
      hex,
      rgb: typeof data.rgb === 'string' && data.rgb.trim() ? data.rgb.trim() : hexToRgb(hex),
      brand: typeof data.brand === 'string' && data.brand.trim() ? data.brand.trim() : 'Smart Paint Co.',
      manufacturer:
        typeof data.manufacturer === 'string' && data.manufacturer.trim()
          ? data.manufacturer.trim()
          : 'Smart Color Labs',
      finishOptions: sanitizeStringArray(data.finishOptions, ['Matte', 'Eggshell', 'Satin', 'Semi-Gloss']),
      category: typeof data.category === 'string' && data.category.trim() ? data.category.trim() : 'Neutral',
      tags: sanitizeStringArray(data.tags, []),
      swatchImage,
    };

    return await colorRepository.create(payload);
  }

  async updateColor(id: string, data: Partial<IColor>) {
    const existing = await colorRepository.findById(id);
    if (!existing) {
      throw new Error('Color not found.');
    }

    const updates: Partial<IColor> = {};

    if (data.name !== undefined) {
      if (typeof data.name !== 'string' || !data.name.trim()) {
        throw new Error('Color name must be a non-empty string.');
      }
      const cleanName = data.name.trim();
      if (cleanName.toLowerCase() !== existing.name.toLowerCase()) {
        const dup = await colorRepository.findByName(cleanName);
        if (dup && dup._id.toString() !== id.toString()) {
          throw new Error('A color with this name already exists.');
        }
      }
      updates.name = cleanName;
    }

    if (data.hex !== undefined) {
      if (typeof data.hex !== 'string' || !HEX_REGEX.test(data.hex.trim())) {
        throw new Error('Invalid HEX color code. Use #RGB or #RRGGBB format.');
      }
      updates.hex = data.hex.trim().toUpperCase();
      updates.rgb =
        typeof data.rgb === 'string' && data.rgb.trim() ? data.rgb.trim() : hexToRgb(updates.hex);
    } else if (data.rgb !== undefined && typeof data.rgb === 'string' && data.rgb.trim()) {
      updates.rgb = data.rgb.trim();
    }

    if (data.code !== undefined && typeof data.code === 'string') {
      updates.code = data.code.trim().toUpperCase();
    }
    if (data.brand !== undefined && typeof data.brand === 'string') {
      updates.brand = data.brand.trim() || 'Smart Paint Co.';
    }
    if (data.manufacturer !== undefined && typeof data.manufacturer === 'string') {
      updates.manufacturer = data.manufacturer.trim() || 'Smart Color Labs';
    }
    if (data.category !== undefined && typeof data.category === 'string') {
      updates.category = data.category.trim() || 'Neutral';
    }
    if (data.finishOptions !== undefined) {
      updates.finishOptions = sanitizeStringArray(data.finishOptions, ['Matte', 'Eggshell', 'Satin']);
    }
    if (data.tags !== undefined) {
      updates.tags = sanitizeStringArray(data.tags, []);
    }
    if (data.swatchImage !== undefined) {
      if (typeof data.swatchImage !== 'string' || !isSafeImageUrl(data.swatchImage.trim())) {
        throw new Error('Invalid swatch image URL.');
      }
      updates.swatchImage = data.swatchImage.trim();
    }

    return await colorRepository.update(id, updates);
  }

  async deleteColor(id: string) {
    const existing = await colorRepository.findById(id);
    if (!existing) {
      throw new Error('Color not found.');
    }
    return await colorRepository.delete(id);
  }
}

export const colorService = new ColorService();
