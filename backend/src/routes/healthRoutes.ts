import { Router, Request, Response } from 'express';

const router = Router();

router.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

router.get('/', (req: Request, res: Response) => {
  res.send('Mini Blender Backend is running. Visit <a href="http://localhost:5173">http://localhost:5173</a> to use the app.');
});

export default router;
