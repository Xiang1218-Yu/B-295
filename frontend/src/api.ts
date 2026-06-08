const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface Project {
  id: number;
  name: string;
  data: any;
  createdAt: string;
  updatedAt: string;
}

export const api = {
  fetchProjects: async (): Promise<Project[]> => {
    const res = await fetch(`${API_URL}/projects`);
    if (!res.ok) throw new Error('Failed to fetch projects');
    return res.json();
  },
  createProject: async (name: string, data: any): Promise<Project> => {
    const res = await fetch(`${API_URL}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, data }),
    });
    if (!res.ok) throw new Error('Failed to create project');
    return res.json();
  },
  updateProject: async (id: number | string, name: string, data: any): Promise<Project> => {
    const res = await fetch(`${API_URL}/projects/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, data }),
    });
    if (!res.ok) throw new Error('Failed to update project');
    return res.json();
  },
  deleteProject: async (id: number | string): Promise<void> => {
    const res = await fetch(`${API_URL}/projects/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete project');
  }
};
