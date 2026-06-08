import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} [${req.method}] ${req.url}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/', (req, res) => {
  res.send('Mini Blender Backend is running. Visit <a href="http://localhost:5173">http://localhost:5173</a> to use the app.');
});

// Projects API
app.get('/projects', async (req, res) => {
  try {
    const projects = await prisma.project.findMany({
      orderBy: { updatedAt: 'desc' }
    });
    res.json(projects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

app.get('/projects/:id', async (req, res) => {
  try {
    const project = await prisma.project.findUnique({
      where: { id: Number(req.params.id) }
    });
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json(project);
  } catch (error) {
     console.error('Error fetching project:', error);
    res.status(500).json({ error: 'Failed to fetch project' });
  }
});

app.post('/projects', async (req, res) => {
  try {
    const { name, data } = req.body;
    const project = await prisma.project.create({
      data: { name, data: data || { objects: [] } }
    });
    res.json(project);
  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({ error: 'Failed to create project' });
  }
});

app.put('/projects/:id', async (req, res) => {
  try {
    const { name, data } = req.body;
    const id = Number(req.params.id);
    
    // Check if project exists first
    const existingProject = await prisma.project.findUnique({
      where: { id }
    });
    
    if (!existingProject) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    const project = await prisma.project.update({
      where: { id },
      data: { name, data }
    });
    res.json(project);
  } catch (error: any) {
    console.error('Error updating project:', error);
    // Handle Prisma record not found error
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.status(500).json({ error: 'Failed to update project' });
  }
});

app.delete('/projects/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    
    // Check if project exists first
    const existingProject = await prisma.project.findUnique({
      where: { id }
    });
    
    if (!existingProject) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    const project = await prisma.project.delete({
      where: { id }
    });
    res.json(project);
  } catch (error: any) {
    console.error('Error deleting project:', error);
    // Handle Prisma record not found error
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
