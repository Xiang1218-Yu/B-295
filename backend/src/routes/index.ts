import { Router } from 'express';
import healthRoutes from './healthRoutes';
import projectRoutes from './projectRoutes';

/**
 * 路由汇总：新增模块在此处挂载
 */
const router = Router();

router.use('/', healthRoutes);
router.use('/projects', projectRoutes);

export default router;
