import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { userService } from '../services/user.service';
import { projectService } from '../services/project.service';
import { colorService } from '../services/color.service';
import { patternService } from '../services/pattern.service';

export class AdminController {
  private buildSafeUserMap(users: any[]) {
    const map = new Map<string, { _id: string; name: string; email: string }>();
    users.forEach((u) => {
      const idStr = (u._id || '').toString();
      if (idStr) {
        map.set(idStr, {
          _id: idStr,
          name: u.name || 'Registered Designer',
          email: u.email || '',
        });
      }
    });
    return map;
  }

  private enrichProjectOwner(project: any, userMap: Map<string, { _id: string; name: string; email: string }>) {
    const obj: any = typeof project.toObject === 'function' ? project.toObject() : { ...project };
    if (obj.userId && typeof obj.userId === 'object' && obj.userId.name) {
      obj.userId = {
        _id: (obj.userId._id || '').toString(),
        name: obj.userId.name,
        email: obj.userId.email || '',
      };
    } else if (obj.userId) {
      const uid = obj.userId.toString();
      const matched = userMap.get(uid);
      if (matched) {
        obj.userId = matched;
      }
    }
    return obj;
  }

  async getUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const users = await userService.getAllUsers();
      const projects = await projectService.getAllProjects();

      // Calculate project count per user
      const projectCountMap = new Map<string, number>();
      projects.forEach((p) => {
        const uid = p.userId?._id ? p.userId._id.toString() : p.userId ? p.userId.toString() : '';
        if (uid) {
          projectCountMap.set(uid, (projectCountMap.get(uid) || 0) + 1);
        }
      });

      const sanitizedUsers = users.map((u) => {
        const idStr = (u._id || '').toString();
        const userObj: any = typeof (u as any).toObject === 'function' ? (u as any).toObject() : { ...u };
        delete userObj.passwordHash;
        userObj.projectCount = projectCountMap.get(idStr) || 0;
        return userObj;
      });

