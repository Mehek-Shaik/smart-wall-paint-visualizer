import { Router } from 'express';
import { uploadController } from '../controllers/upload.controller';
import { uploadMiddleware } from '../middlewares/upload.middleware';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// Protect room upload with auth middleware
router.post(
  '/',
  authMiddleware,
  uploadMiddleware.single('image'),
  (req, res, next) => uploadController.uploadRoomImage(req, res, next)
);

export default router;
