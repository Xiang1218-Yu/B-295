import express, { Application } from 'express';
import cors from 'cors';
import routes from './routes';
import { requestLogger } from './middleware/requestLogger';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

/**
 * 组装 Express 应用：仅负责把中间件、路由、错误出口拼起来
 */
export function createApp(): Application {
  const app = express();

  // 基础中间件
  app.use(cors());
  app.use(express.json());

  // 统一日志中间件
  app.use(requestLogger);

  // 业务路由
  app.use('/', routes);

  // 404 与统一错误处理出口（必须放最后）
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
