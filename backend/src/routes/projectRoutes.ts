import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler';
import { projectController } from '../controllers/projectController';

const router = Router();

router.get('/', asyncHandler(projectController.list));
router.get('/:id', asyncHandler(projectController.get));
router.post('/', asyncHandler(projectController.create));
router.put('/:id', asyncHandler(projectController.update));
router.delete('/:id', asyncHandler(projectController.remove));

export default router;
