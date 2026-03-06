import * as THREE from 'three';
import type { PanoramaTexture } from '../types';

export class ImageLoader {
  private textureLoader: THREE.TextureLoader;
  private cache: Map<string, PanoramaTexture> = new Map();
  private loadingQueue: Map<string, Promise<THREE.Texture>> = new Map();
  private maxCacheSize: number;

  constructor(maxCacheSize: number = 50) {
    this.textureLoader = new THREE.TextureLoader();
    this.maxCacheSize = maxCacheSize;
  }

  async loadTexture(panoramaId: string, url: string, priority: number = 0): Promise<THREE.Texture> {
    // Check cache first
    if (this.cache.has(panoramaId)) {
      const cached = this.cache.get(panoramaId)!;
      cached.loadedAt = Date.now(); // Update for LRU
      return cached.texture;
    }

    // Check if already loading
    if (this.loadingQueue.has(panoramaId)) {
      return this.loadingQueue.get(panoramaId)!;
    }

    // Start loading
    const loadPromise = new Promise<THREE.Texture>((resolve, reject) => {
      this.textureLoader.load(
        url,
        (texture) => {
          // Configure texture for panorama
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.minFilter = THREE.LinearFilter;
          texture.magFilter = THREE.LinearFilter;
          texture.generateMipmaps = false;

          // Add to cache
          this.addToCache(panoramaId, texture, priority);
          this.loadingQueue.delete(panoramaId);
          resolve(texture);
        },
        undefined,
        (error) => {
          this.loadingQueue.delete(panoramaId);
          reject(error);
        }
      );
    });

    this.loadingQueue.set(panoramaId, loadPromise);
    return loadPromise;
  }

  private addToCache(id: string, texture: THREE.Texture, priority: number): void {
    // Evict if cache is full (LRU eviction)
    while (this.cache.size >= this.maxCacheSize) {
      this.evictLRU();
    }

    this.cache.set(id, {
      id,
      texture,
      loadedAt: Date.now(),
      priority,
    });
  }

  private evictLRU(): void {
    let oldest: string | null = null;
    let oldestTime = Infinity;

    for (const [id, item] of this.cache) {
      // Don't evict high priority (current/adjacent)
      if (item.loadedAt < oldestTime && item.priority < 2) {
        oldestTime = item.loadedAt;
        oldest = id;
      }
    }

    if (oldest) {
      const item = this.cache.get(oldest);
      item?.texture.dispose(); // Free GPU memory
      this.cache.delete(oldest);
    }
  }

  getFromCache(panoramaId: string): THREE.Texture | null {
    return this.cache.get(panoramaId)?.texture ?? null;
  }

  isLoaded(panoramaId: string): boolean {
    return this.cache.has(panoramaId);
  }

  // Preload multiple textures with priority
  async preloadBatch(items: Array<{ id: string; url: string; priority: number }>): Promise<void> {
    const sorted = [...items].sort((a, b) => b.priority - a.priority);
    await Promise.allSettled(
      sorted.map((item) => this.loadTexture(item.id, item.url, item.priority))
    );
  }

  // Update priority of cached texture
  updatePriority(panoramaId: string, priority: number): void {
    const item = this.cache.get(panoramaId);
    if (item) {
      item.priority = priority;
    }
  }

  // Clear all cache
  clearCache(): void {
    for (const item of this.cache.values()) {
      item.texture.dispose();
    }
    this.cache.clear();
  }

  // Get cache statistics
  getCacheStats(): { size: number; maxSize: number } {
    return {
      size: this.cache.size,
      maxSize: this.maxCacheSize,
    };
  }
}

// Singleton instance
export const imageLoader = new ImageLoader();
