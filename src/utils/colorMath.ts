export const COLOR_FAMILIES = [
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
] as const;

export type ColorFamily = (typeof COLOR_FAMILIES)[number];

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface ColorHarmony {
  complementary: string[];
  analogous: string[];
  monochromatic: string[];
}

export function isValidHex(hex: string): boolean {
  const cleaned = hex.trim().replace(/^#/, '');
  return /^[0-9A-Fa-f]{6}$/.test(cleaned) || /^[0-9A-Fa-f]{3}$/.test(cleaned);
}

export function normalizeHex(hex: string): string {
  const cleaned = hex.trim().replace(/^#/, '').toUpperCase();
  if (/^[0-9A-F]{3}$/.test(cleaned)) {
    return `#${cleaned[0]}${cleaned[0]}${cleaned[1]}${cleaned[1]}${cleaned[2]}${cleaned[2]}`;
  }
  if (/^[0-9A-F]{6}$/.test(cleaned)) {
    return `#${cleaned}`;
  }
  return '#CBD5E1';
}

export function isValidRgb(r: number, g: number, b: number): boolean {
  return [r, g, b].every((v) => Number.isFinite(v) && v >= 0 && v <= 255);
}

export function hexToRgb(hex: string): RGB {
  const normalized = normalizeHex(hex).slice(1);
  const num = parseInt(normalized, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function formatRgbString(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  return `${r}, ${g}, ${b}`;
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const toHex = (n: number) => clamp(n).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function rgbToHsl(r: number, g: number, b: number): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
        break;
      case gn:
        h = ((bn - rn) / d + 2) / 6;
        break;
      case bn:
        h = ((rn - gn) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToHex(h: number, s: number, l: number): string {
  const hn = ((h % 360) + 360) % 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;

  if (hn < 60) {
    r = c; g = x; b = 0;
  } else if (hn < 120) {
    r = x; g = c; b = 0;
  } else if (hn < 180) {
    r = 0; g = c; b = x;
  } else if (hn < 240) {
    r = 0; g = x; b = c;
  } else if (hn < 300) {
    r = x; g = 0; b = c;
  } else {
    r = c; g = 0; b = x;
  }

  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

/**
 * Relative luminance per WCAG 2.1.
 */
export function getLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const channel = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/**
 * Returns crisp accessible text color (#18181B or #FFFFFF) for a given swatch HEX.
 */
export function getContrastText(hex: string): string {
  return getLuminance(hex) > 0.44 ? '#18181B' : '#FFFFFF';
}

export function getLightness(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHsl(r, g, b).l;
}

/**
 * Generates curated, interior-friendly coordinating paint harmonies
 * (muted saturation slightly for architectural realism).
 */
export function getHarmonies(hex: string): ColorHarmony {
  const normalized = normalizeHex(hex);
  const { r, g, b } = hexToRgb(normalized);
  const { h, s, l } = rgbToHsl(r, g, b);

  // For near-achromatic colors, provide tasteful warm/cool neutral pairings
  if (s < 8) {
    return {
      complementary: [
        hslToHex(212, 22, Math.max(28, Math.min(72, l > 50 ? 40 : 72))),
        hslToHex(28, 20, Math.max(30, Math.min(78, l > 50 ? 48 : 78))),
      ],
      analogous: [
        hslToHex(38, 10, Math.min(94, l + 8)),
        hslToHex(210, 8, Math.max(22, l - 12)),
      ],
      monochromatic: [
        hslToHex(h, s, Math.min(95, l + 22)),
        hslToHex(h, s, Math.min(86, l + 10)),
        hslToHex(h, s, Math.max(18, l - 14)),
        hslToHex(h, s, Math.max(12, l - 28)),
      ],
    };
  }

  const mutedS = Math.min(s, 52);
  const softLight = Math.max(26, Math.min(82, l));

  return {
    complementary: [
      hslToHex(h + 180, Math.max(14, mutedS * 0.72), softLight),
      hslToHex(h + 180, Math.max(10, mutedS * 0.45), Math.min(90, softLight + 16)),
    ],
    analogous: [
      hslToHex(h - 28, Math.max(12, mutedS * 0.85), Math.max(24, Math.min(86, l + 4))),
      hslToHex(h + 28, Math.max(12, mutedS * 0.85), Math.max(24, Math.min(86, l - 4))),
    ],
    monochromatic: [
      hslToHex(h, Math.max(8, s * 0.45), Math.min(94, l + 24)),
      hslToHex(h, Math.max(10, s * 0.7), Math.min(86, l + 12)),
      hslToHex(h, Math.min(s + 4, 68), Math.max(20, l - 14)),
      hslToHex(h, Math.min(s + 6, 72), Math.max(14, l - 28)),
    ],
  };
}

/** Representative swatch hex for each of the 14 color families (used in family browse strips). */
export const FAMILY_SWATCH_PREVIEW: Record<ColorFamily, string> = {
  Whites: '#F8F7F3',
  'Off Whites': '#F2EDE2',
  Grays: '#9AA0A6',
  Blacks: '#2B2D30',
  Beiges: '#D8C9B5',
  Browns: '#8C6D53',
  Reds: '#9E4244',
  Pinks: '#D9AEB2',
  Oranges: '#C97B55',
  Yellows: '#DEC278',
  Greens: '#7B947E',
  Blues: '#5F829E',
  Purples: '#857794',
  Neutrals: '#B8B0A3',
};
