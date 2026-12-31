import { Response, NextFunction } from 'express';
import { userService } from '../services/user.service';
import { AuthRequest } from '../middlewares/auth.middleware';

export class UserController {
  async getProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const profile = await userService.getProfile(userId);
      res.status(200).json({
        success: true,
        data: profile,
      });
    } catch (err) {
      next(err);
    }
  }

  async updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { name, email, password } = req.body;
      const updated = await userService.updateProfile(userId, { name, email, password });
      res.status(200).json({
        success: true,
        message: 'Profile updated successfully.',
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  }

  async toggleFavoriteColor(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { id } = req.params;
      const favorites = await userService.toggleFavoriteColor(userId, id);
      res.status(200).json({
        success: true,
        message: 'Favorite colors updated.',
        data: { favoriteColors: favorites },
      });
    } catch (err) {
      next(err);
    }
  }

  async toggleFavoritePattern(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { id } = req.params;
      const favorites = await userService.toggleFavoritePattern(userId, id);
      res.status(200).json({
        success: true,
        message: 'Favorite patterns updated.',
        data: { favoritePatterns: favorites },
      });
    } catch (err) {
      next(err);
    }
  }

  async toggleFavoritePalette(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { id } = req.params;
      const favoritePalettes = await userService.toggleFavoritePalette(userId, id);
      res.status(200).json({
        success: true,
        message: 'Favorite palettes updated.',
        data: { favoritePalettes },
      });
    } catch (err) {
      next(err);
    }
  }

  async toggleSavedCollection(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { id } = req.params;
      const savedCollections = await userService.toggleSavedCollection(userId, id);
      res.status(200).json({
        success: true,
        message: 'Saved collections updated.',
        data: { savedCollections },
      });
    } catch (err) {
      next(err);
    }
  }

  async addRecentColor(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const recentColors = await userService.addRecentColor(userId, req.body || {});
      res.status(200).json({
        success: true,
        data: { recentColors },
      });
    } catch (err) {
      next(err);
    }
  }
}

export const userController = new UserController();
