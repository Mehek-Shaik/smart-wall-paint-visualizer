import { projectRepository } from '../repositories/project.repository';
import { IProject } from '../models/project.model';

function isSafeImageUrl(url: unknown): boolean {
  if (typeof url !== 'string' || !url.trim()) return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  );
}

function sanitizeSettings(settings: any) {
  if (!settings || typeof settings !== 'object') {
    return {
      brightness: 100,
      contrast: 100,
      opacity: 70,
      blendMode: 'multiply',
    };
  }
  const allowedBlendModes = ['multiply', 'soft-light', 'overlay', 'source-over'];
  const brightness = Number(settings.brightness);
  const contrast = Number(settings.contrast);
  const opacity = Number(settings.opacity);
  return {
    brightness: Number.isFinite(brightness) ? Math.max(20, Math.min(200, brightness)) : 100,
    contrast: Number.isFinite(contrast) ? Math.max(20, Math.min(200, contrast)) : 100,
    opacity: Number.isFinite(opacity) ? Math.max(0.05, Math.min(100, opacity)) : 70,
    blendMode: allowedBlendModes.includes(settings.blendMode) ? settings.blendMode : 'multiply',
  };
}

function pickProjectFields(data: Partial<IProject>, isCreate: boolean): Partial<IProject> {
  const payload: Partial<IProject> = {};

  if (data.name !== undefined) {
    if (typeof data.name !== 'string' || !data.name.trim()) {
      throw new Error('Project name must be a non-empty string.');
    }
    const cleanName = data.name.trim();
    if (cleanName.length > 120) {
      throw new Error('Project name must be 120 characters or fewer.');
    }
    payload.name = cleanName;
  } else if (isCreate) {
    throw new Error('Project name is required.');
  }

  if (data.originalImageUrl !== undefined) {
    if (!isSafeImageUrl(data.originalImageUrl)) {
      throw new Error('Invalid room image URL. Supported formats: http(s), relative path, or image data URL.');
    }
    payload.originalImageUrl = data.originalImageUrl.trim();
  } else if (isCreate) {
    throw new Error('Room image URL is required to initialize visualization project.');
  }

  if (data.processedImageUrl !== undefined) {
    if (data.processedImageUrl === null || data.processedImageUrl === '') {
      payload.processedImageUrl = undefined;
    } else if (!isSafeImageUrl(data.processedImageUrl)) {
      throw new Error('Invalid processed image URL.');
    } else {
      payload.processedImageUrl = data.processedImageUrl;
    }
  }

  if (data.wallSelections !== undefined) {
    if (!Array.isArray(data.wallSelections)) {
      throw new Error('Invalid wallSelections format.');
    }
    payload.wallSelections = data.wallSelections;
  } else if (isCreate) {
    payload.wallSelections = [];
  }

  if (data.appliedColors !== undefined) {
    if (!Array.isArray(data.appliedColors)) {
      throw new Error('Invalid appliedColors format.');
    }
    payload.appliedColors = data.appliedColors;
  } else if (isCreate) {
    payload.appliedColors = [];
  }

  if (data.appliedPatterns !== undefined) {
    if (!Array.isArray(data.appliedPatterns)) {
      throw new Error('Invalid appliedPatterns format.');
    }
    payload.appliedPatterns = data.appliedPatterns;
  } else if (isCreate) {
    payload.appliedPatterns = [];
  }

  if (data.settings !== undefined) {
    payload.settings = sanitizeSettings(data.settings);
  } else if (isCreate) {
    payload.settings = sanitizeSettings(undefined);
  }

  return payload;
}

export class ProjectService {
  async createProject(userId: string, data: Partial<IProject>) {
    const safeData = pickProjectFields(data || {}, true);

    const newProject = await projectRepository.create({
      ...safeData,
      userId,
    });

    return newProject;
  }

  async getProjectsByUser(userId: string) {
    return await projectRepository.findByUserId(userId);
  }

  async getProjectById(projectId: string, userId: string, userRole: 'USER' | 'ADMIN') {
    const project = await projectRepository.findById(projectId);
    if (!project) {
      throw new Error('Project not found.');
    }

    // Role-based access check: Normal users may only view their own projects
    const ownerId = project.userId?._id ? project.userId._id.toString() : project.userId.toString();
    if (userRole !== 'ADMIN' && ownerId !== userId) {
      throw new Error('Access denied. You do not have permission to view this project.');
    }

    return project;
  }

  async updateProject(projectId: string, userId: string, userRole: 'USER' | 'ADMIN', data: Partial<IProject>) {
    const existing = await projectRepository.findById(projectId);
    if (!existing) {
      throw new Error('Project not found.');
    }

    const ownerId = existing.userId?._id ? existing.userId._id.toString() : existing.userId.toString();
    if (userRole !== 'ADMIN' && ownerId !== userId) {
      throw new Error('Access denied. You do not have permission to modify this project.');
    }

    const safeData = pickProjectFields(data || {}, false);
    if (Object.keys(safeData).length === 0) {
      throw new Error('Invalid update payload: no valid fields provided.');
    }

    return await projectRepository.update(projectId, safeData);
  }

  async deleteProject(projectId: string, userId: string, userRole: 'USER' | 'ADMIN') {
    const existing = await projectRepository.findById(projectId);
    if (!existing) {
      throw new Error('Project not found.');
    }

    const ownerId = existing.userId?._id ? existing.userId._id.toString() : existing.userId.toString();
    if (userRole !== 'ADMIN' && ownerId !== userId) {
      throw new Error('Access denied. You do not have permission to delete this project.');
    }

    return await projectRepository.delete(projectId);
  }

  async duplicateProject(projectId: string, userId: string, userRole: 'USER' | 'ADMIN') {
    const existing = await this.getProjectById(projectId, userId, userRole);
    const newProject = await projectRepository.create({
      name: `${existing.name} (Copy)`,
      originalImageUrl: existing.originalImageUrl,
      processedImageUrl: existing.processedImageUrl,
      wallSelections: JSON.parse(JSON.stringify(existing.wallSelections || [])),
      appliedColors: JSON.parse(JSON.stringify(existing.appliedColors || [])),
      appliedPatterns: JSON.parse(JSON.stringify(existing.appliedPatterns || [])),
      settings: sanitizeSettings(existing.settings),
      userId,
    });
    return newProject;
  }

  async getAllProjects() {
    return await projectRepository.findAll();
  }

  async getAdminStats() {
    const totalProjects = await projectRepository.count();
    return {
      totalProjects,
    };
  }
}

export const projectService = new ProjectService();
