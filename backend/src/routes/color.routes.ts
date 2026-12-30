import { Router } from 'express';
import { colorController } from '../controllers/color.controller';

const router = Router();

// Public colour browsing
router.get('/', (req, res, next) => colorController.getAllColors(req, res, next));
router.get('/:id', (req, res, next) => colorController.getColorById(req, res, next));

export default router;
