import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { NotFoundError } from '../utils/errors';
import { logger } from '../utils/logger';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (req: Request, res: Response, next) => {
  try {
    logger.debug('Fetching all projects');
    const projects = await prisma.project.findMany({
      orderBy: { updatedAt: 'desc' }
    });
    res.json(projects);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req: Request, res: Response, next) => {
  try {
    const id = Number(req.params.id);
    logger.debug('Fetching project', { projectId: id });
    
    const project = await prisma.project.findUnique({
      where: { id }
    });
    
    if (!project) {
      throw new NotFoundError('Project not found');
    }
    
    res.json(project);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req: Request, res: Response, next) => {
  try {
    const { name, data } = req.body;
    logger.debug('Creating project', { projectName: name });
    
    const project = await prisma.project.create({
      data: { name, data: data || { objects: [] } }
    });
    
    res.json(project);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req: Request, res: Response, next) => {
  try {
    const { name, data } = req.body;
    const id = Number(req.params.id);
    logger.debug('Updating project', { projectId: id });
    
    const existingProject = await prisma.project.findUnique({
      where: { id }
    });
    
    if (!existingProject) {
      throw new NotFoundError('Project not found');
    }
    
    const project = await prisma.project.update({
      where: { id },
      data: { name, data }
    });
    
    res.json(project);
  } catch (error: any) {
    if (error.code === 'P2025') {
      next(new NotFoundError('Project not found'));
    } else {
      next(error);
    }
  }
});

router.delete('/:id', async (req: Request, res: Response, next) => {
  try {
    const id = Number(req.params.id);
    logger.debug('Deleting project', { projectId: id });
    
    const existingProject = await prisma.project.findUnique({
      where: { id }
    });
    
    if (!existingProject) {
      throw new NotFoundError('Project not found');
    }
    
    const project = await prisma.project.delete({
      where: { id }
    });
    
    res.json(project);
  } catch (error: any) {
    if (error.code === 'P2025') {
      next(new NotFoundError('Project not found'));
    } else {
      next(error);
    }
  }
});

export default router;
