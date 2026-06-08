import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { TransformControls } from '@react-three/drei';
import * as THREE from 'three';

interface GeometryEditorProps {
  object: THREE.Mesh;
  mode: 'vertex' | 'edge' | 'face';
}

export const GeometryEditor: React.FC<GeometryEditorProps> = ({ object, mode }) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null); // Index into our generated handles
  const dummyRef = useRef(new THREE.Object3D());
  const { invalidate } = useThree();

  // 1. Analyze Geometry to generate interactive handles
  const { handles, updateMap } = useMemo(() => {
    const handlesList: THREE.Vector3[] = [];
    const map: Record<number, number[]> = {}; // Handle Index -> Array of Vertex Indices to move

    if (!object?.geometry) return { handles: [], updateMap: {} };

    const posAttr = object.geometry.getAttribute('position');
    const indexAttr = object.geometry.index;
    const vertexCount = posAttr.count;
    
    // Helper to get Vec3 from attribute
    const getPos = (i: number) => new THREE.Vector3().fromBufferAttribute(posAttr, i);

    if (mode === 'vertex') {
        for (let i = 0; i < vertexCount; i++) {
            handlesList.push(getPos(i));
            map[i] = [i];
        }
    } 
    else if (mode === 'edge') {
        if (!indexAttr) return { handles: [], updateMap: {} }; // Point cloud support later?
        
        // Find unique edges
        const edgeSet = new Set<string>();
        
        for (let i = 0; i < indexAttr.count; i += 3) {
            const a = indexAttr.getX(i);
            const b = indexAttr.getX(i+1);
            const c = indexAttr.getX(i+2);
            
            const edges = [[a,b], [b,c], [c,a]];
            edges.forEach(([v1, v2]) => {
                const key = v1 < v2 ? `${v1}_${v2}` : `${v2}_${v1}`;
                if (!edgeSet.has(key)) {
                    edgeSet.add(key);
                    const p1 = getPos(v1);
                    const p2 = getPos(v2);
                    const mid = p1.add(p2).multiplyScalar(0.5);
                    
                    const handleIdx = handlesList.length;
                    handlesList.push(mid);
                    map[handleIdx] = [v1, v2];
                }
            });
        }
    } 
    else if (mode === 'face') {
        if (!indexAttr) return { handles: [], updateMap: {} };
        
        for (let i = 0; i < indexAttr.count; i += 3) {
            const a = indexAttr.getX(i);
            const b = indexAttr.getX(i+1);
            const c = indexAttr.getX(i+2);
            
            const p1 = getPos(a);
            const p2 = getPos(b);
            const p3 = getPos(c);
            
            // Centroid
            const center = p1.add(p2).add(p3).divideScalar(3);
            
            const handleIdx = handlesList.length;
            handlesList.push(center);
            map[handleIdx] = [a, b, c];
        }
    }

    return { handles: handlesList, updateMap: map };
  }, [object, object.geometry, mode]);

  // Sync Dummy with Selected Handle
  useEffect(() => {
    if (selectedIndex !== null && handles[selectedIndex]) {
        dummyRef.current.position.copy(handles[selectedIndex]);
        dummyRef.current.updateMatrix();
    }
  }, [selectedIndex, handles]);



  
  // Use a ref to track last position for delta calculation
  const lastPosRef = useRef(new THREE.Vector3());

  const onDragStart = () => {
      lastPosRef.current.copy(dummyRef.current.position);
  };

  const onDrag = () => {
      if (selectedIndex === null) return;
      
      const currentPos = dummyRef.current.position;
      const delta = new THREE.Vector3().subVectors(currentPos, lastPosRef.current);
      
      const posAttribute = object.geometry.getAttribute('position');
      const targetIndices = updateMap[selectedIndex];
      
      targetIndices.forEach(idx => {
          const v = new THREE.Vector3().fromBufferAttribute(posAttribute, idx);
          v.add(delta);
          posAttribute.setXYZ(idx, v.x, v.y, v.z);
      });
      
      posAttribute.needsUpdate = true;
      object.geometry.computeBoundingSphere();
      
      // Update our tracker
      lastPosRef.current.copy(currentPos);
      
      invalidate();
  };
  
  // Clean up selection when mode changes
  useEffect(() => {
      setSelectedIndex(null);
  }, [mode]);

  return (
    <>
      {/* Handles */}
      {handles.map((v, i) => (
        <mesh
          key={i}
          position={v}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedIndex(i);
          }}
          scale={selectedIndex === i ? 1.5 : 1}
        >
          <sphereGeometry args={[mode === 'vertex' ? 0.08 : 0.05, 8, 8]} />
          <meshBasicMaterial 
            color={selectedIndex === i ? 'orange' : (mode === 'vertex' ? 'cyan' : mode === 'edge' ? 'yellow' : 'lime')} 
            depthTest={false}
            transparent
            opacity={0.8}
          />
        </mesh>
      ))}

      {/* Gizmo */}
      {selectedIndex !== null && (
        <>
            <primitive object={dummyRef.current} />
            <TransformControls
                object={dummyRef.current}
                mode="translate"
                size={0.5}
                onMouseDown={onDragStart}
                onChange={onDrag}
            />
        </>
      )}
    </>
  );
};
