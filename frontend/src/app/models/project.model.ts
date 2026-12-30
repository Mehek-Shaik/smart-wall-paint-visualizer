export interface WallSelection {
  id: string;
  name: string;
  points: { x: number; y: number }[];
  colorHex?: string;
  finish?: string;
  patternId?: string;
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
  patternId: string;
  patternName: string;
  scale?: number;
}

export interface ProjectSettings {
  brightness: number;
  contrast: number;
  opacity: number;
  blendMode: string;
}

export interface Project {
  _id: string;
  userId: any;
  name: string;
  originalImageUrl: string;
  wallSelections: WallSelection[];
  appliedColors: AppliedColor[];
  appliedPatterns: AppliedPattern[];
  settings: ProjectSettings;
  createdAt?: string;
  updatedAt?: string;
}
