export interface RecentColor {
  name: string;
  hex: string;
  code?: string;
  rgb?: string;
  category?: string;
  exploredAt?: string;
}

export interface User {
  id?: string;
  _id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  favoriteColors?: string[];
  favoritePatterns?: string[];
  favoritePalettes?: string[];
  savedCollections?: string[];
  recentColors?: RecentColor[];
  projectCount?: number;
  createdAt?: string;
}

export interface Color {
  _id: string;
  code?: string;
  name: string;
  hex: string;
  rgb: string;
  brand?: string;
  manufacturer?: string;
  category: string;
  finishOptions: string[];
  tags?: string[];
  swatchImage?: string;
  createdAt?: string;
}

export interface PaletteSwatch {
  name: string;
  code: string;
  hex: string;
  rgb?: string;
  family: string;
  role?: string;
}

export interface ColorPalette {
  id: string;
  name: string;
  category: string;
  description: string;
  roomImage: string;
  swatches: PaletteSwatch[];
}

export interface ColorCollection {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  roomType: string;
  bannerImage: string;
  swatches: { name: string; code: string; hex: string; rgb: string; family: string }[];
}

export interface Pattern {
  _id: string;
  name: string;
  imageUrl: string;
  category?: string;
  style: string;
  description?: string;
  repeat: string;
  scale: number;
  scalingInfo?: {
    scale: number;
    repeat: string;
  };
  createdAt?: string;
}

export interface AdminStats {
  totalUsers: number;
  totalProjects: number;
  totalColors: number;
  totalPatterns: number;
  kpis: {
    roomImagesUploaded: number;
    designsSaved: number;
    totalUsers: number;
    colorUsage: number;
    patternUsage: number;
  };
  recentlyCreatedProjects: {
    _id: string;
    name: string;
    originalImageUrl: string;
    processedImageUrl?: string;
    wallCount: number;
    userName: string;
    userEmail: string;
    createdAt: string;
  }[];
  mostUsedColors: {
    name: string;
    hex: string;
    category?: string;
    count: number;
    percentage: number;
  }[];
  mostUsedPatterns: {
    name: string;
    imageUrl?: string;
    style?: string;
    count: number;
    percentage: number;
  }[];
}

export interface WallPoint {
  x: number;
  y: number;
}

export interface BrushStroke {
  points: WallPoint[];
  size: number;
  isEraser?: boolean;
}

export interface WallSelection {
  id: string;
  name?: string;
  type?: 'polygon' | 'brush';
  points: WallPoint[];
  brushStrokes?: BrushStroke[];
  colorHex?: string;
  colorName?: string;
  finish?: string;
  patternId?: string;
  patternName?: string;
  patternUrl?: string;
  patternScale?: number;
  opacity?: number;
}

export interface AppliedColor {
  wallId: string;
  colorId?: string;
  colorName: string;
  hex: string;
  finish: string;
}

export interface AppliedPattern {
  wallId: string;
  patternId?: string;
  patternName: string;
  scale: number;
}

export interface ProjectSettings {
  brightness: number;
  contrast: number;
  opacity: number;
  blendMode: 'multiply' | 'soft-light' | 'overlay' | 'source-over';
}

export interface Project {
  _id: string;
  userId: string;
  name: string;
  originalImageUrl: string;
  processedImageUrl?: string;
  wallSelections: WallSelection[];
  appliedColors: AppliedColor[];
  appliedPatterns: AppliedPattern[];
  settings: ProjectSettings;
  createdAt?: string;
  updatedAt?: string;
}
