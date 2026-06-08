import { Request, Response, NextFunction } from 'express';
import { AppError, NotFoundError } from '../lib/errors';
import { logger } from '../lib/logger';

/**
 * 404 处理：所有未匹配路由都会落到这里
 */
export function notFoundHandler(req: Request, _res: Response, next: NextFunction) {
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`));
}

/**
 * 统一错误处理出口
 * 所有路由/控制器抛出的错误最终都在此处理，避免散落各处的 try/catch + res.status(500) 噪音
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  let statusCode = 500;
  let code = 'INTERNAL_ERROR';
  let message = 'Internal server error';

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    code = err.code;
    message = err.message;
  } else if (isPrismaNotFound(err)) {
    statusCode = 404;
    code = 'NOT_FOUND';
    message = 'Resource not found';
  } else if (err instanceof Error) {
    message = err.message || message;
  }

  logger.error('request.error', {
    requestId: req.requestId,
    method: req.method,
    url: req.originalUrl,
    statusCode,
    code,
    error: err instanceof Error ? err : { message: String(err) },
  });

  res.status(statusCode).json({
    error: {
      code,
      message,
      requestId: req.requestId,
    },
  });
}

function isPrismaNotFound(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: string }).code === 'P2025'
  );
}