      res.status(200).json({
        success: true,
        count: sanitizedUsers.length,
        data: sanitizedUsers,
      });
    } catch (err) {
      next(err);
    }
  }

  async updateUserRole(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { role } = req.body || {};
      const updated = await userService.updateUserRole(id, role, req.user?.userId);
      res.status(200).json({
        success: true,
        message: 'User role updated.',
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  }

  async deleteUser(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await userService.deleteUser(id, req.user?.userId);
      res.status(200).json({
        success: true,
        message: 'User deleted successfully.',
      });
    } catch (err) {
      next(err);
    }
  }

  async getProjects(req: Request, res: Response, next: NextFunction) {
    try {
      const [users, projects] = await Promise.all([
        userService.getAllUsers(),
        projectService.getAllProjects(),
      ]);
      const userMap = this.buildSafeUserMap(users);
      const enrichedProjects = projects.map((p) => this.enrichProjectOwner(p, userMap));

      res.status(200).json({
        success: true,
        count: enrichedProjects.length,
        data: enrichedProjects,
      });
    } catch (err) {
      next(err);
    }
  }

  async deleteProject(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      // Admin bypasses ownership check
      await projectService.deleteProject(id, 'admin', 'ADMIN');
      res.status(200).json({
        success: true,
        message: 'Project removed by admin.',
      });
    } catch (err) {
      next(err);
    }
  }

  async getStats(req: Request, res: Response, next: NextFunction) {
    try {
      const [users, projects, colors, patterns] = await Promise.all([
        userService.getAllUsers(),
        projectService.getAllProjects(),
        colorService.getAllColors(),
        patternService.getAllPatterns(),
      ]);

      const userMap = this.buildSafeUserMap(users);

      // Lookup maps so ID-based and name-based favorites both resolve cleanly
      const colorIdToKey = new Map<string, string>();
      const colorUsageMap = new Map<
        string,
        { name: string; hex: string; category?: string; count: number; favoriteCount: number }
      >();
      colors.forEach((c) => {
        const key = c.name.toLowerCase();
        colorUsageMap.set(key, {
          name: c.name,
          hex: c.hex,
          category: c.category,
          count: 0,
          favoriteCount: 0,
        });
        if (c._id) colorIdToKey.set(c._id.toString(), key);
      });

      // 1. Calculate color usage (deduplicate per wallId so appliedColors + wallSelections don't double-count)
      let totalColorApplications = 0;
      projects.forEach((p) => {
        const countedWalls = new Set<string>();
        if (Array.isArray(p.appliedColors)) {
          p.appliedColors.forEach((ac) => {
            if (ac.colorName) {
              if (ac.wallId) countedWalls.add(ac.wallId);
              totalColorApplications++;
              const key = ac.colorName.toLowerCase();
              const existing = colorUsageMap.get(key) || {
                name: ac.colorName,
                hex: ac.hex || '#333333',
                count: 0,
                favoriteCount: 0,
              };
              existing.count++;
              colorUsageMap.set(key, existing);
            }
          });
        }
        if (Array.isArray(p.wallSelections)) {
          p.wallSelections.forEach((w) => {
            if (w.colorName && (!w.id || !countedWalls.has(w.id))) {
              totalColorApplications++;
              const key = w.colorName.toLowerCase();
              const existing = colorUsageMap.get(key) || {
                name: w.colorName,
                hex: w.colorHex || '#333333',
                count: 0,
                favoriteCount: 0,
              };
              existing.count++;
              colorUsageMap.set(key, existing);
            }
          });
        }
      });

      // Factor in user favorites (supports both _id and name entries)
      let totalColorScore = totalColorApplications;
      users.forEach((u) => {
        if (Array.isArray(u.favoriteColors)) {
          u.favoriteColors.forEach((fav) => {
            if (typeof fav !== 'string') return;
            const resolvedKey = colorIdToKey.get(fav) || fav.toLowerCase();
            const existing = colorUsageMap.get(resolvedKey);
            if (existing) {
              existing.favoriteCount += 1;
              existing.count += 1;
              totalColorScore += 1;
            }
          });
        }
      });

      const mostUsedColors = Array.from(colorUsageMap.values())
        .sort((a, b) => b.count - a.count)
        .slice(0, 6)
        .map((c) => ({
          name: c.name,
          hex: c.hex,
          category: c.category,
          count: c.count,
          favoriteCount: c.favoriteCount,
          percentage: totalColorScore > 0 ? Math.min(100, Math.round((c.count / totalColorScore) * 100)) : 0,
        }));

      // 2. Calculate pattern usage (deduplicate per wallId so appliedPatterns + wallSelections don't double-count)
      const patternIdToKey = new Map<string, string>();
      const patternUsageMap = new Map<
        string,
        { name: string; imageUrl?: string; style?: string; count: number; favoriteCount: number }
      >();
      patterns.forEach((pt) => {
        const key = pt.name.toLowerCase();
        patternUsageMap.set(key, {
          name: pt.name,
          imageUrl: pt.imageUrl,
          style: pt.style,
          count: 0,
          favoriteCount: 0,
        });
        if (pt._id) patternIdToKey.set(pt._id.toString(), key);
      });

      let totalPatternApplications = 0;
      projects.forEach((p) => {
        const countedWalls = new Set<string>();
        if (Array.isArray(p.appliedPatterns)) {
          p.appliedPatterns.forEach((ap) => {
            if (ap.patternName) {
              if (ap.wallId) countedWalls.add(ap.wallId);
              totalPatternApplications++;
              const key = ap.patternName.toLowerCase();
              const existing = patternUsageMap.get(key) || {
                name: ap.patternName,
                count: 0,
                favoriteCount: 0,
              };
              existing.count++;
              patternUsageMap.set(key, existing);
            }
          });
        }
        if (Array.isArray(p.wallSelections)) {
          p.wallSelections.forEach((w) => {
            if (w.patternName && (!w.id || !countedWalls.has(w.id))) {
              totalPatternApplications++;
              const key = w.patternName.toLowerCase();
              const existing = patternUsageMap.get(key) || {
                name: w.patternName,
                count: 0,
                favoriteCount: 0,
              };
              existing.count++;
              patternUsageMap.set(key, existing);
            }
          });
        }
      });

      let totalPatternScore = totalPatternApplications;
      users.forEach((u) => {
        if (Array.isArray(u.favoritePatterns)) {
          u.favoritePatterns.forEach((fav) => {
            if (typeof fav !== 'string') return;
            const resolvedKey = patternIdToKey.get(fav) || fav.toLowerCase();
            const existing = patternUsageMap.get(resolvedKey);
            if (existing) {
              existing.favoriteCount += 1;
              existing.count += 1;
              totalPatternScore += 1;
            }
          });
        }
      });

      const mostUsedPatterns = Array.from(patternUsageMap.values())
        .sort((a, b) => b.count - a.count)
        .slice(0, 6)
        .map((pt) => ({
          name: pt.name,
          imageUrl: pt.imageUrl,
          style: pt.style,
          count: pt.count,
          favoriteCount: pt.favoriteCount,
          percentage: totalPatternScore > 0 ? Math.min(100, Math.round((pt.count / totalPatternScore) * 100)) : 0,
        }));

      // 3. Recently created projects (sorted newest first, enriched with owner details)
      const sortedProjects = [...projects].sort((a, b) => {
        const da = new Date(a.createdAt || 0).getTime();
        const db = new Date(b.createdAt || 0).getTime();
        return db - da;
      });

      const recentlyCreatedProjects = sortedProjects.slice(0, 6).map((p) => {
        const enriched = this.enrichProjectOwner(p, userMap);
        const u = enriched.userId as any;
        return {
          _id: enriched._id,
          name: enriched.name,
          originalImageUrl: enriched.originalImageUrl,
          processedImageUrl: enriched.processedImageUrl,
          wallCount: enriched.wallSelections?.length || 0,
          appliedColors: enriched.appliedColors || [],
          appliedPatterns: enriched.appliedPatterns || [],
          userName: typeof u === 'object' && u?.name ? u.name : 'Registered Designer',
          userEmail: typeof u === 'object' && u?.email ? u.email : '',
          createdAt: enriched.createdAt,
        };
      });

      // 4. Basic KPIs
      const kpis = {
        roomImagesUploaded: projects.filter((p) => !!p.originalImageUrl).length,
        designsSaved: projects.filter(
          (p) => (p.wallSelections && p.wallSelections.length > 0) || !!p.processedImageUrl
        ).length,
        totalUsers: users.length,
        colorUsage: totalColorApplications,
        patternUsage: totalPatternApplications,
      };

      res.status(200).json({
        success: true,
        data: {
          totalUsers: users.length,
          totalProjects: projects.length,
          totalColors: colors.length,
          totalPatterns: patterns.length,
          recentlyCreatedProjects,
          mostUsedColors,
          mostUsedPatterns,
          kpis,
        },
      });
    } catch (err) {
      next(err);
    }
  }
}

export const adminController = new AdminController();
