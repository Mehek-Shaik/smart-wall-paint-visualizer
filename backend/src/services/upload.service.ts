import fs from 'fs';
import path from 'path';
import { storageService } from '../config/storage';

const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/jpg'];
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png'];

function isValidImageSignature(header: Buffer): 'jpeg' | 'png' | null {
  // JPEG magic bytes: FF D8 FF
  if (header.length >= 3 && header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) {
    return 'jpeg';
  }
  // PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
  if (
    header.length >= 8 &&
    header[0] === 0x89 &&
    header[1] === 0x50 &&
    header[2] === 0x4e &&
    header[3] === 0x47 &&
    header[4] === 0x0d &&
    header[5] === 0x0a &&
    header[6] === 0x1a &&
    header[7] === 0x0a
  ) {
    return 'png';
  }
  return null;
}

async function safeUnlink(filePath?: string) {
  if (!filePath) return;
  try {
    if (fs.existsSync(filePath)) {
      await fs.promises.unlink(filePath);
    }
  } catch {
    // Ignore cleanup errors
  }
}

export class UploadService {
  async processRoomImage(file: Express.Multer.File | undefined) {
    if (!file) {
      throw new Error('No image file was provided.');
    }

    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_MIMES.includes(file.mimetype) || !ALLOWED_EXTENSIONS.includes(ext)) {
      await safeUnlink(file.path);
      throw new Error('Invalid file format. Only JPG, JPEG, and PNG images are allowed.');
    }

    const maxSizeBytes = 10 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      await safeUnlink(file.path);
      throw new Error('Image size exceeds maximum limit of 10MB.');
    }

    // Verify file content magic bytes match JPEG or PNG
    let header: Buffer;
    if (file.buffer) {
      header = file.buffer.subarray(0, 12);
    } else if (file.path) {
      const fd = await fs.promises.open(file.path, 'r');
      try {
        header = Buffer.alloc(12);
        await fd.read(header, 0, 12, 0);
      } finally {
        await fd.close();
      }
    } else {
      throw new Error('Invalid uploaded image file.');
    }

    const detectedType = isValidImageSignature(header);
    const expectedType = file.mimetype === 'image/png' ? 'png' : 'jpeg';
    if (!detectedType || detectedType !== expectedType) {
      await safeUnlink(file.path);
      throw new Error('Invalid image file content. Uploaded file is not a valid JPG or PNG image.');
    }

    // Save image via storage abstraction
    const storedUrl = await storageService.saveFile(file);

    return {
      imageUrl: storedUrl,
      originalName: path.basename(file.originalname || 'room-image'),
      size: file.size,
      mimetype: file.mimetype,
    };
  }
}

export const uploadService = new UploadService();
