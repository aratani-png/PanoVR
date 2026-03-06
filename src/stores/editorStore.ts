import { create } from 'zustand';
import type { ImageFile, EditorCell, ProjectConfig } from '../types/editor';
import { AppMode } from '../types/editor';

interface EditorStore {
  // Mode
  mode: AppMode;
  setMode: (mode: AppMode) => void;

  // Grid settings
  gridWidth: number;
  gridHeight: number;
  setGridSize: (width: number, height: number) => void;

  // Background floor plan image
  backgroundImage: string | null;
  backgroundOpacity: number;
  backgroundScale: number;
  backgroundOffsetX: number;
  backgroundOffsetY: number;
  setBackgroundImage: (url: string | null) => void;
  setBackgroundOpacity: (opacity: number) => void;
  setBackgroundScale: (scale: number) => void;
  setBackgroundOffset: (x: number, y: number) => void;

  // Cells
  cells: Map<string, EditorCell>;
  getCell: (x: number, y: number) => EditorCell | undefined;
  setCell: (x: number, y: number, cell: Partial<EditorCell>) => void;
  clearCell: (x: number, y: number) => void;

  // Images
  images: ImageFile[];
  setImages: (images: ImageFile[]) => void;
  addImages: (images: ImageFile[]) => void;
  selectedImage: ImageFile | null;
  setSelectedImage: (image: ImageFile | null) => void;

  // Start position
  startPosition: { x: number; y: number } | null;
  setStartPosition: (x: number, y: number) => void;

  // Project management
  exportConfig: () => ProjectConfig;
  importConfig: (config: ProjectConfig, images: ImageFile[]) => void;
  clearProject: () => void;

  // Auto-arrange
  autoArrange: (columns: number) => void;
}

const getCellKey = (x: number, y: number) => `${x},${y}`;

export const useEditorStore = create<EditorStore>((set, get) => ({
  mode: AppMode.DEBUG,
  setMode: (mode) => set({ mode }),

  gridWidth: 20,
  gridHeight: 20,
  setGridSize: (width, height) => set({ gridWidth: width, gridHeight: height }),

  backgroundImage: null,
  backgroundOpacity: 0.3,
  backgroundScale: 1,
  backgroundOffsetX: 0,
  backgroundOffsetY: 0,
  setBackgroundImage: (url) => set({ backgroundImage: url }),
  setBackgroundOpacity: (opacity) => set({ backgroundOpacity: opacity }),
  setBackgroundScale: (scale) => set({ backgroundScale: scale }),
  setBackgroundOffset: (x, y) => set({ backgroundOffsetX: x, backgroundOffsetY: y }),

  cells: new Map(),
  getCell: (x, y) => get().cells.get(getCellKey(x, y)),
  setCell: (x, y, cellData) => {
    const cells = new Map(get().cells);
    const existing = cells.get(getCellKey(x, y));
    const cell: EditorCell = {
      x,
      y,
      imageFile: cellData.imageFile ?? existing?.imageFile ?? null,
      isWalkable: cellData.isWalkable ?? existing?.isWalkable ?? true,
    };
    cells.set(getCellKey(x, y), cell);
    set({ cells });
  },
  clearCell: (x, y) => {
    const cells = new Map(get().cells);
    cells.delete(getCellKey(x, y));
    set({ cells });
  },

  images: [],
  setImages: (images) => set({ images }),
  addImages: (newImages) => set((state) => ({
    images: [...state.images, ...newImages],
  })),
  selectedImage: null,
  setSelectedImage: (image) => set({ selectedImage: image }),

  startPosition: null,
  setStartPosition: (x, y) => set({ startPosition: { x, y } }),

  exportConfig: () => {
    const state = get();
    const cellsArray: ProjectConfig['cells'] = [];

    for (const cell of state.cells.values()) {
      if (cell.imageFile) {
        cellsArray.push({
          x: cell.x,
          y: cell.y,
          imageName: cell.imageFile.name,
          isWalkable: cell.isWalkable,
        });
      }
    }

    return {
      version: '1.0',
      name: 'Untitled Project',
      gridWidth: state.gridWidth,
      gridHeight: state.gridHeight,
      startPosition: state.startPosition ?? { x: 0, y: 0 },
      cells: cellsArray,
    };
  },

  importConfig: (config, images) => {
    const imageMap = new Map(images.map((img) => [img.name, img]));
    const cells = new Map<string, EditorCell>();

    for (const cellData of config.cells) {
      const imageFile = imageMap.get(cellData.imageName) ?? null;
      cells.set(getCellKey(cellData.x, cellData.y), {
        x: cellData.x,
        y: cellData.y,
        imageFile,
        isWalkable: cellData.isWalkable,
      });
    }

    set({
      gridWidth: config.gridWidth,
      gridHeight: config.gridHeight,
      startPosition: config.startPosition,
      cells,
      images,
    });
  },

  clearProject: () => set({
    cells: new Map(),
    images: [],
    selectedImage: null,
    startPosition: null,
  }),

  autoArrange: (columns) => {
    const state = get();
    const cells = new Map<string, EditorCell>();
    const sortedImages = [...state.images].sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { numeric: true })
    );

    sortedImages.forEach((image, index) => {
      const x = index % columns;
      const y = Math.floor(index / columns);
      cells.set(getCellKey(x, y), {
        x,
        y,
        imageFile: image,
        isWalkable: true,
      });
    });

    const newHeight = Math.ceil(sortedImages.length / columns);
    set({
      cells,
      gridWidth: Math.max(columns, state.gridWidth),
      gridHeight: Math.max(newHeight, state.gridHeight),
      startPosition: sortedImages.length > 0 ? { x: 0, y: 0 } : null,
    });
  },
}));
