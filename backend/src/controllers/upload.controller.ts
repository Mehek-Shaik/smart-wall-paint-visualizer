import { Request, Response, NextFunction } from 'express';
import { uploadService } from '../services/upload.service';

export class UploadController {
  async uploadRoomImage(req: Request, res: Response, next: NextFunction) {
    try {
      const file = req.file;
      const result = await uploadService.processRoomImage(file);
      res.status(201).json({
        success: true,
        message: 'Room image uploaded successfully.',
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }
}

export const uploadController = new UploadController();
