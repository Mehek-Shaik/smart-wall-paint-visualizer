import { Request, Response, NextFunction } from 'express';
import { colorService } from '../services/color.service';

export class ColorController {
  async getAllColors(req: Request, res: Response, next: NextFunction) {
    try {
      const { category, search } = req.query;
      const colors = await colorService.getAllColors({
        category: category as string,
        search: search as string,
      });
      res.status(200).json({
        success: true,
        count: colors.length,
        data: colors,
      });
    } catch (err) {
      next(err);
    }
  }

  async getColorById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const color = await colorService.getColorById(id);
      res.status(200).json({
        success: true,
        data: color,
      });
    } catch (err) {
      next(err);
    }
  }

  async createColor(req: Request, res: Response, next: NextFunction) {
    try {
      const newColor = await colorService.createColor(req.body);
      res.status(201).json({
        success: true,
        message: 'Color created successfully.',
        data: newColor,
      });
    } catch (err) {
      next(err);
    }
  }

  async updateColor(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const updated = await colorService.updateColor(id, req.body);
      res.status(200).json({
        success: true,
        message: 'Color updated successfully.',
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  }

  async deleteColor(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await colorService.deleteColor(id);
      res.status(200).json({
        success: true,
        message: 'Color deleted successfully.',
      });
    } catch (err) {
      next(err);
    }
  }
}

export const colorController = new ColorController();
