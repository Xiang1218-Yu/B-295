import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const startTime = Date.now();
  const { method, url, ip, headers } = req;

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const { statusCode } = res;

    logger.info('HTTP Request', {
      method,
      url,
      statusCode,
      durationMs: duration,
      ip,
      userAgent: headers['user-agent'],
    });
  });

  next();
}
