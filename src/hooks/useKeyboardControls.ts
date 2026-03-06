import { useEffect, useCallback } from 'react';
import { useNavigationStore } from '../stores/navigationStore';
import { GridMap } from '../core/GridMap';
import type { Direction } from '../types';
import { Direction as Dir, KEY_TO_DIRECTION } from '../types';

export const useKeyboardControls = (gridMap: GridMap | null) => {
  const {
    currentPosition,
    isTransitioning,
    cameraYaw,
    startTransition,
    updateValidMoves,
  } = useNavigationStore();

  // Get world direction based on camera rotation
  const getWorldDirection = useCallback(
    (inputDirection: Direction): Direction => {
      // Normalize yaw to 0-2PI
      const normalizedYaw = ((cameraYaw % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);

      // Determine rotation offset (0, 1, 2, or 3 representing 0°, 90°, 180°, 270°)
      const rotations = Math.round(normalizedYaw / (Math.PI / 2)) % 4;

      const directionOrder = [Dir.NORTH, Dir.EAST, Dir.SOUTH, Dir.WEST];
      const inputIndex = directionOrder.indexOf(inputDirection);
      const worldIndex = (inputIndex + rotations) % 4;

      return directionOrder[worldIndex];
    },
    [cameraYaw]
  );

  // Update valid moves when position changes
  useEffect(() => {
    if (gridMap) {
      const moves = gridMap.getValidMoves(currentPosition);
      updateValidMoves(moves);
    }
  }, [gridMap, currentPosition, updateValidMoves]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      // Ignore if transitioning or if input is focused
      if (isTransitioning) return;
      if (document.activeElement?.tagName === 'INPUT') return;
      if (!gridMap) return;

      const inputDirection = KEY_TO_DIRECTION[event.code];
      if (!inputDirection) return;

      // Get world direction based on camera orientation
      const worldDirection = getWorldDirection(inputDirection);

      // Check if move is valid
      if (!gridMap.canMove(currentPosition, worldDirection)) {
        // Optional: visual/audio feedback for blocked movement
        return;
      }

      // Get target position
      const targetPosition = gridMap.getTargetPosition(currentPosition, worldDirection);
      if (targetPosition) {
        startTransition(targetPosition);
      }
    },
    [currentPosition, isTransitioning, gridMap, getWorldDirection, startTransition]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
};
