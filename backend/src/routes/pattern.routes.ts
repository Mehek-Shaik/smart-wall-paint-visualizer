import { Router } from 'express';
import { patternController } from '../controllers/pattern.controller';

const router = Router();

// Public pattern browsing
router.get('/', (req, res, next) => patternController.getAllPatterns(req, res, next));
router.get('/:id', (req, res, next) => patternController.getPatternById(req, res, next));

export default router;
