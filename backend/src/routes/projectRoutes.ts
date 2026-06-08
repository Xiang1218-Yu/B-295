import { Router, Request, Response } from 'express';
import prisma from '../config/prisma';
import { asyncHandler } from '../middleware/errorHandler';
import { NotFoundError } from '../utils/AppError';
import { logger } from '../utils/logger';

const router = Router();

router.get('/', asyncHandler(async (req: Request, res: Response) => {
  const projects = await prisma.project.findMany({
    orderBy: { updatedAt: 'desc' }
  });
  res.json(projects);
}));

router.get('/:id', asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const project = await prisma.project.findUnique({
    where: { id }
  });

  if (!project) {
    throw new NotFoundError('Project not found', 'PROJECT_NOT_FOUND');
  }

  res.json(project);
}));

router.post('/', asyncHandler(async (req: Request, res: Response) => {
  const { name, data } = req.body;
  const project = await prisma.project.create({
    data: { name, data: data || { objects: [] } }
  });

  logger.info('Project created', { projectId: project.id, name: project.name });
  res.status(201).json(project);
}));

router.put('/:id', asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { name, data } = req.body;

  const existingProject = await prisma.project.findUnique({
    where: { id }
  });

  if (!existingProject) {
    throw new NotFoundError('Project not found', 'PROJECT_NOT_FOUND');
  }

  const project = await prisma.project.update({
    where: { id },
    data: { name, data }
  });

  logger.info('Project updated', { projectId: project.id });
  res.json(project);
}));

router.delete('/:id', asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  const existingProject = await prisma.project.findUnique({
    where: { id }
  });

  if (!existingProject) {
    throw new NotFoundError('Project not found', 'PROJECT_NOT_FOUND');
  }

  const project = await prisma.project.delete({
    where: { id }
  });

  logger.info('Project deleted', { projectId: id });
  res.json(project);
}));

export default router;
