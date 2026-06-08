import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { SceneObject, GeometryType, LightType } from '../types';

export interface AppState {
  objects: SceneObject[];
  selectedId: string | null;
  addObject: (type: GeometryType | 'light', lightType?: import('../types').LightType) => void;
  selectObject: (id: string | null) => void;
  updateObject: (id: string, updates: Partial<SceneObject>) => void;
  setObjects: (objects: SceneObject[]) => void;
  removeObject: (id: string) => void;
  currentProjectId: number | string;
  currentProjectName: string;
  setCurrentProjectId: (id: number | string) => void;
  setCurrentProjectName: (name: string) => void;
  interactionMode: 'object' | 'vertex' | 'edge' | 'face';
  setInteractionMode: (mode: 'object' | 'vertex' | 'edge' | 'face') => void;
}

export const useStore = create<AppState>((set: any) => ({
  objects: [],
  selectedId: null,
  addObject: (type: GeometryType | 'light', lightType?: LightType) =>
    set((state: AppState) => {
      const isLight = type === 'light';
      return {
        objects: [
          ...state.objects,
          {
            id: uuidv4(),
            type: isLight ? 'light' : 'mesh',
            geometry: isLight ? undefined : (type as GeometryType),
            lightType: isLight ? (lightType || 'point') : undefined,
            position: [0, isLight ? 5 : 0, 0],
            rotation: [0, 0, 0],
            scale: [1, 1, 1],
            material: isLight ? undefined : { color: '#ffffff', metalness: 0, roughness: 1 },
            lightProps: isLight ? { intensity: 2, distance: 100, decay: 1 } : undefined,
          },
        ],
      };
    }),
  selectObject: (id: string | null) => set({ selectedId: id }),
  updateObject: (id: string, updates: Partial<SceneObject>) =>
    set((state: AppState) => ({
      objects: state.objects.map((obj) =>
        obj.id === id ? { ...obj, ...updates } : obj
      ),
    })),
  setObjects: (objects: SceneObject[]) => set({ objects }),
  removeObject: (id: string) => set((state: AppState) => ({
    objects: state.objects.filter((obj) => obj.id !== id),
    selectedId: state.selectedId === id ? null : state.selectedId,
  })),
  currentProjectId: 1,
  currentProjectName: 'Demo Project',
  setCurrentProjectId: (id: number | string) => set({ currentProjectId: id }),
  setCurrentProjectName: (name: string) => set({ currentProjectName: name }),
  interactionMode: 'object',
  setInteractionMode: (mode: 'object' | 'vertex' | 'edge' | 'face') => set({ interactionMode: mode }),
}));
