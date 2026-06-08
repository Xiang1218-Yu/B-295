import express from 'express';
import cors from 'cors';
import { requestLogger } from './middleware/logger';
import { errorHandler } from './middleware/errorHandler';
import healthRouter from './routes/health';
import projectsRouter from './routes/projects';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(requestLogger);

  app.use('/', healthRouter);
  app.use('/projects', projectsRouter);

  app.use(errorHandler);

  return app;
}
