import { useCallback, useState } from 'react';
import { useEditorStore } from '../../stores/editorStore';
import { AppMode } from '../../types/editor';

export const EditorToolbar: React.FC = () => {
  const {
    setMode,
    gridWidth,
    gridHeight,
    setGridSize,
    images,
    cells,
    autoArrange,
    exportConfig,
    importConfig,
    clearProject,
    startPosition,
  } = useEditorStore();

  const [autoColumns, setAutoColumns] = useState(10);

  const handleExport = useCallback(() => {
    const config = exportConfig();
    const blob = new Blob([JSON.stringify(config, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'panovr-config.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [exportConfig]);

  const handleImport = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        const config = JSON.parse(text);
        importConfig(config, images);
      } catch (err) {
        alert('無効な設定ファイルです');
      }
    };
    input.click();
  }, [images, importConfig]);

  const handleAutoArrange = useCallback(() => {
    if (images.length === 0) {
      alert('画像を先に追加してください');
      return;
    }
    autoArrange(autoColumns);
  }, [autoArrange, autoColumns, images.length]);

  const handleStartViewer = useCallback(() => {
    if (cells.size === 0) {
      alert('画像を配置してください');
      return;
    }
    if (!startPosition) {
      alert('スタート位置を設定してください (Shift+クリック)');
      return;
    }
    setMode(AppMode.VIEWER);
  }, [cells.size, startPosition, setMode]);

  const placedCount = cells.size;

  return (
    <div style={styles.container}>
      <div style={styles.section}>
        <span style={styles.logo}>PanoVR エディター</span>
      </div>

      <div style={styles.section}>
        <label style={styles.label}>グリッドサイズ:</label>
        <input
          type="number"
          value={gridWidth}
          min={1}
          max={100}
          onChange={(e) => setGridSize(Number(e.target.value), gridHeight)}
          style={styles.input}
        />
        <span style={styles.x}>x</span>
        <input
          type="number"
          value={gridHeight}
          min={1}
          max={100}
          onChange={(e) => setGridSize(gridWidth, Number(e.target.value))}
          style={styles.input}
        />
      </div>

      <div style={styles.section}>
        <label style={styles.label}>自動配置:</label>
        <input
          type="number"
          value={autoColumns}
          min={1}
          max={50}
          onChange={(e) => setAutoColumns(Number(e.target.value))}
          style={{ ...styles.input, width: 50 }}
        />
        <span style={styles.smallLabel}>列</span>
        <button onClick={handleAutoArrange} style={styles.button}>
          実行
        </button>
      </div>

      <div style={styles.section}>
        <button onClick={handleExport} style={styles.button}>
          設定を保存
        </button>
        <button onClick={handleImport} style={styles.button}>
          設定を読込
        </button>
        <button onClick={clearProject} style={styles.dangerButton}>
          全てクリア
        </button>
      </div>

      <div style={styles.spacer} />

      <div style={styles.section}>
        <span style={styles.stats}>
          {placedCount} 配置 / {images.length} 画像
        </span>
        <button
          onClick={handleStartViewer}
          style={{
            ...styles.primaryButton,
            opacity: cells.size > 0 && startPosition ? 1 : 0.5,
          }}
        >
          ビューア開始 →
        </button>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 16px',
    backgroundColor: '#1e1e1e',
    borderBottom: '1px solid #333',
    gap: 16,
  },
  section: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  logo: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#4a9eff',
  },
  label: {
    fontSize: 12,
    color: '#aaa',
  },
  smallLabel: {
    fontSize: 11,
    color: '#666',
  },
  input: {
    width: 60,
    padding: '4px 8px',
    backgroundColor: '#2a2a2a',
    border: '1px solid #444',
    borderRadius: 4,
    color: '#fff',
    fontSize: 12,
  },
  x: {
    color: '#666',
    fontSize: 12,
  },
  button: {
    padding: '5px 12px',
    backgroundColor: '#3a3a3a',
    color: '#fff',
    border: '1px solid #444',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 12,
  },
  dangerButton: {
    padding: '5px 12px',
    backgroundColor: '#4a2a2a',
    color: '#ff6b6b',
    border: '1px solid #5a3a3a',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 12,
  },
  primaryButton: {
    padding: '6px 16px',
    backgroundColor: '#4a9eff',
    color: '#fff',
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: 'bold',
  },
  spacer: {
    flex: 1,
  },
  stats: {
    fontSize: 12,
    color: '#888',
  },
};
