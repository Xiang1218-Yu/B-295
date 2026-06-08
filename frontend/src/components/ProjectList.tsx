import React, { useEffect, useState } from 'react';
import { api, Project } from '../api';
import { X, FolderOpen, Trash2, Save } from 'lucide-react';
import { useStore, AppState } from '../store';
import { useToastStore } from '../store/toastStore';

export const ProjectList: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const loadProject = useStore((state: AppState) => state.setObjects);
  const currentObjects = useStore((state: AppState) => state.objects);
  const addToast = useToastStore((state) => state.addToast);
  const [newProjectName, setNewProjectName] = useState('');

  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const currentProjectId = useStore((state: AppState) => state.currentProjectId);
  const setCurrentProjectId = useStore((state: AppState) => state.setCurrentProjectId);
  const setCurrentProjectName = useStore((state: AppState) => state.setCurrentProjectName);

  const fetchProjects = () => {
    api.fetchProjects()
      .then(setProjects)
      .catch((err: any) => {
        console.error(err);
        addToast('Failed to load projects', 'error');
      });
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleLoad = (project: Project) => {
    try {
        // Parse scene data
        const data = typeof project.data === 'string' ? JSON.parse(project.data) : project.data;
        if (data && data.objects) {
            loadProject(data.objects);
            setCurrentProjectId(project.id);
            setCurrentProjectName(project.name);
            addToast(`Loaded project: ${project.name}`, 'success');
            onClose();
        } else {
             addToast('Invalid project data', 'error');
        }
    } catch (e) {
        addToast('Failed to parse project data', 'error');
    }
  };
  
  const confirmDelete = (id: number) => {
      api.deleteProject(id)
        .then(() => {
            addToast('Project deleted', 'success');
            setDeleteConfirmId(null);
            fetchProjects();
            
            if (id === Number(currentProjectId)) {
                setCurrentProjectId(1);
                setCurrentProjectName('Demo Project');
                addToast('Active project deleted. Switched to Demo Project.', 'info');
            }
        })
        .catch(() => addToast('Failed to delete project', 'error'));
  };
  
  const handleSaveNew = () => {
      if (!newProjectName) return;
      api.createProject(newProjectName, { objects: currentObjects })
        .then(() => {
            addToast('Project created!', 'success');
            setNewProjectName('');
            fetchProjects();
        })
        .catch(() => addToast('Failed to create project', 'error'));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-gray-800 rounded-lg border border-gray-700 shadow-xl overflow-hidden flex flex-col max-h-[80vh]">
        <div className="flex items-center justify-between p-4 border-b border-gray-700 bg-gray-800">
          <h2 className="text-lg font-bold text-gray-100 flex items-center gap-2">
            <FolderOpen size={20} /> Projects
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="p-4 border-b border-gray-700 bg-gray-800/50">
            <div className="flex gap-2">
                <input 
                    type="text" 
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    placeholder="New Project Name"
                    className="flex-1 bg-gray-900 border border-gray-600 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
                <button 
                    onClick={handleSaveNew}
                    disabled={!newProjectName}
                    className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded text-sm font-medium flex items-center gap-2"
                >
                    <Save size={16} /> Save New
                </button>
            </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {projects.length === 0 ? (
              <div className="text-center p-8 text-gray-500">No projects found.</div>
          ) : (
              projects.map((project) => (
                <div key={project.id} className="flex items-center justify-between p-3 bg-gray-700/50 rounded hover:bg-gray-700 transition-colors group">
                  <span className="font-medium text-gray-200">{project.name}</span>
                  <div className="flex gap-2 transition-opacity">
                    <button 
                        onClick={() => handleLoad(project)}
                        className={`px-3 py-1 bg-green-600/20 text-green-400 hover:bg-green-600/30 rounded text-xs border border-green-600/50 ${deleteConfirmId === project.id ? 'opacity-20 pointer-events-none' : ''}`}
                    >
                        Load
                    </button>
                    
                    {deleteConfirmId === project.id ? (
                        <div className="flex gap-1 animate-in slide-in-from-right-2 fade-in">
                            <button 
                                onClick={() => confirmDelete(project.id)}
                                className="px-2 py-1 bg-red-600 text-white rounded text-xs font-bold hover:bg-red-500"
                            >
                                Confirm
                            </button>
                            <button 
                                onClick={() => setDeleteConfirmId(null)}
                                className="px-2 py-1 bg-gray-600 text-white rounded text-xs hover:bg-gray-500"
                            >
                                Cancel
                            </button>
                        </div>
                    ) : (
                        <button 
                             onClick={() => setDeleteConfirmId(project.id)}
                             disabled={project.id === 1}
                             className={`px-2 py-1 rounded text-xs border transition-opacity ${project.id === 1 ? 'bg-gray-700 text-gray-500 border-gray-700 cursor-not-allowed' : 'bg-red-600/20 text-red-400 hover:bg-red-600/30 border-red-600/50 opacity-0 group-hover:opacity-100'}`}
                             title={project.id === 1 ? "Cannot delete Demo Project" : "Delete"}
                         >
                             <Trash2 size={14} />
                         </button>
                    )}
                  </div>
                </div>
              ))
          )}
        </div>
      </div>
    </div>
  );
};
