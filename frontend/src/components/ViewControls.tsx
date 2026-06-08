import { useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Video } from 'lucide-react';

export const ViewControls = () => {
  const { camera } = useThree();

  const setView = (view: 'top' | 'front' | 'side' | 'perspective') => {
    const distance = 10;
    switch (view) {
      case 'top':
        camera.position.set(0, distance, 0);
        camera.lookAt(0, 0, 0);
        break;
      case 'front':
        camera.position.set(0, 0, distance);
        camera.lookAt(0, 0, 0);
        break;
      case 'side':
        camera.position.set(distance, 0, 0);
        camera.lookAt(0, 0, 0);
        break;
      case 'perspective':
        camera.position.set(5, 5, 5);
        camera.lookAt(0, 0, 0);
        break;
    }
  };

  return (
    <Html position={[0, 0, 0]} style={{ pointerEvents: 'none' }} as="div" center>
      <div 
        className="fixed bottom-4 left-4 flex flex-col-reverse gap-2 pointer-events-auto bg-gray-800/80 p-2 rounded backdrop-blur-sm border border-gray-700"
        style={{ transform: 'none', left: '1rem', bottom: '1rem', right: 'auto', top: 'auto' }}
      >
        <button 
            onClick={() => setView('perspective')} 
            className="p-1 hover:bg-gray-700 rounded text-gray-300 hover:text-white" 
            title="Perspective"
        >
            <Video size={18} />
        </button>
        <button 
            onClick={() => setView('top')} 
            className="p-1 hover:bg-gray-700 rounded text-gray-300 hover:text-white font-bold text-xs w-7 h-7 flex items-center justify-center" 
            title="Top"
        >
            TOP
        </button>
        <button 
            onClick={() => setView('front')} 
            className="p-1 hover:bg-gray-700 rounded text-gray-300 hover:text-white font-bold text-xs w-7 h-7 flex items-center justify-center" 
            title="Front"
        >
            FRT
        </button>
        <button 
            onClick={() => setView('side')} 
            className="p-1 hover:bg-gray-700 rounded text-gray-300 hover:text-white font-bold text-xs w-7 h-7 flex items-center justify-center" 
            title="Side"
        >
            SDE
        </button>
      </div>
    </Html>
  );
};
