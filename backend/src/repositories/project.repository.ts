import mongoose from 'mongoose';
import { ProjectModel, IProject } from '../models/project.model';

const memoryProjects: Map<string, any> = new Map();

export class ProjectRepository {
  private isMongooseReady(): boolean {
    return mongoose.connection.readyState === 1;
  }

  async findByUserId(userId: string): Promise<IProject[]> {
    if (this.isMongooseReady()) {
      return await (ProjectModel as any).find({ userId }).sort({ updatedAt: -1 }).exec();
    }
    return Array.from(memoryProjects.values())
      .filter(p => p.userId?.toString() === userId.toString())
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }

  async findById(id: string): Promise<IProject | null> {
    if (this.isMongooseReady()) {
      return await (ProjectModel as any).findById(id).populate('userId', 'name email').exec();
    }
    const p = memoryProjects.get(id.toString());
    return p ? { ...p } : null;
  }

  async create(projectData: Partial<IProject>): Promise<IProject> {
    if (this.isMongooseReady()) {
      const project = new ProjectModel(projectData);
      return await project.save();
    }
    const id = new mongoose.Types.ObjectId().toString();
    const now = new Date();
    const created: any = {
      _id: id,
      userId: projectData.userId,
      name: projectData.name || 'New Project',
      originalImageUrl: projectData.originalImageUrl || '',
      processedImageUrl: projectData.processedImageUrl,
      wallSelections: projectData.wallSelections || [],
      appliedColors: projectData.appliedColors || [],
      appliedPatterns: projectData.appliedPatterns || [],
      settings: projectData.settings || {
        brightness: 100,
        contrast: 100,
        opacity: 0.85,
        blendMode: 'multiply',
      },
      createdAt: now,
      updatedAt: now,
    };
    memoryProjects.set(id, created);
    return { ...created };
  }

  async update(id: string, projectData: Partial<IProject>): Promise<IProject | null> {
    if (this.isMongooseReady()) {
      return await (ProjectModel as any).findByIdAndUpdate(id, { $set: projectData }, { new: true }).exec();
    }
    const existing = memoryProjects.get(id.toString());
    if (!existing) return null;
    const updated = {
      ...existing,
      ...projectData,
      updatedAt: new Date(),
    };
    memoryProjects.set(id.toString(), updated);
    return { ...updated };
  }

  async delete(id: string): Promise<boolean> {
    if (this.isMongooseReady()) {
      const res = await (ProjectModel as any).findByIdAndDelete(id).exec();
      return !!res;
    }
    return memoryProjects.delete(id.toString());
  }

  async findAll(): Promise<IProject[]> {
    if (this.isMongooseReady()) {
      return await (ProjectModel as any).find().populate('userId', 'name email').sort({ createdAt: -1 }).exec();
    }
    return Array.from(memoryProjects.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async count(): Promise<number> {
    if (this.isMongooseReady()) {
      return await (ProjectModel as any).countDocuments().exec();
    }
    return memoryProjects.size;
  }
}

export const projectRepository = new ProjectRepository();
