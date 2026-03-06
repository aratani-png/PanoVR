import { Canvas } from '@react-three/fiber';
import { CrossfadeManager } from './CrossfadeManager';
import { CameraController } from './CameraController';
import { usePanoramaLoader } from '../../hooks/usePanoramaLoader';
import { useKeyboardControls } from '../../hooks/useKeyboardControls';
import { useNavigationStore } from '../../stores/navigationStore';
import { GridMap } from '../../core/GridMap';

interface PanoramaViewerProps {
  gridMap: GridMap | null;
  basePath?: string;
  imageUrlMap?: Map<string, string>;  // panoramaId -> URL mapping
}

export const PanoramaViewer: React.FC<PanoramaViewerProps> = ({
  gridMap,
  basePath = '/panoramas',
  imageUrlMap,
}) => {
  const { isTransitioning, transitionProgress } = useNavigationStore();
  const { currentTexture, targetTexture, isLoading } = usePanoramaLoader(
    gridMap,
    basePath,
    imageUrlMap
  );

  // Enable keyboard controls
  useKeyboardControls(gridMap);

  if (isLoading && !currentTexture) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#1a1a1a',
        color: '#fff',
      }}>
        読み込み中...
      </div>
    );
  }

  return (
    <Canvas
      camera={{ fov: 75, near: 0.1, far: 1000, position: [0, 0, 0] }}
      gl={{ antialias: true, alpha: false }}
      style={{ width: '100%', height: '100%' }}
    >
      <CrossfadeManager
        currentTexture={currentTexture}
        targetTexture={targetTexture}
        isTransitioning={isTransitioning}
        transitionProgress={transitionProgress}
      />
      <CameraController />
    </Canvas>
  );
};
