// App mode
export const AppMode = {
  DEBUG: 'debug',
  VIEWER: 'viewer',
} as const;

export type AppMode = (typeof AppMode)[keyof typeof AppMode];

// Image file info from folder
export interface ImageFile {
  name: string;
  url: string;  // Object URL or file path
  file?: File;  // Original file reference
}

// Grid cell in editor
export interface EditorCell {
  x: number;
  y: number;
  imageFile: ImageFile | null;
  isWalkable: boolean;
}

// Editor state
export interface EditorState {
  gridWidth: number;
  gridHeight: number;
  cells: Map<string, EditorCell>;
  images: ImageFile[];
  selectedImage: ImageFile | null;
  startPosition: { x: number; y: number } | null;
}

// Project configuration (export format)
export interface ProjectConfig {
  version: string;
  name: string;
  gridWidth: number;
  gridHeight: number;
  startPosition: { x: number; y: number };
  cells: Array<{
    x: number;
    y: number;
    imageName: string;
    isWalkable: boolean;
  }>;
}
