import { Response, NextFunction } from 'express';
import { projectService } from '../services/project.service';
import { AuthRequest } from '../middlewares/auth.middleware';

export class ProjectController {
  async createProject(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const project = await projectService.createProject(userId, req.body);
      res.status(201).json({
        success: true,
        message: 'Project created successfully.',
        data: project,
      });
    } catch (err) {
      next(err);
    }
  }

  async getProjects(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const projects = await projectService.getProjectsByUser(userId);
      res.status(200).json({
        success: true,
        count: projects.length,
        data: projects,
      });
    } catch (err) {
      next(err);
    }
  }

  async getProjectById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = req.user!.userId;
      const role = req.user!.role;
      const project = await projectService.getProjectById(id, userId, role);
      res.status(200).json({
        success: true,
        data: project,
      });
    } catch (err) {
      next(err);
    }
  }

  async updateProject(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = req.user!.userId;
      const role = req.user!.role;
      const updated = await projectService.updateProject(id, userId, role, req.body);
      res.status(200).json({
        success: true,
        message: 'Project updated successfully.',
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  }

  async deleteProject(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = req.user!.userId;
      const role = req.user!.role;
      await projectService.deleteProject(id, userId, role);
      res.status(200).json({
        success: true,
        message: 'Project deleted successfully.',
      });
    } catch (err) {
      next(err);
    }
  }

  async duplicateProject(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = req.user!.userId;
      const role = req.user!.role;
      const duplicate = await projectService.duplicateProject(id, userId, role);
      res.status(201).json({
        success: true,
        message: 'Project duplicated successfully.',
        data: duplicate,
      });
    } catch (err) {
      next(err);
    }
  }
}

export const projectController = new ProjectController();
