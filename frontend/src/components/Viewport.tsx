import React, { useRef } from 'react';
import { TransformControls } from '@react-three/drei';
import { useStore, AppState } from '../store';
import { SceneObject as SceneObjectType } from '../types';
import { GeometryEditor } from './GeometryEditor';
import * as THREE from 'three';

const SceneObject: React.FC<{ data: SceneObjectType }> = ({ data }) => {
  const isSelected = useStore((state: AppState) => state.selectedId === data.id);
  const selectObject = useStore((state: AppState) => state.selectObject);
  const updateObject = useStore((state: AppState) => state.updateObject);
  const interactionMode = useStore((state: AppState) => state.interactionMode);
  const meshRef = useRef<THREE.Mesh>(null);
  
  const { geometry, position, rotation, scale, material, type, lightType, lightProps } = data;

  // For lights, we need a ref to the group to move it
  const groupRef = useRef<THREE.Group>(null);
  
  if (type === 'light') {
       return (
         <>
         <group ref={groupRef} position={position} rotation={rotation} scale={scale}>
           {lightType === 'point' && (
             <pointLight 
                intensity={lightProps?.intensity !== undefined ? lightProps.intensity : 2}
                distance={lightProps?.distance !== undefined ? lightProps.distance : 100}
                decay={lightProps?.decay !== undefined ? lightProps.decay : 1}
                color={material?.color || '#ffffff'}
                castShadow
             />
           )}
           {lightType === 'directional' && (
             <directionalLight
                intensity={lightProps?.intensity !== undefined ? lightProps.intensity : 1}
                color={material?.color || '#ffffff'}
                castShadow
             />
           )}
           
           {/* Visual Helper: Sphere to represent light location */}
           <mesh 
                onClick={(e) => { e.stopPropagation(); selectObject(data.id); }}
                castShadow={false}
                receiveShadow={false}
           >
              <sphereGeometry args={[0.3, 16, 16]} />
              <meshBasicMaterial 
                  color={material?.color || '#ffffff'} 
                  wireframe 
                  transparent 
                  opacity={isSelected ? 0.8 : 0.4} 
              />
              <mesh scale={[0.5, 0.5, 0.5]} castShadow={false} receiveShadow={false}>
                 <sphereGeometry args={[0.3, 16, 16]} />
                 <meshBasicMaterial color={material?.color || '#ffffff'} transparent opacity={0.5} />
              </mesh>
           </mesh>
         </group>
         {isSelected && (
            <TransformControls
                object={groupRef as any}
                mode="translate"
                onMouseUp={() => {
                     if (groupRef.current) {
                         const o = groupRef.current;
                         const round = (n: number) => Math.round(n * 1000) / 1000;
                         updateObject(data.id, {
                             position: [round(o.position.x), round(o.position.y), round(o.position.z)],
                             rotation: [round(o.rotation.x), round(o.rotation.y), round(o.rotation.z)],
                             scale: [round(o.scale.x), round(o.scale.y), round(o.scale.z)]
                         });
                     }
                }}
                onChange={() => {
                     if (groupRef.current) {
                         const o = groupRef.current;
                         const round = (n: number) => Math.round(n * 1000) / 1000;
                         updateObject(data.id, {
                             position: [round(o.position.x), round(o.position.y), round(o.position.z)],
                             rotation: [round(o.rotation.x), round(o.rotation.y), round(o.rotation.z)],
                             scale: [round(o.scale.x), round(o.scale.y), round(o.scale.z)]
                         });
                     }
                }}
            />
         )}
         </>
       );
  }

  let Geo = <boxGeometry />;
  if (geometry === 'sphere') Geo = <sphereGeometry args={[0.6, 32, 32]} />;
  if (geometry === 'cylinder') Geo = <cylinderGeometry args={[0.5, 0.5, 1, 32]} />;
  if (geometry === 'plane') Geo = <planeGeometry args={[2, 2]} />;

  return (
    <>
      {isSelected && interactionMode === 'object' && (
        <TransformControls
            object={meshRef as any}
            mode="translate"
            onMouseUp={() => {
                if (meshRef.current) {
                    const o = meshRef.current;
                    const round = (n: number) => Math.round(n * 1000) / 1000;
                    updateObject(data.id, {
                        position: [round(o.position.x), round(o.position.y), round(o.position.z)],
                        rotation: [round(o.rotation.x), round(o.rotation.y), round(o.rotation.z)],
                        scale: [round(o.scale.x), round(o.scale.y), round(o.scale.z)]
                    });
                }
            }}
            onChange={() => {
                // Live update optional, often skipped for perf
            }}
        />
      )}
      <mesh
        ref={meshRef}
        position={position}
        rotation={rotation}
        scale={scale}
        onClick={(e) => {
            e.stopPropagation();
            selectObject(data.id);
        }}
      >
        {Geo}
        <meshStandardMaterial
          color={material?.color || '#ffffff'}
          metalness={material?.metalness || 0}
          roughness={material?.roughness !== undefined ? material?.roughness : 1}
          emissive={isSelected ? '#444' : '#000'}
        />
        {/* Render Geometry Editor for non-object modes */}
        {isSelected && interactionMode !== 'object' && meshRef.current && (
           <GeometryEditor object={meshRef.current} mode={interactionMode} />
        )}
      </mesh>
    </>
  );
};

export const Viewport: React.FC = () => {
  const objects = useStore((state: AppState) => state.objects);
  const selectObject = useStore((state: AppState) => state.selectObject);

  return (
    <>
      {objects.map((obj) => (
        <SceneObject key={obj.id} data={obj} />
      ))}
      
      {/* Background click to deselect */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[0, -0.01, 0]}
        onClick={() => selectObject(null)}
        visible={false}
      >
        <planeGeometry args={[100, 100]} />
        <meshBasicMaterial />
      </mesh>
      
      <gridHelper args={[20, 20, 0x444444, 0x222222]} />
      <ambientLight intensity={0.4} />
    </>
  );
};
