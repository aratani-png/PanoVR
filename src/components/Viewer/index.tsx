import { useMemo, useCallback } from 'react';
import { PanoramaViewer } from '../PanoramaViewer';
import { NavigationHint } from '../UI/NavigationHint';
import { GridMap } from '../../core/GridMap';
import { useEditorStore } from '../../stores/editorStore';
import { useNavigationStore } from '../../stores/navigationStore';
import { AppMode } from '../../types/editor';
import type { FloorGridMap, GridCellData } from '../../types';

export const Viewer: React.FC = () => {
  const { cells, gridWidth, gridHeight, startPosition, images, setMode } = useEditorStore();
  const { reset } = useNavigationStore();

  // Convert editor cells to FloorGridMap format
  const gridMap = useMemo(() => {
    const cellsData: GridCellData[] = [];

    for (const cell of cells.values()) {
      cellsData.push({
        x: cell.x,
        y: cell.y,
        isAccessible: cell.isWalkable && cell.imageFile !== null,
        panoramaId: cell.imageFile?.name ?? null,
      });
    }

    const floorData: FloorGridMap = {
      floorId: 'floor-1',
      floorName: 'Floor 1',
      width: gridWidth,
      height: gridHeight,
      startPosition: startPosition ?? { x: 0, y: 0 },
      cells: cellsData,
    };

    const map = new GridMap(floorData);

    // Initialize navigation state
    const start = map.getStartPosition();
    reset(start);

    return map;
  }, [cells, gridWidth, gridHeight, startPosition, reset]);

  // Create image URL map
  const imageUrlMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const image of images) {
      map.set(image.name, image.url);
    }
    return map;
  }, [images]);

  const handleBackToEditor = useCallback(() => {
    setMode(AppMode.DEBUG);
  }, [setMode]);

  return (
    <div style={styles.container}>
      <PanoramaViewer
        gridMap={gridMap}
        imageUrlMap={imageUrlMap}
      />
      <NavigationHint />
      <button onClick={handleBackToEditor} style={styles.backButton}>
        ← エディターに戻る
      </button>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    width: '100vw',
    height: '100vh',
    position: 'relative',
    backgroundColor: '#000',
  },
  backButton: {
    position: 'absolute',
    top: 16,
    left: 16,
    padding: '8px 16px',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    color: '#fff',
    border: '1px solid #444',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 13,
    zIndex: 100,
  },
};
