import { Request, Response, NextFunction, RequestHandler } from 'express';

/**
 * 包装 async 控制器，自动把异常转交给统一错误处理中间件
 * 避免每个路由都写 try/catch
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
