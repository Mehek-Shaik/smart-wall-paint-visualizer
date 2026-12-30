import { Router } from 'express';
import { projectController } from '../controllers/project.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// Protect all project routes with JWT
router.use(authMiddleware);

router.post('/', (req, res, next) => projectController.createProject(req as any, res, next));
router.get('/', (req, res, next) => projectController.getProjects(req as any, res, next));
router.get('/:id', (req, res, next) => projectController.getProjectById(req as any, res, next));
router.put('/:id', (req, res, next) => projectController.updateProject(req as any, res, next));
router.delete('/:id', (req, res, next) => projectController.deleteProject(req as any, res, next));
router.post('/:id/duplicate', (req, res, next) => projectController.duplicateProject(req as any, res, next));

export default router;
