export const READ_DEPTH_WATERMARKS = [25, 50, 75, 100] as const;

export type ReadDepthState = {
  /**
   * Records a new scroll percentage. Returns the highest watermark newly reached
   * by this call — when a single (debounced) scroll passes several at once, they
   * collapse to their max — or undefined if no new watermark was reached.
   */
  cross: (percent: number) => number | undefined;
  /** The greatest depth seen this session. */
  max: () => number;
};

export function createReadDepthState(
  watermarks: readonly number[] = READ_DEPTH_WATERMARKS,
): ReadDepthState {
  let maxDepth = 0;
  let highestReached = 0;

  return {
    cross(percent) {
      maxDepth = Math.max(maxDepth, percent);
      const reached = watermarks.filter((watermark) => percent >= watermark);
      const highest = reached.length > 0 ? Math.max(...reached) : 0;
      if (highest > highestReached) {
        highestReached = highest;
        return highest;
      }
    },
    max() {
      return maxDepth;
    },
  };
}
