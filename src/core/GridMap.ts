import type {
  GridCell,
  GridCellData,
  FloorGridMap,
  GridPosition,
  Direction,
} from '../types';
import { Direction as Dir, DIRECTION_DELTAS } from '../types';

export class GridMap {
  private cells: Map<string, GridCell> = new Map();
  private floorData: FloorGridMap;

  constructor(floorData: FloorGridMap) {
    this.floorData = floorData;
    this.buildCellMap(floorData.cells);
    this.computeNeighbors();
  }

  // Create "x,y" key for O(1) lookup
  private getCellKey(x: number, y: number): string {
    return `${x},${y}`;
  }

  // Build cell map from raw data
  private buildCellMap(cellsData: GridCellData[]): void {
    for (const data of cellsData) {
      const cell: GridCell = {
        ...data,
        neighbors: {
          north: null,
          south: null,
          east: null,
          west: null,
        },
      };
      this.cells.set(this.getCellKey(data.x, data.y), cell);
    }
  }

  // Pre-compute neighbors for all cells
  private computeNeighbors(): void {
    for (const cell of this.cells.values()) {
      if (!cell.isAccessible) continue;

      cell.neighbors = {
        north: this.getNeighborId(cell.x, cell.y - 1),
        south: this.getNeighborId(cell.x, cell.y + 1),
        east: this.getNeighborId(cell.x + 1, cell.y),
        west: this.getNeighborId(cell.x - 1, cell.y),
      };
    }
  }

  // Get panorama ID of neighbor cell
  private getNeighborId(x: number, y: number): string | null {
    const cell = this.getCell(x, y);
    return cell?.isAccessible ? cell.panoramaId : null;
  }

  // O(1) cell lookup
  getCell(x: number, y: number): GridCell | undefined {
    return this.cells.get(this.getCellKey(x, y));
  }

  // Get cell by panorama ID
  getCellByPanoramaId(panoramaId: string): GridCell | undefined {
    for (const cell of this.cells.values()) {
      if (cell.panoramaId === panoramaId) {
        return cell;
      }
    }
    return undefined;
  }

  // Check if movement is valid
  canMove(from: GridPosition, direction: Direction): boolean {
    const cell = this.getCell(from.x, from.y);
    if (!cell || !cell.isAccessible) return false;
    return cell.neighbors[direction] !== null;
  }

  // Get target position after movement
  getTargetPosition(from: GridPosition, direction: Direction): GridPosition | null {
    if (!this.canMove(from, direction)) return null;

    const delta = DIRECTION_DELTAS[direction];
    const targetX = from.x + delta.x;
    const targetY = from.y + delta.y;

    const targetCell = this.getCell(targetX, targetY);
    if (!targetCell || !targetCell.isAccessible) return null;

    return { x: targetX, y: targetY, floorId: from.floorId };
  }

  // Get all valid moves from current position
  getValidMoves(position: GridPosition): Record<Direction, boolean> {
    const cell = this.getCell(position.x, position.y);
    if (!cell) {
      return {
        [Dir.NORTH]: false,
        [Dir.SOUTH]: false,
        [Dir.EAST]: false,
        [Dir.WEST]: false,
      };
    }

    return {
      [Dir.NORTH]: cell.neighbors.north !== null,
      [Dir.SOUTH]: cell.neighbors.south !== null,
      [Dir.EAST]: cell.neighbors.east !== null,
      [Dir.WEST]: cell.neighbors.west !== null,
    };
  }

  // Get neighbor panorama IDs for preloading
  getNeighborPanoramaIds(position: GridPosition): string[] {
    const cell = this.getCell(position.x, position.y);
    if (!cell) return [];

    return Object.values(cell.neighbors).filter((id): id is string => id !== null);
  }

  // Get panorama ID at position
  getPanoramaId(position: GridPosition): string | null {
    const cell = this.getCell(position.x, position.y);
    return cell?.panoramaId ?? null;
  }

  // Get start position
  getStartPosition(): GridPosition {
    return {
      x: this.floorData.startPosition.x,
      y: this.floorData.startPosition.y,
      floorId: this.floorData.floorId,
    };
  }

  // Get floor info
  getFloorId(): string {
    return this.floorData.floorId;
  }

  getFloorName(): string {
    return this.floorData.floorName;
  }

  // Get all accessible cells (for minimap)
  getAllAccessibleCells(): GridCell[] {
    return Array.from(this.cells.values()).filter(cell => cell.isAccessible);
  }

  // Get grid dimensions
  getDimensions(): { width: number; height: number } {
    return {
      width: this.floorData.width,
      height: this.floorData.height,
    };
  }
}
