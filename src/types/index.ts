import type * as THREE from 'three';

// Direction constants for movement
export const Direction = {
  NORTH: 'north',
  SOUTH: 'south',
  EAST: 'east',
  WEST: 'west',
} as const;

export type Direction = (typeof Direction)[keyof typeof Direction];

// Current position in the grid
export interface GridPosition {
  x: number;
  y: number;
  floorId: string;
}

// Represents a single cell in the grid
export interface GridCell {
  x: number;
  y: number;
  isAccessible: boolean;
  panoramaId: string | null;
  neighbors: {
    north: string | null;
    south: string | null;
    east: string | null;
    west: string | null;
  };
  metadata?: {
    roomName?: string;
    roomType?: string;
  };
}

// Raw cell data from JSON (before neighbor computation)
export interface GridCellData {
  x: number;
  y: number;
  isAccessible: boolean;
  panoramaId: string | null;
  metadata?: {
    roomName?: string;
    roomType?: string;
  };
}

// The complete floor grid map
export interface FloorGridMap {
  floorId: string;
  floorName: string;
  width: number;
  height: number;
  startPosition: { x: number; y: number };
  cells: GridCellData[];
}

// Cached panorama texture
export interface PanoramaTexture {
  id: string;
  texture: THREE.Texture;
  loadedAt: number;
  priority: number;
}

// Loading state
export interface LoadingState {
  isLoading: boolean;
  progress: number;
  currentPanorama: string | null;
  preloadedCount: number;
}

// Navigation state
export interface NavigationState {
  currentPosition: GridPosition;
  targetPosition: GridPosition | null;
  isTransitioning: boolean;
  transitionProgress: number;
  validMoves: Record<Direction, boolean>;
  moveHistory: GridPosition[];
  cameraYaw: number;
  cameraPitch: number;
}

// Direction deltas for grid movement
export const DIRECTION_DELTAS: Record<Direction, { x: number; y: number }> = {
  [Direction.NORTH]: { x: 0, y: -1 },
  [Direction.SOUTH]: { x: 0, y: 1 },
  [Direction.EAST]: { x: 1, y: 0 },
  [Direction.WEST]: { x: -1, y: 0 },
};

// Key mappings for WASD controls
export const KEY_TO_DIRECTION: Record<string, Direction> = {
  KeyW: Direction.NORTH,
  KeyS: Direction.SOUTH,
  KeyD: Direction.EAST,
  KeyA: Direction.WEST,
  ArrowUp: Direction.NORTH,
  ArrowDown: Direction.SOUTH,
  ArrowRight: Direction.EAST,
  ArrowLeft: Direction.WEST,
};
