import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { NotFoundError } from '../lib/errors';

/**
 * Project 服务层
 * 仅负责数据访问与领域逻辑，不依赖 Express 的 req/res
 */
export const projectService = {
  list() {
    return prisma.project.findMany({ orderBy: { updatedAt: 'desc' } });
  },

  async get(id: number) {
    const project = await prisma.project.findUnique({ where: { id } });
    if (!project) throw new NotFoundError('Project not found');
    return project;
  },

  create(input: { name: string; data?: Prisma.InputJsonValue }) {
    return prisma.project.create({
      data: {
        name: input.name,
        data: input.data ?? { objects: [] },
      },
    });
  },

  async update(id: number, input: { name?: string; data?: Prisma.InputJsonValue }) {
    await this.get(id); // 不存在时直接抛 NotFoundError
    return prisma.project.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.data !== undefined ? { data: input.data } : {}),
      },
    });
  },

  async remove(id: number) {
    await this.get(id);
    return prisma.project.delete({ where: { id } });
  },
};
