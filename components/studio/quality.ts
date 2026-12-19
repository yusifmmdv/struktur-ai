// Keep this profile stable across rotation and drawer resizes.
export const compact =
  typeof window !== "undefined" &&
  (window.matchMedia("(pointer: coarse)").matches || window.innerWidth <= 850);
export const textureRoot = compact ? "/studio/mobile/" : "/studio/";

export class FrameBudget {
  ratio = 1.15;
  private count = 0;
  private elapsed = 0;
  private good = 0;
  sample(dt: number) {
    // Demand rendering includes time at rest in the first frame.
    if (dt > 0.3 || dt <= 0) return this.ratio;
    this.elapsed += dt;
    this.count++;
    if (this.elapsed < 0.8) return this.ratio;
    const fps = this.count / this.elapsed;
    this.good = fps > 52 ? this.good + 1 : 0;
    if (fps < 29) this.ratio = Math.max(0.75, this.ratio - 0.2);
    else if (this.good >= 5) {
      this.ratio = Math.min(1.15, this.ratio + 0.1);
      this.good = 0;
    }
    this.count = this.elapsed = 0;
    return this.ratio;
  }
}
