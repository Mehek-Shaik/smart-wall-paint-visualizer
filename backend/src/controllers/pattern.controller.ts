import { Request, Response, NextFunction } from 'express';
import { patternService } from '../services/pattern.service';

export class PatternController {
  async getAllPatterns(req: Request, res: Response, next: NextFunction) {
    try {
      const { category, search } = req.query;
      const patterns = await patternService.getAllPatterns({
        category: category as string,
        search: search as string,
      });
      res.status(200).json({
        success: true,
        count: patterns.length,
        data: patterns,
      });
    } catch (err) {
      next(err);
    }
  }

  async getPatternById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const pattern = await patternService.getPatternById(id);
      res.status(200).json({
        success: true,
        data: pattern,
      });
    } catch (err) {
      next(err);
    }
  }

  async createPattern(req: Request, res: Response, next: NextFunction) {
    try {
      const newPattern = await patternService.createPattern(req.body);
      res.status(201).json({
        success: true,
        message: 'Pattern created successfully.',
        data: newPattern,
      });
    } catch (err) {
      next(err);
    }
  }

  async updatePattern(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const updated = await patternService.updatePattern(id, req.body);
      res.status(200).json({
        success: true,
        message: 'Pattern updated successfully.',
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  }

  async deletePattern(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await patternService.deletePattern(id);
      res.status(200).json({
        success: true,
        message: 'Pattern deleted successfully.',
      });
    } catch (err) {
      next(err);
    }
  }
}

export const patternController = new PatternController();
