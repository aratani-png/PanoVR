import { useCallback } from 'react';
import { useEditorStore } from '../../stores/editorStore';
import type { ImageFile } from '../../types/editor';

export const ImageList: React.FC = () => {
  const { images, selectedImage, setSelectedImage, cells } = useEditorStore();

  // Check if image is already placed on grid
  const isImagePlaced = useCallback(
    (image: ImageFile) => {
      for (const cell of cells.values()) {
        if (cell.imageFile?.name === image.name) {
          return true;
        }
      }
      return false;
    },
    [cells]
  );

  const handleDragStart = useCallback(
    (e: React.DragEvent, image: ImageFile) => {
      e.dataTransfer.setData('image', JSON.stringify({ name: image.name, url: image.url }));
      setSelectedImage(image);
    },
    [setSelectedImage]
  );

  if (images.length === 0) {
    return (
      <div style={styles.empty}>
        画像がありません
        <br />
        フォルダを選択して画像を追加してください
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {images.map((image) => {
        const placed = isImagePlaced(image);
        const isSelected = selectedImage?.name === image.name;

        return (
          <div
            key={image.name}
            style={{
              ...styles.item,
              ...(isSelected ? styles.selected : {}),
              ...(placed ? styles.placed : {}),
            }}
            draggable
            onDragStart={(e) => handleDragStart(e, image)}
            onClick={() => setSelectedImage(isSelected ? null : image)}
          >
            <img
              src={image.url}
              alt={image.name}
              style={styles.thumbnail}
              draggable={false}
            />
            <div style={styles.name} title={image.name}>
              {image.name}
            </div>
            {placed && <div style={styles.badge}>配置済</div>}
          </div>
        );
      })}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    flex: 1,
    overflow: 'auto',
    padding: 8,
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
    gap: 8,
    alignContent: 'start',
  },
  empty: {
    padding: 20,
    textAlign: 'center',
    color: '#888',
    fontSize: 13,
  },
  item: {
    position: 'relative',
    backgroundColor: '#2a2a2a',
    borderRadius: 4,
    padding: 4,
    cursor: 'grab',
    border: '2px solid transparent',
    transition: 'border-color 0.15s',
  },
  selected: {
    borderColor: '#4a9eff',
  },
  placed: {
    opacity: 0.5,
  },
  thumbnail: {
    width: '100%',
    aspectRatio: '1',
    objectFit: 'cover',
    borderRadius: 2,
    backgroundColor: '#1a1a1a',
  },
  name: {
    fontSize: 10,
    color: '#ccc',
    marginTop: 4,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#4caf50',
    color: '#fff',
    fontSize: 9,
    padding: '1px 4px',
    borderRadius: 2,
  },
};
