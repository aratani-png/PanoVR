import { useState, useEffect, useCallback, useRef } from 'react';
import * as THREE from 'three';
import { useNavigationStore } from '../stores/navigationStore';
import { imageLoader } from '../core/ImageLoader';
import { transitionManager } from '../core/TransitionManager';
import { GridMap } from '../core/GridMap';

interface UsePanoramaLoaderResult {
  currentTexture: THREE.Texture | null;
  targetTexture: THREE.Texture | null;
  isLoading: boolean;
}

export const usePanoramaLoader = (
  gridMap: GridMap | null,
  basePath: string = '/panoramas',
  imageUrlMap?: Map<string, string>
): UsePanoramaLoaderResult => {
  const {
    currentPosition,
    targetPosition,
    isTransitioning,
    updateTransitionProgress,
    completeTransition,
  } = useNavigationStore();

  const [currentTexture, setCurrentTexture] = useState<THREE.Texture | null>(null);
  const [targetTexture, setTargetTexture] = useState<THREE.Texture | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const pendingTargetRef = useRef<string | null>(null);

  // Get panorama URL - use imageUrlMap if provided, otherwise construct from basePath
  const getPanoramaUrl = useCallback(
    (panoramaId: string, floorId: string): string => {
      if (imageUrlMap?.has(panoramaId)) {
        return imageUrlMap.get(panoramaId)!;
      }
      return `${basePath}/${floorId}/${panoramaId}.jpg`;
    },
    [basePath, imageUrlMap]
  );

  // Preload neighbors
  const preloadNeighbors = useCallback(
    async (position: { x: number; y: number; floorId: string }) => {
      if (!gridMap) return;

      const neighborIds = gridMap.getNeighborPanoramaIds(position);
      const items = neighborIds.map((id, index) => ({
        id,
        url: getPanoramaUrl(id, position.floorId),
        priority: 2 - index * 0.1,
      }));

      imageLoader.preloadBatch(items).catch(console.error);
    },
    [gridMap, getPanoramaUrl]
  );

  // Load current panorama
  useEffect(() => {
    if (!gridMap) return;

    const loadCurrent = async () => {
      setIsLoading(true);
      const panoramaId = gridMap.getPanoramaId(currentPosition);
      if (!panoramaId) {
        setIsLoading(false);
        return;
      }

      const url = getPanoramaUrl(panoramaId, currentPosition.floorId);

      try {
        const texture = await imageLoader.loadTexture(panoramaId, url, 3);
        setCurrentTexture(texture);
        setIsLoading(false);

        preloadNeighbors(currentPosition);
      } catch (error) {
        console.error('Failed to load panorama:', error);
        setIsLoading(false);
      }
    };

    loadCurrent();
  }, [currentPosition, gridMap, getPanoramaUrl, preloadNeighbors]);

  // Handle transition
  useEffect(() => {
    if (!isTransitioning || !targetPosition || !gridMap) {
      return;
    }

    const targetPanoramaId = gridMap.getPanoramaId(targetPosition);
    if (!targetPanoramaId) {
      completeTransition();
      return;
    }

    pendingTargetRef.current = targetPanoramaId;

    const loadAndTransition = async () => {
      const url = getPanoramaUrl(targetPanoramaId, targetPosition.floorId);

      try {
        const texture = await imageLoader.loadTexture(targetPanoramaId, url, 3);

        if (pendingTargetRef.current !== targetPanoramaId) return;

        setTargetTexture(texture);

        transitionManager.startTransition(
          (progress) => {
            updateTransitionProgress(progress);
          },
          () => {
            setCurrentTexture(texture);
            setTargetTexture(null);
            completeTransition();

            preloadNeighbors(targetPosition);
          }
        );
      } catch (error) {
        console.error('Failed to load target panorama:', error);
        completeTransition();
      }
    };

    loadAndTransition();

    return () => {
      transitionManager.cancelTransition();
    };
  }, [
    isTransitioning,
    targetPosition,
    gridMap,
    getPanoramaUrl,
    updateTransitionProgress,
    completeTransition,
    preloadNeighbors,
  ]);

  return { currentTexture, targetTexture, isLoading };
};
