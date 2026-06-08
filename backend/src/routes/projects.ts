import { Router, Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const projects = await prisma.project.findMany({
      orderBy: { updatedAt: 'desc' },
    });
    res.json(projects);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const project = await prisma.project.findUnique({
      where: { id: Number(req.params.id) },
    });
    if (!project) {
      const err: AppError = new Error('Project not found');
      err.statusCode = 404;
      throw err;
    }
    res.json(project);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, data } = req.body;
    const project = await prisma.project.create({
      data: { name, data: data || { objects: [] } },
    });
    logger.info('project_created', { projectId: project.id, name: project.name });
    res.json(project);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, data } = req.body;
    const id = Number(req.params.id);

    const existingProject = await prisma.project.findUnique({ where: { id } });
    if (!existingProject) {
      const err: AppError = new Error('Project not found');
      err.statusCode = 404;
      throw err;
    }

    const project = await prisma.project.update({
      where: { id },
      data: { name, data },
    });
    logger.info('project_updated', { projectId: project.id });
    res.json(project);
  } catch (error: any) {
    if (error.code === 'P2025') {
      const err: AppError = new Error('Project not found');
      err.statusCode = 404;
      err.code = error.code;
      return next(err);
    }
    next(error);
  }
});

router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);

    const existingProject = await prisma.project.findUnique({ where: { id } });
    if (!existingProject) {
      const err: AppError = new Error('Project not found');
      err.statusCode = 404;
      throw err;
    }

    const project = await prisma.project.delete({ where: { id } });
    logger.info('project_deleted', { projectId: project.id });
    res.json(project);
  } catch (error: any) {
    if (error.code === 'P2025') {
      const err: AppError = new Error('Project not found');
      err.statusCode = 404;
      err.code = error.code;
      return next(err);
    }
    next(error);
  }
});

export default router;
