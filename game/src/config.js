// Blink Reef — shared layout, timing and palette constants.
// The whole game is drawn on one 1280x720 canvas; each reef panel is a
// 560x500 picture, and every difference lives in panel coordinates.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const PANEL_W = 560;
export const PANEL_H = 500;
export const PANEL_Y = 96;
export const PANEL_LEFT_X = 36;
export const PANEL_RIGHT_X = 684;

export const TOP_BAR_H = 80;
export const BOTTOM_BAR_Y = 612;

export const MISS_TIME_PENALTY = 5;      // seconds lost on a wrong tap
export const HINT_TIME_COST = 15;        // seconds a sonar hint costs
export const HINT_PULSE_SECONDS = 2.4;
export const BLINK_FLIP_MS = 150;        // how fast SONAR BLINK flips the panels
export const SONAR_MAX = 100;
export const SONAR_DRAIN_PER_SEC = 30;   // holding blink drains the meter
export const SONAR_REFILL_PER_SEC = 8;
export const SONAR_FIND_BONUS = 18;      // each find recharges the sonar
export const MAGNIFIER_RADIUS = 86;
export const MAGNIFIER_ZOOM = 2.1;

export const SAVE_KEY = 'blink-reef-progress-v1';

// One palette per reef: deep water, mid glow, sand and the accent family
// the corals and creatures are coloured from.
export const PALETTES = {
  whaleReef: {
    deep: '#04182e', mid: '#0a3560', shallow: '#11608a', sand: '#1d4a63',
    glow: '#37f2e2', accent: '#ff7ab0', accent2: '#ffb35c', violet: '#9a7bff',
  },
  jellyGarden: {
    deep: '#120a33', mid: '#241257', shallow: '#3b2a86', sand: '#2c2160',
    glow: '#7df2ff', accent: '#ff8ad8', accent2: '#8affc1', violet: '#c39aff',
  },
  turtleCove: {
    deep: '#03251f', mid: '#07503f', shallow: '#0d7a5c', sand: '#14594a',
    glow: '#8affd1', accent: '#ffd35c', accent2: '#ff8a6b', violet: '#6bc7ff',
  },
  treasureGrotto: {
    deep: '#1c1030', mid: '#33204f', shallow: '#51357a', sand: '#3d2c5c',
    glow: '#ffd35c', accent: '#ff7a8a', accent2: '#37f2e2', violet: '#b48aff',
  },
  mantaCanyon: {
    deep: '#081a3d', mid: '#12306b', shallow: '#1d4f9e', sand: '#1b3a6b',
    glow: '#6be7ff', accent: '#ffb35c', accent2: '#ff7ab0', violet: '#7b9aff',
  },
  abyssCrown: {
    deep: '#02060f', mid: '#071528', shallow: '#0d2a47', sand: '#10233a',
    glow: '#37f2e2', accent: '#ff5c7a', accent2: '#ffd35c', violet: '#8a6bff',
  },
};
