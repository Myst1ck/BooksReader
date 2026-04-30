import { CLASSIFICATION } from "./types";

/**
 * Minimum number of consecutive non-learning lines required to treat
 * a contiguous block as a non-learning region.
 * This prevents flagging isolated stray lines that happen to match a pattern.
 */
const MIN_REGION_LINES = 3;

/**
 * A helper that writes the current region's line indices into the skip set
 * if the region has met the minimum-length threshold, then resets tracking.
 *
 * @param regionEnd - The index *after* the last line of the region (i.e. exclusive end).
 * @param regionStart - The index of the first line of the region (mutated in outer scope).
 * @param regionType - The type of the region (mutated in outer scope).
 */
function flushRegion(
  regionEnd: number,
  state: { regionStart: number | null; regionType: CLASSIFICATION },
  skipLines: Set<number>,
): void {
  const { regionStart } = state;
  if (regionStart === null) return;

  if (regionEnd - regionStart >= MIN_REGION_LINES) {
    for (let i = regionStart; i < regionEnd; i++) {
      skipLines.add(i);
    }
  }

  state.regionStart = null;
  state.regionType = CLASSIFICATION.NORMAL;
}

/**
 * Scan the line classifications and return a set of line indices
 * that belong to a "non-learning region" (3+ consecutive lines of
 * the same non-learning type).
 */
export function findNonLearningRegions(
  classifications: CLASSIFICATION[],
): Set<number> {
  const skipLines = new Set<number>();

  // Tracks the current contiguous region of non-learning lines.
  // `null` means we are not currently inside a potential region.
  const state: { regionStart: number | null; regionType: CLASSIFICATION } = {
    regionStart: null,
    regionType: CLASSIFICATION.NORMAL,
  };

  const isNonLearning = (cls: CLASSIFICATION) => cls !== CLASSIFICATION.NORMAL;

  for (let i = 0; i < classifications.length; i++) {
    const cls = classifications[i];

    if (!isNonLearning(cls)) {
      // ── Normal line ─────────────────────────────────────────
      // Any active region ends here (it was too short, or it's
      // now complete and will be flushed by `flushRegion`).
      flushRegion(i, state, skipLines);
      continue;
    }

    if (state.regionStart === null) {
      // ── First non-learning line of a new region ─────────────
      state.regionStart = i;
      state.regionType = cls;
    } else if (cls !== state.regionType) {
      // ── Type change within non-learning content ─────────────
      // Flush the previous region and start a new one.
      flushRegion(i, state, skipLines);
      state.regionStart = i;
      state.regionType = cls;
    }
    // ── Same non-learning type continues — nothing to do ─────
  }

  // Flush any region that extends to the very end of the document.
  flushRegion(classifications.length, state, skipLines);

  return skipLines;
}
