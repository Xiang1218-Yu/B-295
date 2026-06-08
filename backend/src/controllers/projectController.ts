import { Request, Response } from 'express';
import { BadRequestError } from '../lib/errors';
import { projectService } from '../services/projectService';

/**
 * Project 控制器
 * 仅负责参数解析、调用 service、组装 HTTP 响应
 * 错误统一抛出，由 errorHandler 处理
 */
function parseId(raw: string): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new BadRequestError('Invalid project id');
  }
  return id;
}

export const projectController = {
  async list(_req: Request, res: Response) {
    const projects = await projectService.list();
    res.json(projects);
  },

  async get(req: Request, res: Response) {
    const id = parseId(req.params.id);
    const project = await projectService.get(id);
    res.json(project);
  },

  async create(req: Request, res: Response) {
    const { name, data } = req.body ?? {};
    if (typeof name !== 'string' || name.trim().length === 0) {
      throw new BadRequestError('Field "name" is required');
    }
    const project = await projectService.create({ name, data });
    res.status(201).json(project);
  },

  async update(req: Request, res: Response) {
    const id = parseId(req.params.id);
    const { name, data } = req.body ?? {};
    const project = await projectService.update(id, { name, data });
    res.json(project);
  },

  async remove(req: Request, res: Response) {
    const id = parseId(req.params.id);
    const project = await projectService.remove(id);
    res.json(project);
  },
};
