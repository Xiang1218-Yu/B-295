import React from 'react';
import { Box, Circle, Database, Square, MousePointerClick, Grid, Menu } from 'lucide-react';
import { useStore, AppState } from '../store';

export const Toolbar: React.FC = () => {
  const addObject = useStore((state: AppState) => state.addObject);
  const interactionMode = useStore((state: AppState) => state.interactionMode);
  const setInteractionMode = useStore((state: AppState) => state.setInteractionMode);

  return (
    <div className="flex gap-4 flex-row md:flex-col">
      <button
        title="Add Cube"
        onClick={() => addObject('box')}
        className="flex h-10 w-10 items-center justify-center rounded bg-gray-700 hover:bg-gray-600 active:bg-blue-600"
      >
        <Box size={20} />
      </button>
      <button
        title="Add Sphere"
        onClick={() => addObject('sphere')}
        className="flex h-10 w-10 items-center justify-center rounded bg-gray-700 hover:bg-gray-600 active:bg-blue-600"
      >
        <Circle size={20} />
      </button>
      <button
        title="Add Cylinder"
        onClick={() => addObject('cylinder')}
        className="flex h-10 w-10 items-center justify-center rounded bg-gray-700 hover:bg-gray-600 active:bg-blue-600"
      >
        <Database size={20} />
      </button>
      <button
        title="Add Plane"
        onClick={() => addObject('plane')}
        className="flex h-10 w-10 items-center justify-center rounded bg-gray-700 hover:bg-gray-600 active:bg-blue-600"
      >
        <Square size={20} />
      </button>
      
      <div className="md:h-px md:w-full w-px h-10 bg-gray-600 my-1"></div>
      
      <button
        title="Add Point Light"
        onClick={() => addObject('light', 'point')}
        className="flex h-10 w-10 items-center justify-center rounded bg-gray-700 hover:bg-gray-600 active:bg-yellow-600 text-yellow-500"
      >
        <div className="w-3 h-3 rounded-full bg-current shadow-[0_0_8px_currentColor]" />
      </button>

      <div className="md:h-px md:w-full w-px h-10 bg-gray-600 my-1"></div>

      {/* Mode Switcher */}
      <div className="flex flex-col gap-2 rounded bg-gray-800 p-1">
        <button
             title="Object Mode"
             onClick={() => setInteractionMode('object')}
             className={`flex h-8 w-8 items-center justify-center rounded ${interactionMode === 'object' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
        >
          <Box size={16} />
        </button>
        
        <div className="h-px w-full bg-gray-600 my-1"></div>
        
        <button
             title="Vertex Mode"
             onClick={() => setInteractionMode('vertex')}
             className={`flex h-8 w-8 items-center justify-center rounded ${interactionMode === 'vertex' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
        >
          <MousePointerClick size={16} />
        </button>
        <button
             title="Edge Mode"
             onClick={() => setInteractionMode('edge')}
             className={`flex h-8 w-8 items-center justify-center rounded ${interactionMode === 'edge' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
        >
          <Menu size={16} className="rotate-90" />
        </button>
        <button
             title="Face Mode"
             onClick={() => setInteractionMode('face')}
             className={`flex h-8 w-8 items-center justify-center rounded ${interactionMode === 'face' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
        >
          <Grid size={16} />
        </button>
      </div>
    </div>
  );
};
