import { create } from 'zustand';
import type { GridPosition, Direction } from '../types';
import { Direction as Dir } from '../types';

interface NavigationStore {
  // State
  currentPosition: GridPosition;
  targetPosition: GridPosition | null;
  isTransitioning: boolean;
  transitionProgress: number;
  validMoves: Record<Direction, boolean>;
  moveHistory: GridPosition[];
  cameraYaw: number;
  cameraPitch: number;

  // Actions
  setCurrentPosition: (position: GridPosition) => void;
  startTransition: (target: GridPosition) => void;
  updateTransitionProgress: (progress: number) => void;
  completeTransition: () => void;
  cancelTransition: () => void;
  updateValidMoves: (moves: Record<Direction, boolean>) => void;
  updateCameraRotation: (yaw: number, pitch: number) => void;
  goBack: () => void;
  reset: (startPosition: GridPosition) => void;
}

export const useNavigationStore = create<NavigationStore>((set) => ({
  currentPosition: { x: 0, y: 0, floorId: 'floor-1' },
  targetPosition: null,
  isTransitioning: false,
  transitionProgress: 0,
  validMoves: {
    [Dir.NORTH]: false,
    [Dir.SOUTH]: false,
    [Dir.EAST]: false,
    [Dir.WEST]: false,
  },
  moveHistory: [],
  cameraYaw: 0,
  cameraPitch: 0,

  setCurrentPosition: (position) => set({ currentPosition: position }),

  startTransition: (target) =>
    set((state) => ({
      targetPosition: target,
      isTransitioning: true,
      transitionProgress: 0,
      moveHistory: [...state.moveHistory, state.currentPosition],
    })),

  updateTransitionProgress: (progress) => set({ transitionProgress: progress }),

  completeTransition: () =>
    set((state) => ({
      currentPosition: state.targetPosition!,
      targetPosition: null,
      isTransitioning: false,
      transitionProgress: 0,
    })),

  cancelTransition: () =>
    set((state) => ({
      targetPosition: null,
      isTransitioning: false,
      transitionProgress: 0,
      moveHistory: state.moveHistory.slice(0, -1),
    })),

  updateValidMoves: (moves) => set({ validMoves: moves }),

  updateCameraRotation: (yaw, pitch) => set({ cameraYaw: yaw, cameraPitch: pitch }),

  goBack: () =>
    set((state) => {
      if (state.moveHistory.length === 0) return state;
      const history = [...state.moveHistory];
      const previousPosition = history.pop()!;
      return {
        currentPosition: previousPosition,
        moveHistory: history,
      };
    }),

  reset: (startPosition) =>
    set({
      currentPosition: startPosition,
      targetPosition: null,
      isTransitioning: false,
      transitionProgress: 0,
      moveHistory: [],
      cameraYaw: 0,
      cameraPitch: 0,
    }),
}));
