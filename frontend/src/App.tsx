import { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, Environment } from '@react-three/drei';
import { Settings, X } from 'lucide-react';
import { useStore } from './store';
import { useToastStore } from './store/toastStore';
import { Viewport } from './components/Viewport';
import { Toolbar } from './components/Toolbar';
import { PropertiesPanel } from './components/PropertiesPanel';
import { ToastContainer } from './components/Toast';
import { ViewControls } from './components/ViewControls';
import { ProjectList } from './components/ProjectList';

function App() {
  const [showProperties, setShowProperties] = useState(false);
  const [showProjects, setShowProjects] = useState(false);
  const addToast = useToastStore((state) => state.addToast);

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-gray-900 text-white">
      <ToastContainer />
      {showProjects && <ProjectList onClose={() => setShowProjects(false)} />}
      
      {/* Header / Menu */}
      <header className="flex items-center justify-between border-b border-gray-700 bg-gray-800 px-4 py-2 shrink-0">
        <div className="flex items-center gap-2">
           <div className="h-6 w-6 rounded bg-gradient-to-br from-blue-500 to-purple-600"></div>
           <div className="text-lg font-bold text-gray-100">Mini Blender web</div>
           <button 
             onClick={() => setShowProjects(true)}
             className="ml-4 text-xs bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded text-gray-300 transition-colors"
           >
             Open Project...
           </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowProperties(!showProperties)}
            className="rounded bg-gray-700 p-1 text-gray-200 hover:bg-gray-600 md:hidden"
            title="Toggle Properties"
          >
            <Settings size={20} />
          </button>
          <button 
            onClick={() => {
                const state = useStore.getState();
                import('./api').then(({ api }) => {
                    api.updateProject(state.currentProjectId, state.currentProjectName, { objects: state.objects })
                       .then(() => addToast(`Project "${state.currentProjectName}" saved!`, 'success'))
                       .catch(() => addToast('Failed to save project', 'error'));
                });
            }}
            className="rounded bg-blue-600 px-3 py-1 text-sm font-medium hover:bg-blue-500 transition-colors"
          >
            Save
          </button>
          <button 
            onClick={() => {
                const state = useStore.getState();
                const blob = new Blob([JSON.stringify({ objects: state.objects }, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'scene.json';
                a.click();
                addToast('JSON exported successfully!', 'success');
            }}
            className="rounded bg-gray-700 px-3 py-1 text-sm font-medium hover:bg-gray-600 transition-colors"
          >
            Export JSON
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative flex flex-1 flex-col overflow-hidden md:flex-row">
        {/* Toolbar */}
        <div className="flex h-12 w-full flex-row items-center border-b border-gray-700 bg-gray-800 p-2 shrink-0 md:h-full md:w-16 md:flex-col md:border-b-0 md:border-r md:pt-4">
          <Toolbar />
        </div>

        {/* 3D Viewport */}
        <div className="relative flex-1 bg-gray-900 min-w-0">
           <Canvas camera={{ position: [5, 5, 5], fov: 50 }} shadows>
             <Suspense fallback={null}>
               <Environment preset="city" />
               <ambientLight intensity={0.5} />
               <pointLight position={[10, 10, 10]} intensity={1} castShadow />
               <Grid infiniteGrid sectionColor="#4f4f4f" cellColor="#303030" fadeDistance={30} />
               <OrbitControls makeDefault />
               <Viewport />
               {!showProjects && <ViewControls />}
             </Suspense>
           </Canvas>
           
           {/* Hint Overlay */}
           <div className="absolute bottom-4 right-16 md:right-4 rounded bg-black/50 p-2 text-xs text-white/70 backdrop-blur-sm pointer-events-none">
             Left Click: Select | Drag: Rotate | Scroll: Zoom
           </div>
        </div>

        {/* Properties Panel (Drawer on mobile, Sidebar on desktop) */}
        <div className={`
            absolute top-0 right-0 bottom-0 z-20 w-80 bg-gray-800 border-l border-gray-700 p-4 transition-transform duration-300 ease-in-out
            ${showProperties ? 'translate-x-0' : 'translate-x-full'}
            md:relative md:translate-x-0 md:block
        `}>
          <div className="flex justify-between items-center mb-4 md:hidden">
            <h3 className="font-bold text-gray-300">Properties</h3>
            <button onClick={() => setShowProperties(false)} className="text-gray-400 hover:text-white">
              <X size={20} />
            </button>
          </div>
          <PropertiesPanel />
        </div>
        
        {/* Mobile Overlay for Drawer */}
        {showProperties && (
          <div 
            className="absolute inset-0 z-10 bg-black/50 md:hidden"
            onClick={() => setShowProperties(false)}
          />
        )}
      </div>
    </div>
  );
}

export default App;
