import express from 'express';
import cors from 'cors';
import { logger } from './utils/logger';
import { requestLogger } from './middleware/requestLogger';
import { notFoundHandler, errorHandler } from './middleware/errorHandler';
import healthRoutes from './routes/healthRoutes';
import projectRoutes from './routes/projectRoutes';
import prisma from './config/prisma';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use(requestLogger);

app.use('/', healthRoutes);
app.use('/projects', projectRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const server = app.listen(PORT, () => {
  logger.info('Server started', { port: PORT, env: process.env.NODE_ENV || 'development' });
});

const shutdown = async (signal: string) => {
  logger.info(`${signal} received, shutting down gracefully`);
  
  server.close(async () => {
    logger.info('HTTP server closed');
    await prisma.$disconnect();
    logger.info('Prisma client disconnected');
    process.exit(0);
  });

  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (reason: Error) => {
  logger.error('Unhandled Rejection', { error: reason });
  shutdown('unhandledRejection');
});
process.on('uncaughtException', (error: Error) => {
  logger.fatal('Uncaught Exception', { error });
  shutdown('uncaughtException');
});

export default app;
