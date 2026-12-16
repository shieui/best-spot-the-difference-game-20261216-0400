// differences.js — hit-testing and hint targeting for one scene's list.

// The nearest unfound difference whose circle (plus a forgiving margin)
// contains the point, or null when the click missed everything.
export function diffAtPoint(diffs, found, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of diffs) {
    if (found.has(diff.id)) continue;
    const dist = Math.hypot(x - diff.x, y - diff.y);
    if (dist <= diff.r + 7 && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
}

// True when the point lands on a difference that is already marked, so the
// game can say "already found" instead of charging a mistake.
export function alreadyFoundAt(diffs, found, x, y) {
  return diffs.some(
    (diff) => found.has(diff.id) && Math.hypot(x - diff.x, y - diff.y) <= diff.r + 7,
  );
}

// Pick the unfound difference a hint should point at: the one nearest the
// middle of the picture first, so early hints feel fair rather than cruel.
export function hintTarget(diffs, found, width, height) {
  let best = null;
  let bestScore = Infinity;
  for (const diff of diffs) {
    if (found.has(diff.id)) continue;
    const score = Math.hypot(diff.x - width / 2, diff.y - height / 2) - diff.r;
    if (score < bestScore) {
      best = diff;
      bestScore = score;
    }
  }
  return best;
}

export function remainingCount(diffs, found) {
  return diffs.length - found.size;
}
