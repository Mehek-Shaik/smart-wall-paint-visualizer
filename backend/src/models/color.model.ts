import mongoose, { Document, Schema } from 'mongoose';

export interface IColor extends Document {
  _id: any;
  code?: string;
  name: string;
  hex: string;
  rgb: string;
  brand: string;
  manufacturer: string;
  finishOptions: string[];
  category: string;
  tags: string[];
  swatchImage?: string;
  createdAt: Date;
  updatedAt: Date;
}

export const ColorSchema: Schema = new Schema<IColor>(
  {
    code: { type: String, default: '', trim: true },
    name: { type: String, required: true, trim: true },
    hex: {
      type: String,
      required: true,
      trim: true,
      match: [/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'Invalid HEX color code.'],
    },
    rgb: { type: String, required: true, trim: true },
    brand: { type: String, default: 'Smart Paint Co.', trim: true },
    manufacturer: { type: String, default: 'Smart Color Labs', trim: true },
    finishOptions: [{ type: String, default: ['Matte', 'Eggshell', 'Satin', 'Semi-Gloss'] }],
    category: { type: String, default: 'Neutral', trim: true },
    tags: [{ type: String, default: [] }],
    swatchImage: { type: String, default: '' },
  },
  {
    timestamps: true,
  }
);

ColorSchema.index({ category: 1 });
ColorSchema.index({ name: 1 }, { unique: true });

export const ColorModel: mongoose.Model<IColor> =
  (mongoose.models.Color as mongoose.Model<IColor>) || mongoose.model<IColor>('Color', ColorSchema);
