import mongoose, { Document, Schema } from 'mongoose';

export interface IPattern extends Document {
  _id: any;
  name: string;
  description: string;
  category: string;
  style: string;
  imageUrl: string;
  scalingInfo: {
    scale: number;
    repeat: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export const PatternSchema: Schema = new Schema<IPattern>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    category: { type: String, default: 'Modern', trim: true },
    style: { type: String, default: 'Contemporary', trim: true },
    imageUrl: { type: String, required: true },
    scalingInfo: {
      scale: { type: Number, default: 1, min: 0.2, max: 5 },
      repeat: {
        type: String,
        enum: ['repeat', 'repeat-x', 'repeat-y', 'no-repeat'],
        default: 'repeat',
      },
    },
  },
  {
    timestamps: true,
  }
);

PatternSchema.index({ category: 1 });
PatternSchema.index({ name: 1 }, { unique: true });

export const PatternModel: mongoose.Model<IPattern> =
  (mongoose.models.Pattern as mongoose.Model<IPattern>) || mongoose.model<IPattern>('Pattern', PatternSchema);
