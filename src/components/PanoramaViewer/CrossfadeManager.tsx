import type * as THREE from 'three';
import { PanoramaSphere } from './PanoramaSphere';

interface CrossfadeManagerProps {
  currentTexture: THREE.Texture | null;
  targetTexture: THREE.Texture | null;
  isTransitioning: boolean;
  transitionProgress: number;
}

export const CrossfadeManager: React.FC<CrossfadeManagerProps> = ({
  currentTexture,
  targetTexture,
  isTransitioning,
  transitionProgress,
}) => {
  const currentOpacity = isTransitioning ? 1 - transitionProgress : 1;
  const targetOpacity = isTransitioning ? transitionProgress : 0;

  return (
    <group>
      {/* Current panorama sphere */}
      <PanoramaSphere
        texture={currentTexture}
        opacity={currentOpacity}
        renderOrder={0}
      />
      {/* Target panorama sphere (for crossfade) */}
      {isTransitioning && targetTexture && (
        <PanoramaSphere
          texture={targetTexture}
          opacity={targetOpacity}
          renderOrder={1}
        />
      )}
    </group>
  );
};
