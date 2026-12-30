import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import colorRoutes from './color.routes';
import patternRoutes from './pattern.routes';
import projectRoutes from './project.routes';
import adminRoutes from './admin.routes';
import uploadRoutes from './upload.routes';

import { getDatabaseStatus } from '../config/database';

const router = Router();

// Health check endpoint
router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    app: 'Smart Wall Paint Visualizer API',
    database: getDatabaseStatus(),
    timestamp: new Date().toISOString(),
  });
});

// Mount modules
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/colors', colorRoutes);
router.use('/patterns', patternRoutes);
router.use('/projects', projectRoutes);
router.use('/admin', adminRoutes);
router.use('/upload', uploadRoutes);

export default router;
