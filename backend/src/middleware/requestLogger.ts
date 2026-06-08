import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const startTime = Date.now();
  const requestId = Math.random().toString(36).substring(2, 15);

  res.locals.requestId = requestId;
  res.locals.startTime = startTime;

  const logData = {
    requestId,
    method: req.method,
    url: req.url,
    path: req.path,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('user-agent')
  };

  logger.info('Incoming request', logData);

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const logResponse = {
      ...logData,
      statusCode: res.statusCode,
      durationMs: duration,
      contentLength: res.get('content-length')
    };

    if (res.statusCode >= 500) {
      logger.error('Request completed with server error', logResponse);
    } else if (res.statusCode >= 400) {
      logger.warn('Request completed with client error', logResponse);
    } else {
      logger.info('Request completed', logResponse);
    }
  });

  next();
};
