import React, { ChangeEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { useStore } from '../store';

export const PropertiesPanel: React.FC = () => {
  const selectedId = useStore((state) => state.selectedId);
  const objects = useStore((state) => state.objects);
  const updateObject = useStore((state) => state.updateObject);
  const removeObject = useStore((state) => state.removeObject);

  const selectedObject = objects.find((o: any) => o.id === selectedId);

  if (!selectedObject) {
    return (
      <div className="text-sm text-gray-500">
        No object selected. Click an object in the scene to edit its properties.
      </div>
    );
  }

  const handleChange = (axis: number, type: 'position' | 'rotation' | 'scale', value: string) => {
    const num = parseFloat(value);
    if (isNaN(num)) return;

    const newArr = [...selectedObject[type]];
    newArr[axis] = num;
    updateObject(selectedObject.id, { [type]: newArr });
  };

  const handleColorChange = (e: ChangeEvent<HTMLInputElement>) => {
    updateObject(selectedObject.id, { material: { ...selectedObject.material, color: e.target.value } });
  };

  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-bold text-gray-300 hidden md:block">Properties</h3>
      
      <div className="flex flex-col gap-2">
        <label className="text-xs text-gray-400">ID</label>
        <input disabled value={selectedObject.id} className="w-full rounded bg-gray-700 px-2 py-1 text-xs text-gray-400" />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs text-gray-400">Color</label>
        <input type="color" value={selectedObject.material?.color || '#ffffff'} onChange={handleColorChange} className="h-8 w-full cursor-pointer rounded bg-gray-700 p-1" />
      </div>

      {selectedObject.type === 'light' ? (
          <>
            <div className="flex flex-col gap-2">
                <label className="text-xs text-gray-400">Intensity ({selectedObject.lightProps?.intensity || 1})</label>
                <input 
                    type="range" min="0" max="50" step="0.1"
                    value={selectedObject.lightProps?.intensity || 1} 
                    onChange={(e) => updateObject(selectedObject.id, { 
                        lightProps: { 
                            intensity: parseFloat(e.target.value),
                            distance: selectedObject.lightProps?.distance || 10,
                            decay: selectedObject.lightProps?.decay || 2
                        } 
                    })}
                    className="w-full"
                />
            </div>
            {selectedObject.lightType === 'point' && (
                <>
                    <div className="flex flex-col gap-2">
                        <label className="text-xs text-gray-400">Distance</label>
                        <input 
                            type="number" 
                            value={selectedObject.lightProps?.distance || 10} 
                            onChange={(e) => updateObject(selectedObject.id, { 
                                lightProps: { 
                                    intensity: selectedObject.lightProps?.intensity || 1,
                                    distance: parseFloat(e.target.value),
                                    decay: selectedObject.lightProps?.decay || 2
                                } 
                            })}
                            className="w-full rounded bg-gray-700 px-2 py-1 text-xs text-white"
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <label className="text-xs text-gray-400">Decay</label>
                        <input 
                            type="number" step="0.1"
                            value={selectedObject.lightProps?.decay || 2} 
                            onChange={(e) => updateObject(selectedObject.id, { 
                                lightProps: { 
                                    intensity: selectedObject.lightProps?.intensity || 1,
                                    distance: selectedObject.lightProps?.distance || 10,
                                    decay: parseFloat(e.target.value) 
                                } 
                            })}
                            className="w-full rounded bg-gray-700 px-2 py-1 text-xs text-white"
                        />
                    </div>
                </>
            )}
          </>
      ) : (
          <>
             <div className="flex flex-col gap-2">
                <label className="text-xs text-gray-400">Metalness ({selectedObject.material?.metalness || 0})</label>
                <input 
                    type="range" min="0" max="1" step="0.01"
                    value={selectedObject.material?.metalness || 0}
                    onChange={(e) => updateObject(selectedObject.id, { 
                        material: { 
                            color: selectedObject.material?.color || '#ffffff',
                            metalness: parseFloat(e.target.value),
                            roughness: selectedObject.material?.roughness !== undefined ? selectedObject.material.roughness : 1
                        } 
                    })}
                    className="w-full"
                />
             </div>
             <div className="flex flex-col gap-2">
                <label className="text-xs text-gray-400">Roughness ({selectedObject.material?.roughness !== undefined ? selectedObject.material.roughness : 1})</label>
                <input 
                    type="range" min="0" max="1" step="0.01"
                    value={selectedObject.material?.roughness !== undefined ? selectedObject.material.roughness : 1}
                    onChange={(e) => updateObject(selectedObject.id, { 
                        material: { 
                            color: selectedObject.material?.color || '#ffffff',
                            metalness: selectedObject.material?.metalness || 0,
                            roughness: parseFloat(e.target.value)
                        } 
                    })}
                    className="w-full"
                />
             </div>
          </>
      )}

      <Vector3Input label="Position" values={selectedObject.position} onChange={(a, v) => handleChange(a, 'position', v)} />
      <Vector3Input label="Rotation" values={selectedObject.rotation} onChange={(a, v) => handleChange(a, 'rotation', v)} />
      <Vector3Input label="Scale" values={selectedObject.scale} onChange={(a, v) => handleChange(a, 'scale', v)} />
      
      <div className="mt-4 border-t border-gray-700 pt-4">
        <button
          onClick={() => removeObject(selectedObject.id)}
          className="flex w-full items-center justify-center gap-2 rounded bg-red-600 px-3 py-2 text-sm font-medium hover:bg-red-500 active:bg-red-700"
        >
          <Trash2 size={16} />
          Delete Object
        </button>
      </div>
    </div>
  );
};

const Vector3Input = ({ label, values, onChange }: { label: string, values: [number, number, number], onChange: (axis: number, val: string) => void }) => (
  <div className="flex flex-col gap-1">
    <label className="text-xs text-gray-400">{label}</label>
    <div className="flex gap-1">
      <input 
        type="number" 
        step="0.1" 
        value={values[0]} 
        onChange={(e) => onChange(0, e.target.value)} 
        className="w-full min-w-0 rounded bg-gray-700 px-2 py-1 text-xs text-white focus:ring-1 focus:ring-blue-500" 
      />
      <input 
        type="number" 
        step="0.1" 
        value={values[1]} 
        onChange={(e) => onChange(1, e.target.value)} 
        className="w-full min-w-0 rounded bg-gray-700 px-2 py-1 text-xs text-white focus:ring-1 focus:ring-blue-500" 
      />
      <input 
        type="number" 
        step="0.1" 
        value={values[2]} 
        onChange={(e) => onChange(2, e.target.value)} 
        className="w-full min-w-0 rounded bg-gray-700 px-2 py-1 text-xs text-white focus:ring-1 focus:ring-blue-500" 
      />
    </div>
  </div>
);
