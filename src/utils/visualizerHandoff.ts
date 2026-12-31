import { ColorPalette, RecentColor } from '../types';

const PENDING_COLOR_KEY = 'swpv_pending_color';
const PENDING_PALETTE_KEY = 'swpv_pending_palette';
const RECENT_COLORS_KEY = 'swpv_recent_colors';

export interface PendingColor {
  id?: string;
  name: string;
  hex: string;
  rgb?: string;
  code?: string;
  family?: string;
}

function readJson<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export const visualizerHandoff = {
  setPendingColor(color: PendingColor): void {
    try {
      sessionStorage.setItem(PENDING_COLOR_KEY, JSON.stringify(color));
    } catch {
      // Ignore storage quota errors
    }
  },
  getPendingColor(): PendingColor | null {
    return readJson<PendingColor>(PENDING_COLOR_KEY);
  },
  clearPendingColor(): void {
    try {
      sessionStorage.removeItem(PENDING_COLOR_KEY);
    } catch {
      // Ignore
    }
  },

  setPendingPalette(palette: ColorPalette): void {
    try {
      sessionStorage.setItem(PENDING_PALETTE_KEY, JSON.stringify(palette));
    } catch {
      // Ignore
    }
  },
  getPendingPalette(): ColorPalette | null {
    return readJson<ColorPalette>(PENDING_PALETTE_KEY);
  },
  clearPendingPalette(): void {
    try {
      sessionStorage.removeItem(PENDING_PALETTE_KEY);
    } catch {
      // Ignore
    }
  },

  getLocalRecentColors(): RecentColor[] {
    try {
      const raw = localStorage.getItem(RECENT_COLORS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },
  pushLocalRecentColor(entry: Omit<RecentColor, 'exploredAt'>): RecentColor[] {
    const current = this.getLocalRecentColors();
    const normalizedHex = entry.hex.toUpperCase();
    const filtered = current.filter((c) => c.hex.toUpperCase() !== normalizedHex);
    const updated: RecentColor[] = [
      { ...entry, hex: normalizedHex, exploredAt: new Date().toISOString() },
      ...filtered,
    ].slice(0, 12);
    try {
      localStorage.setItem(RECENT_COLORS_KEY, JSON.stringify(updated));
    } catch {
      // Ignore
    }
    return updated;
  },
};
