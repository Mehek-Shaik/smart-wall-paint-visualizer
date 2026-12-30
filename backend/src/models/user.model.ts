import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  _id: any;
  name: string;
  email: string;
  passwordHash: string;
  role: 'USER' | 'ADMIN';
  favoriteColors: string[];
  favoritePatterns: string[];
  createdAt: Date;
  updatedAt: Date;
}

export const UserSchema: Schema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['USER', 'ADMIN'], default: 'USER' },
    favoriteColors: [{ type: String, default: [] }],
    favoritePatterns: [{ type: String, default: [] }],
  },
  {
    timestamps: true,
  }
);

UserSchema.index({ role: 1 });

// Ensure passwordHash is not returned in toJSON or toObject
const stripPasswordHash = function (_doc: any, ret: any) {
  delete ret.passwordHash;
  return ret;
};

UserSchema.set('toJSON', { transform: stripPasswordHash });
UserSchema.set('toObject', { transform: stripPasswordHash });

export const UserModel: mongoose.Model<IUser> =
  (mongoose.models.User as mongoose.Model<IUser>) || mongoose.model<IUser>('User', UserSchema);
