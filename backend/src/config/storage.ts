import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const ALLOWED_STORAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png']);

export interface IStorageService {
  saveFile(file: Express.Multer.File): Promise<string>;
  deleteFile(fileUrl: string): Promise<boolean>;
}

export class LocalStorageService implements IStorageService {
  private uploadDir: string;

  constructor() {
    this.uploadDir = path.resolve(process.cwd(), process.env.UPLOAD_DIR || './uploads');
    if (!fs.existsSync(this.uploadDir)) {
      try {
        fs.mkdirSync(this.uploadDir, { recursive: true });
      } catch (err) {
        console.warn('Could not create upload directory on disk:', err);
      }
    }
  }

  private resolveSafePath(fileName: string): string {
    const cleanName = path.basename(fileName);
    const resolved = path.resolve(this.uploadDir, cleanName);
    const allowedPrefix = this.uploadDir.endsWith(path.sep)
      ? this.uploadDir
      : `${this.uploadDir}${path.sep}`;
    if (!resolved.startsWith(allowedPrefix)) {
      throw new Error('Invalid file storage path.');
    }
    return resolved;
  }

  async saveFile(file: Express.Multer.File): Promise<string> {
    // If file already has a filename and is stored on disk
    if (file.filename) {
      const safeName = path.basename(file.filename);
      const ext = path.extname(safeName).toLowerCase();
      if (!ALLOWED_STORAGE_EXTENSIONS.has(ext)) {
        throw new Error('Invalid file format. Only JPG, JPEG, and PNG images are allowed.');
      }
      this.resolveSafePath(safeName);
      return `/uploads/${safeName}`;
    }

    // If file buffer exists (memory storage or custom upload)
    if (file.buffer) {
      const rawExt = path.extname(file.originalname || '').toLowerCase();
      const ext = ALLOWED_STORAGE_EXTENSIONS.has(rawExt)
        ? rawExt
        : file.mimetype === 'image/png'
        ? '.png'
        : '.jpg';
      const uniqueName = `room-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
      const filePath = this.resolveSafePath(uniqueName);
      try {
        await fs.promises.writeFile(filePath, file.buffer);
        return `/uploads/${uniqueName}`;
      } catch (e) {
        // Fallback to Base64 data URL if filesystem write is constrained
        return `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
      }
    }

    throw new Error('Invalid file structure received for storage.');
  }

  async deleteFile(fileUrl: string): Promise<boolean> {
    if (!fileUrl || !fileUrl.startsWith('/uploads/')) return false;
    const relative = fileUrl.slice('/uploads/'.length);
    if (relative.includes('/') || relative.includes('\\') || relative.includes('..')) {
      return false;
    }
    try {
      const filePath = this.resolveSafePath(relative);
      if (fs.existsSync(filePath)) {
        await fs.promises.unlink(filePath);
        return true;
      }
    } catch (err) {
      console.error('Error deleting file:', err);
    }
    return false;
  }
}

// Storage abstraction instance
export const storageService: IStorageService = new LocalStorageService();
