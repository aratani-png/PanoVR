import { useCallback } from 'react';
import { useEditorStore } from '../../stores/editorStore';
import type { ImageFile } from '../../types/editor';

// Type declarations for File System Access API
interface FileSystemFileHandle {
  kind: 'file';
  name: string;
  getFile(): Promise<File>;
}

interface FileSystemDirectoryHandle {
  kind: 'directory';
  name: string;
  values(): AsyncIterableIterator<FileSystemFileHandle | FileSystemDirectoryHandle>;
}

interface WindowWithFSAPI extends Window {
  showDirectoryPicker?: () => Promise<FileSystemDirectoryHandle>;
}

export const FolderSelector: React.FC = () => {
  const { addImages, images, setImages } = useEditorStore();

  const handleFolderSelect = useCallback(async () => {
    try {
      const windowWithFS = window as WindowWithFSAPI;
      if (windowWithFS.showDirectoryPicker) {
        const dirHandle = await windowWithFS.showDirectoryPicker();
        const imageFiles: ImageFile[] = [];

        for await (const entry of dirHandle.values()) {
          if (entry.kind === 'file') {
            const file = await entry.getFile();
            if (file.type.startsWith('image/')) {
              imageFiles.push({
                name: file.name,
                url: URL.createObjectURL(file),
                file,
              });
            }
          }
        }

        imageFiles.sort((a, b) =>
          a.name.localeCompare(b.name, undefined, { numeric: true })
        );

        addImages(imageFiles);
      } else {
        alert('このブラウザではフォルダ選択がサポートされていません。\n「ファイル追加」を使用してください。');
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        console.error('Folder selection error:', err);
      }
    }
  }, [addImages]);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files) return;

      const imageFiles: ImageFile[] = [];
      for (const file of files) {
        if (file.type.startsWith('image/')) {
          imageFiles.push({
            name: file.name,
            url: URL.createObjectURL(file),
            file,
          });
        }
      }

      imageFiles.sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { numeric: true })
      );

      addImages(imageFiles);
      e.target.value = '';
    },
    [addImages]
  );

  const handleClear = useCallback(() => {
    // Revoke object URLs
    for (const img of images) {
      URL.revokeObjectURL(img.url);
    }
    setImages([]);
  }, [images, setImages]);

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>画像 ({images.length})</h3>
      <div style={styles.buttons}>
        <button onClick={handleFolderSelect} style={styles.button}>
          フォルダ選択
        </button>
        <label style={styles.button}>
          ファイル追加
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileInput}
            style={{ display: 'none' }}
          />
        </label>
        {images.length > 0 && (
          <button onClick={handleClear} style={styles.clearButton}>
            全て削除
          </button>
        )}
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: 12,
    borderBottom: '1px solid #333',
  },
  title: {
    margin: '0 0 8px 0',
    fontSize: 14,
    color: '#fff',
  },
  buttons: {
    display: 'flex',
    gap: 8,
    flexWrap: 'wrap',
  },
  button: {
    padding: '6px 12px',
    backgroundColor: '#4a9eff',
    color: '#fff',
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 12,
  },
  clearButton: {
    padding: '6px 12px',
    backgroundColor: '#ff4a4a',
    color: '#fff',
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 12,
  },
};
