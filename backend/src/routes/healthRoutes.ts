import { Router } from 'express';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

router.get('/', (_req, res) => {
  res.send(
    'Mini Blender Backend is running. Visit <a href="http://localhost:5173">http://localhost:5173</a> to use the app.'
  );
});

export default router;
