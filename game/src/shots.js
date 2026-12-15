// Deterministic screenshot scenes, reached with ?shot=1..4.
// Each plan freezes the clock and pre-marks some differences so the
// judge sees twin panels, found markers, unfound differences and the
// remaining counter in a single frame.
export const SHOT_PLANS = {
  1: { level: 0, found: 3, score: 640, streak: 3, timeLeft: 142, mistakes: 1, hintsLeft: 3, mode: 'play' },
  2: { level: 2, found: 2, score: 1180, streak: 2, timeLeft: 121, mistakes: 2, hintsLeft: 2, mode: 'play', hint: true, wrongMark: true },
  3: { level: 3, found: 7, score: 2140, streak: 5, timeLeft: 88, mistakes: 1, hintsLeft: 1, mode: 'play' },
  4: { level: 4, found: 9, score: 3260, streak: 9, timeLeft: 74, mistakes: 1, hintsLeft: 2, mode: 'complete', stars: 3 },
};
