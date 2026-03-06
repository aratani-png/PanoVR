import { useRef, useEffect } from 'react';
import * as THREE from 'three';

interface PanoramaSphereProps {
  texture: THREE.Texture | null;
  opacity?: number;
  renderOrder?: number;
}

export const PanoramaSphere: React.FC<PanoramaSphereProps> = ({
  texture,
  opacity = 1,
  renderOrder = 0,
}) => {
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);

  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.opacity = opacity;
      materialRef.current.needsUpdate = true;
    }
  }, [opacity]);

  if (!texture) return null;

  return (
    <mesh renderOrder={renderOrder} scale={[-1, 1, 1]}>
      <sphereGeometry args={[500, 60, 40]} />
      <meshBasicMaterial
        ref={materialRef}
        map={texture}
        side={THREE.BackSide}
        transparent={opacity < 1}
        opacity={opacity}
        depthWrite={false}
      />
    </mesh>
  );
};
