import { PrismaClient } from '@prisma/client';

/**
 * 全局 Prisma 客户端单例
 */
export const prisma = new PrismaClient();
