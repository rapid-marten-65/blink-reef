// Screenshot staging: ?shot=cover|blink|turtle|hard loads the game
// into a real, representative moment (found markers up, combo live,
// sonar mid-blink, hint pulsing) with the clock frozen, so the four
// entry screenshots are honest renders of actual play states.

export function stagingPreset() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return null;
  const presets = {
    // Cover: Whale Reef, 3 found, 9 to find, mid-hunt.
    cover: { screen: 'play', levelIndex: 0, foundCount: 3, combo: 3, score: 360, timeLeft: 154 },
    // SONAR BLINK held: panels swapped, sweep line, twin magnifier up.
    blink: {
      screen: 'play', levelIndex: 0, foundCount: 5, combo: 4, score: 640, timeLeft: 131,
      blinkHeld: true, blinkPhase: 1, sonarEnergy: 58,
      magnifier: { x: 394, y: 194 },
      message: 'SONAR BLINK — what changed flickers!',
    },
    // Turtle Cove mid-hunt: a second hero and palette in real play,
    // 4 found and 7 still hiding for the viewer to spot.
    turtle: {
      screen: 'play', levelIndex: 2, foundCount: 4, combo: 2, score: 470, timeLeft: 168,
      message: 'Turtle Cove — 7 differences still hiding',
    },
    // Abyss Crown endgame: 11 of 12, hint pulse on the last one.
    hard: {
      screen: 'play', levelIndex: 5, foundCount: 11, combo: 6, score: 1680, timeLeft: 47,
      hintPulse: true, message: 'One difference left in the dark…',
    },
  };
  return presets[shot] ?? null;
}
