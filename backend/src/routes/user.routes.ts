import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// Protect all user routes with JWT
router.use(authMiddleware);

router.get('/profile', (req, res, next) => userController.getProfile(req as any, res, next));
router.put('/profile', (req, res, next) => userController.updateProfile(req as any, res, next));
router.post('/favorites/colors/:id', (req, res, next) => userController.toggleFavoriteColor(req as any, res, next));
router.post('/favorites/patterns/:id', (req, res, next) => userController.toggleFavoritePattern(req as any, res, next));
router.post('/favorites/palettes/:id', (req, res, next) => userController.toggleFavoritePalette(req as any, res, next));
router.post('/favorites/collections/:id', (req, res, next) => userController.toggleSavedCollection(req as any, res, next));
router.post('/recent-colors', (req, res, next) => userController.addRecentColor(req as any, res, next));

export default router;
