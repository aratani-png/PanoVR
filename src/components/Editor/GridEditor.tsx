import { useCallback, useRef, useState } from 'react';
import { useEditorStore } from '../../stores/editorStore';

export const GridEditor: React.FC = () => {
  const {
    gridWidth,
    gridHeight,
    cells,
    setCell,
    clearCell,
    startPosition,
    setStartPosition,
    images,
    selectedImage,
    setSelectedImage,
    backgroundImage,
    backgroundOpacity,
    backgroundScale,
    backgroundOffsetX,
    backgroundOffsetY,
    setBackgroundImage,
    setBackgroundOpacity,
    setBackgroundScale,
    setBackgroundOffset,
  } = useEditorStore();

  const [zoom, setZoom] = useState(1);
  const [dragOver, setDragOver] = useState<{ x: number; y: number } | null>(null);
  const [isDraggingBg, setIsDraggingBg] = useState(false);
  const [dragStartPos, setDragStartPos] = useState({ x: 0, y: 0 });
  const [draggingCell, setDraggingCell] = useState<{ x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const cellSize = 60 * zoom;

  const handleBackgroundUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setBackgroundImage(url);
    }
    e.target.value = '';
  }, [setBackgroundImage]);

  const handleClearBackground = useCallback(() => {
    if (backgroundImage) {
      URL.revokeObjectURL(backgroundImage);
      setBackgroundImage(null);
    }
  }, [backgroundImage, setBackgroundImage]);

  const handleDrop = useCallback(
    (e: React.DragEvent, x: number, y: number) => {
      e.preventDefault();
      setDragOver(null);

      // Check if dragging from another cell
      const cellData = e.dataTransfer.getData('cell');
      if (cellData) {
        try {
          const parsed = JSON.parse(cellData);
          const sourceCell = cells.get(`${parsed.x},${parsed.y}`);
          if (sourceCell?.imageFile) {
            // Move image to new cell
            setCell(x, y, { imageFile: sourceCell.imageFile, isWalkable: true });
            // Clear source cell
            clearCell(parsed.x, parsed.y);
          }
        } catch {
          // Invalid data
        }
        setDraggingCell(null);
        return;
      }

      // Check if dragging from image list
      const imageData = e.dataTransfer.getData('image');
      if (imageData) {
        try {
          const parsed = JSON.parse(imageData);
          const image = images.find((img) => img.name === parsed.name);
          if (image) {
            setCell(x, y, { imageFile: image, isWalkable: true });
          }
        } catch {
          // Invalid data
        }
      }
    },
    [images, cells, setCell, clearCell]
  );

  const handleDragOver = useCallback((e: React.DragEvent, x: number, y: number) => {
    e.preventDefault();
    setDragOver({ x, y });
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragOver(null);
  }, []);

  const handleCellClick = useCallback(
    (x: number, y: number, e: React.MouseEvent) => {
      const cell = cells.get(`${x},${y}`);

      if (e.ctrlKey || e.metaKey) {
        clearCell(x, y);
        return;
      }

      if (selectedImage) {
        setCell(x, y, { imageFile: selectedImage, isWalkable: true });
        setSelectedImage(null);
        return;
      }

      // Toggle walkable only if no image
      if (cell && !cell.imageFile) {
        setCell(x, y, { isWalkable: !cell.isWalkable });
      }
    },
    [cells, selectedImage, setCell, clearCell, setSelectedImage]
  );

  const handleCellDoubleClick = useCallback(
    (x: number, y: number) => {
      const cell = cells.get(`${x},${y}`);
      // Only set start position if cell has an image
      if (cell?.imageFile) {
        setStartPosition(x, y);
      }
    },
    [cells, setStartPosition]
  );

  const handleCellDragStart = useCallback(
    (e: React.DragEvent, x: number, y: number) => {
      const cell = cells.get(`${x},${y}`);
      if (cell?.imageFile) {
        e.dataTransfer.setData('cell', JSON.stringify({ x, y }));
        setDraggingCell({ x, y });
      } else {
        e.preventDefault();
      }
    },
    [cells]
  );

  const handleCellDragEnd = useCallback(() => {
    setDraggingCell(null);
  }, []);

  const handleCellRightClick = useCallback(
    (e: React.MouseEvent, x: number, y: number) => {
      e.preventDefault();
      clearCell(x, y);
    },
    [clearCell]
  );

  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (e.ctrlKey) {
      e.preventDefault();
      setZoom((prev) => Math.max(0.3, Math.min(2, prev - e.deltaY * 0.001)));
    }
  }, []);

  // Background image dragging
  const handleBgMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.altKey && backgroundImage) {
      e.preventDefault();
      setIsDraggingBg(true);
      setDragStartPos({ x: e.clientX - backgroundOffsetX, y: e.clientY - backgroundOffsetY });
    }
  }, [backgroundImage, backgroundOffsetX, backgroundOffsetY]);

  const handleBgMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDraggingBg) {
      setBackgroundOffset(e.clientX - dragStartPos.x, e.clientY - dragStartPos.y);
    }
  }, [isDraggingBg, dragStartPos, setBackgroundOffset]);

  const handleBgMouseUp = useCallback(() => {
    setIsDraggingBg(false);
  }, []);

  const renderCells = () => {
    const cellElements: React.ReactNode[] = [];

    for (let y = 0; y < gridHeight; y++) {
      for (let x = 0; x < gridWidth; x++) {
        const cell = cells.get(`${x},${y}`);
        const isStart = startPosition?.x === x && startPosition?.y === y;
        const isDragTarget = dragOver?.x === x && dragOver?.y === y;

        const isDragging = draggingCell?.x === x && draggingCell?.y === y;

        cellElements.push(
          <div
            key={`${x},${y}`}
            style={{
              ...styles.cell,
              width: cellSize,
              height: cellSize,
              backgroundColor: cell?.imageFile
                ? 'transparent'
                : cell?.isWalkable === false
                ? 'rgba(74, 48, 48, 0.8)'
                : 'rgba(42, 42, 42, 0.5)',
              borderColor: isDragTarget
                ? '#4a9eff'
                : isStart
                ? '#ffeb3b'
                : 'rgba(51, 51, 51, 0.7)',
              borderWidth: isStart ? 3 : 1,
              opacity: isDragging ? 0.5 : 1,
            }}
            onClick={(e) => handleCellClick(x, y, e)}
            onDoubleClick={() => handleCellDoubleClick(x, y)}
            onContextMenu={(e) => handleCellRightClick(e, x, y)}
            onDrop={(e) => handleDrop(e, x, y)}
            onDragOver={(e) => handleDragOver(e, x, y)}
            onDragLeave={handleDragLeave}
            draggable={!!cell?.imageFile}
            onDragStart={(e) => handleCellDragStart(e, x, y)}
            onDragEnd={handleCellDragEnd}
          >
            {cell?.imageFile && (
              <img
                src={cell.imageFile.url}
                alt=""
                style={styles.cellImage}
                draggable={false}
              />
            )}
            {isStart && <div style={styles.startBadge}>S</div>}
            <div style={styles.coords}>
              {x},{y}
            </div>
          </div>
        );
      }
    }

    return cellElements;
  };

  return (
    <div style={styles.container}>
      <div style={styles.toolbar}>
        <span style={styles.toolbarLabel}>ズーム: {Math.round(zoom * 100)}%</span>
        <input
          type="range"
          min="30"
          max="200"
          value={zoom * 100}
          onChange={(e) => setZoom(Number(e.target.value) / 100)}
          style={{ width: 80 }}
        />

        <div style={styles.separator} />

        <span style={styles.toolbarLabel}>間取り図:</span>
        <label style={styles.uploadButton}>
          {backgroundImage ? '変更' : '読込'}
          <input
            type="file"
            accept="image/*"
            onChange={handleBackgroundUpload}
            style={{ display: 'none' }}
          />
        </label>
        {backgroundImage && (
          <>
            <span style={styles.smallLabel}>透明度:</span>
            <input
              type="range"
              min="10"
              max="80"
              value={backgroundOpacity * 100}
              onChange={(e) => setBackgroundOpacity(Number(e.target.value) / 100)}
              style={{ width: 60 }}
            />
            <span style={styles.smallLabel}>サイズ:</span>
            <input
              type="range"
              min="20"
              max="300"
              value={backgroundScale * 100}
              onChange={(e) => setBackgroundScale(Number(e.target.value) / 100)}
              style={{ width: 60 }}
            />
            <button onClick={handleClearBackground} style={styles.clearBgButton}>
              削除
            </button>
          </>
        )}

        <span style={styles.hint}>
          {backgroundImage ? 'Alt+ドラッグで間取り図移動 | ダブルクリック: 開始位置 | ドラッグで画像移動' : 'ダブルクリック: 開始位置 | ドラッグで画像移動'}
        </span>
      </div>
      <div
        ref={containerRef}
        style={styles.gridContainer}
        onWheel={handleWheel}
        onMouseDown={handleBgMouseDown}
        onMouseMove={handleBgMouseMove}
        onMouseUp={handleBgMouseUp}
        onMouseLeave={handleBgMouseUp}
      >
        <div
          style={{
            ...styles.gridWrapper,
            width: gridWidth * cellSize,
            height: gridHeight * cellSize,
            cursor: isDraggingBg ? 'grabbing' : 'default',
          }}
        >
          {/* Background floor plan image */}
          {backgroundImage && (
            <img
              src={backgroundImage}
              alt="間取り図"
              style={{
                position: 'absolute',
                top: backgroundOffsetY,
                left: backgroundOffsetX,
                width: `${100 * backgroundScale}%`,
                height: 'auto',
                opacity: backgroundOpacity,
                pointerEvents: 'none',
                userSelect: 'none',
              }}
              draggable={false}
            />
          )}
          {/* Grid cells */}
          <div
            style={{
              ...styles.grid,
              width: gridWidth * cellSize,
              height: gridHeight * cellSize,
              gridTemplateColumns: `repeat(${gridWidth}, ${cellSize}px)`,
            }}
          >
            {renderCells()}
          </div>
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  toolbar: {
    padding: '8px 12px',
    backgroundColor: '#252525',
    borderBottom: '1px solid #333',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  toolbarLabel: {
    fontSize: 12,
    color: '#aaa',
  },
  smallLabel: {
    fontSize: 11,
    color: '#666',
  },
  separator: {
    width: 1,
    height: 20,
    backgroundColor: '#444',
    margin: '0 4px',
  },
  uploadButton: {
    padding: '4px 10px',
    backgroundColor: '#3a6ea5',
    color: '#fff',
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 11,
  },
  clearBgButton: {
    padding: '4px 8px',
    backgroundColor: '#5a3a3a',
    color: '#ff8888',
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 11,
  },
  hint: {
    fontSize: 11,
    color: '#666',
    marginLeft: 'auto',
  },
  gridContainer: {
    flex: 1,
    overflow: 'auto',
    padding: 20,
    backgroundColor: '#1a1a1a',
  },
  gridWrapper: {
    position: 'relative',
    overflow: 'hidden',
  },
  grid: {
    position: 'relative',
    display: 'grid',
    gap: 0,
    zIndex: 1,
  },
  cell: {
    position: 'relative',
    border: '1px solid rgba(51, 51, 51, 0.7)',
    boxSizing: 'border-box',
    cursor: 'pointer',
    transition: 'border-color 0.15s',
    overflow: 'hidden',
  },
  cellImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  coords: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    fontSize: 8,
    color: '#888',
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: '1px 3px',
    borderRadius: 2,
  },
  startBadge: {
    position: 'absolute',
    top: 2,
    left: 2,
    width: 18,
    height: 18,
    backgroundColor: '#ffeb3b',
    color: '#000',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 10,
    fontWeight: 'bold',
  },
};
