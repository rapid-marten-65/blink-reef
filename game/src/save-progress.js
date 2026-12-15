// Progress persistence: stars and best score per reef, kept in
// localStorage so the level map remembers your dives.

import { SAVE_KEY } from './config.js';

export function loadProgress(levelCount) {
  const blank = Array.from({ length: levelCount }, () => ({ stars: 0, best: 0 }));
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return blank;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return blank;
    return blank.map((entry, i) => ({
      stars: Math.max(0, Math.min(3, parsed[i]?.stars | 0)),
      best: Math.max(0, parsed[i]?.best | 0),
    }));
  } catch {
    return blank;
  }
}

export function recordResult(progress, levelIndex, stars, score) {
  const entry = progress[levelIndex];
  entry.stars = Math.max(entry.stars, stars);
  entry.best = Math.max(entry.best, score);
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch {
    // Private mode: progress simply does not persist.
  }
  return progress;
}

export function starsForResult(found, total, secondsLeft, misses) {
  if (found < total) return 0;
  if (misses === 0 && secondsLeft >= 45) return 3;
  if (misses <= 3 && secondsLeft >= 15) return 2;
  return 1;
}
