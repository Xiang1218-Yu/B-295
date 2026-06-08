export type GeometryType = 'box' | 'sphere' | 'cylinder' | 'plane' | 'custom';
export type LightType = 'point' | 'directional' | 'ambient';

export interface SceneObject {
  id: string;
  type: 'mesh' | 'light';
  geometry?: GeometryType;
  lightType?: LightType;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  material?: {
    color: string;
    metalness?: number;
    roughness?: number;
    map?: string;
  };
  lightProps?: {
    intensity: number;
    distance?: number;
    decay?: number;
  };
}

export interface ProjectData {
  objects: SceneObject[];
}
