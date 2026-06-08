import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';
import { AppError } from '../utils/AppError';

interface ErrorResponse {
  error: string;
  message: string;
  requestId?: string;
  code?: string;
}

export const notFoundHandler = (req: Request, res: Response, next: NextFunction): void => {
  const error = new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, 'ROUTE_NOT_FOUND');
  next(error);
};

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const requestId = res.locals.requestId;
  let statusCode = 500;
  let message = 'Internal server error';
  let code: string | undefined;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    code = err.code;

    if (!err.isOperational) {
      logger.error('Non-operational error occurred', {
        requestId,
        error: err,
        method: req.method,
        url: req.url
      });
    } else {
      logger.warn('Operational error occurred', {
        requestId,
        error: err,
        statusCode,
        method: req.method,
        url: req.url
      });
    }
  } else if ((err as any).code === 'P2025') {
    statusCode = 404;
    message = 'Record not found';
    code = 'P2025';
    logger.warn('Prisma record not found', {
      requestId,
      error: err,
      method: req.method,
      url: req.url
    });
  } else {
    logger.error('Unhandled error occurred', {
      requestId,
      error: err,
      method: req.method,
      url: req.url
    });
  }

  const response: ErrorResponse = {
    error: message,
    message,
    requestId
  };

  if (code) {
    response.code = code;
  }

  res.status(statusCode).json(response);
};

export const asyncHandler = <T extends (...args: any[]) => Promise<any>>(fn: T) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
