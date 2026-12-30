import mongoose, { Document, Schema } from 'mongoose';

export interface IBrushStroke {
  points: { x: number; y: number }[];
  size: number;
  isEraser?: boolean;
}

export interface IWallSelection {
  id: string;
  name: string;
  type?: 'polygon' | 'brush';
  points: { x: number; y: number }[];
  brushStrokes?: IBrushStroke[];
  colorHex?: string;
  colorName?: string;
  finish?: string;
  patternId?: string;
  patternName?: string;
  patternUrl?: string;
  patternScale?: number;
  opacity?: number;
}

export interface IAppliedColor {
  wallId: string;
  colorId?: string;
  colorName: string;
  hex: string;
  finish: string;
}

export interface IAppliedPattern {
  wallId: string;
  patternId: string;
  patternName: string;
  scale?: number;
}

export interface IProjectSettings {
  brightness: number;
  contrast: number;
  opacity: number;
  blendMode: string;
}

export interface IProject extends Document {
  _id: any;
  userId: any;
  name: string;
  originalImageUrl: string;
  processedImageUrl?: string;
  wallSelections: IWallSelection[];
  appliedColors: IAppliedColor[];
  appliedPatterns: IAppliedPattern[];
  settings: IProjectSettings;
  createdAt: Date;
  updatedAt: Date;
}

export const ProjectSchema: Schema = new Schema<IProject>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    originalImageUrl: { type: String, required: true },
    processedImageUrl: { type: String },
    wallSelections: { type: [Schema.Types.Mixed as any], default: [] },
    appliedColors: { type: [Schema.Types.Mixed as any], default: [] },
    appliedPatterns: { type: [Schema.Types.Mixed as any], default: [] },
    settings: {
      brightness: { type: Number, default: 100 },
      contrast: { type: Number, default: 100 },
      opacity: { type: Number, default: 0.85 },
      blendMode: { type: String, default: 'multiply' },
    },
  },
  {
    timestamps: true,
  }
);

ProjectSchema.index({ userId: 1, updatedAt: -1 });
ProjectSchema.index({ createdAt: -1 });

export const ProjectModel: mongoose.Model<IProject> =
  (mongoose.models.Project as mongoose.Model<IProject>) ||
  mongoose.model<IProject>('Project', ProjectSchema);
