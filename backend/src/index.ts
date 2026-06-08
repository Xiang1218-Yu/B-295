import { createApp } from './app';
import { logger } from './lib/logger';
import { prisma } from './lib/prisma';

/**
 * 进程入口：仅负责启动 HTTP 服务、注册进程事件
 */
const PORT = Number(process.env.PORT) || 3000;

const app = createApp();

const server = app.listen(PORT, () => {
  logger.info('server.started', { port: PORT });
});

async function shutdown(signal: string) {
  logger.info('server.shutdown', { signal });
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  logger.error('process.unhandledRejection', {
    error: reason instanceof Error ? reason : { message: String(reason) },
  });
});

process.on('uncaughtException', (error) => {
  logger.error('process.uncaughtException', { error });
  process.exit(1);
});
