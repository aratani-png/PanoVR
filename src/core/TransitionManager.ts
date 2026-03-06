export type EasingFunction = (t: number) => number;

export class TransitionManager {
  private duration: number;
  private easing: EasingFunction;
  private currentAnimation: number | null = null;
  private startTime: number = 0;

  constructor(duration: number = 500) {
    this.duration = duration;
    this.easing = this.easeInOutCubic;
  }

  startTransition(
    onProgress: (progress: number) => void,
    onComplete: () => void
  ): void {
    // Cancel any existing animation
    this.cancelTransition();

    this.startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - this.startTime;
      const rawProgress = Math.min(elapsed / this.duration, 1);
      const easedProgress = this.easing(rawProgress);

      onProgress(easedProgress);

      if (rawProgress < 1) {
        this.currentAnimation = requestAnimationFrame(animate);
      } else {
        this.currentAnimation = null;
        onComplete();
      }
    };

    this.currentAnimation = requestAnimationFrame(animate);
  }

  cancelTransition(): void {
    if (this.currentAnimation !== null) {
      cancelAnimationFrame(this.currentAnimation);
      this.currentAnimation = null;
    }
  }

  isTransitioning(): boolean {
    return this.currentAnimation !== null;
  }

  setDuration(duration: number): void {
    this.duration = duration;
  }

  setEasing(easing: EasingFunction): void {
    this.easing = easing;
  }

  // Easing functions
  private easeInOutCubic(t: number): number {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  static easeLinear(t: number): number {
    return t;
  }

  static easeInQuad(t: number): number {
    return t * t;
  }

  static easeOutQuad(t: number): number {
    return 1 - (1 - t) * (1 - t);
  }

  static easeInOutQuad(t: number): number {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
}

// Singleton instance
export const transitionManager = new TransitionManager();
