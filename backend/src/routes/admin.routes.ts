import { Router } from 'express';
import { colorController } from '../controllers/color.controller';
import { patternController } from '../controllers/pattern.controller';
import { adminController } from '../controllers/admin.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';

const router = Router();

// Protect ALL admin routes with both JWT Authentication and ADMIN Role Verification
router.use(authMiddleware);
router.use(adminMiddleware);

// Manage Colours
router.post('/colors', (req, res, next) => colorController.createColor(req, res, next));
router.put('/colors/:id', (req, res, next) => colorController.updateColor(req, res, next));
router.delete('/colors/:id', (req, res, next) => colorController.deleteColor(req, res, next));

// Manage Patterns
router.post('/patterns', (req, res, next) => patternController.createPattern(req, res, next));
router.put('/patterns/:id', (req, res, next) => patternController.updatePattern(req, res, next));
router.delete('/patterns/:id', (req, res, next) => patternController.deletePattern(req, res, next));

// Manage Users
router.get('/users', (req, res, next) => adminController.getUsers(req, res, next));
router.put('/users/:id/role', (req, res, next) => adminController.updateUserRole(req, res, next));
router.delete('/users/:id', (req, res, next) => adminController.deleteUser(req, res, next));

// Manage Projects
router.get('/projects', (req, res, next) => adminController.getProjects(req, res, next));
router.delete('/projects/:id', (req, res, next) => adminController.deleteProject(req, res, next));

// Admin Dashboard Stats
router.get('/stats', (req, res, next) => adminController.getStats(req, res, next));

export default router;
